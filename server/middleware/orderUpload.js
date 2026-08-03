const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

const os = require('os');

const uploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'uploads')
  : path.join(__dirname, '../uploads');

const tempDir = path.join(uploadDir, '.tmp');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.docx'];

const mimeByExtension = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const sanitizeOriginalName = (fileName = 'document') => {
  const ext = path.extname(fileName).toLowerCase();
  const base = path
    .basename(fileName, ext)
    .replace(/[^\w.-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);

  return `${base || 'document'}${ext}`;
};

const isValidSignature = (extension, header) => {
  if (extension === '.pdf') {
    return header.slice(0, 5).toString('utf8') === '%PDF-';
  }

  if (extension === '.png') {
    return header.length >= 8 && header.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]));
  }

  if (extension === '.jpg' || extension === '.jpeg') {
    return header.length >= 3 && header[0] === 0xFF && header[1] === 0xD8 && header[2] === 0xFF;
  }

  if (extension === '.gif') {
    const signature = header.slice(0, 6).toString('ascii');
    return signature === 'GIF87a' || signature === 'GIF89a';
  }

  if (extension === '.docx') {
    return header.length >= 4 && header[0] === 0x50 && header[1] === 0x4B && header[2] === 0x03 && header[3] === 0x04;
  }

  return false;
};

const readHeader = async (filePath, length = 8192) => {
  const handle = await fs.promises.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(length);
    const { bytesRead } = await handle.read(buffer, 0, length, 0);
    return buffer.slice(0, bytesRead);
  } finally {
    await handle.close();
  }
};

const getChecksum = (filePath) => new Promise((resolve, reject) => {
  const hash = crypto.createHash('sha256');
  const stream = fs.createReadStream(filePath);

  stream.on('data', (chunk) => hash.update(chunk));
  stream.on('error', reject);
  stream.on('end', () => resolve(hash.digest('hex')));
});

const countPdfPages = async (filePath) => {
  try {
    const content = await fs.promises.readFile(filePath, 'latin1');
    const matches = content.match(/\/Type\s*\/Page\b/g);
    return matches?.length || 0;
  } catch {
    return 0;
  }
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, tempDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}.uploading`);
  },
});

const uploadOrderFile = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return cb(new Error('Only PDF, image, and DOCX files are allowed'));
    }

    return cb(null, true);
  },
});

const validateOrderFile = async (req, _res, next) => {
  if (!req.file) {
    return next();
  }

  const tempPath = req.file.path;
  const originalName = sanitizeOriginalName(req.file.originalname);
  const extension = path.extname(originalName).toLowerCase();

  try {
    const header = await readHeader(tempPath);
    if (!isValidSignature(extension, header)) {
      await fs.promises.unlink(tempPath).catch(() => undefined);
      const error = new Error('Uploaded file failed integrity validation');
      error.status = 400;
      return next(error);
    }

    const stats = await fs.promises.stat(tempPath);
    const checksum = await getChecksum(tempPath);
    const finalName = `${uuidv4()}${extension}`;
    const finalPath = path.join(uploadDir, finalName);
    const pageCount = extension === '.pdf' ? await countPdfPages(tempPath) : 0;

    await fs.promises.rename(tempPath, finalPath);

    req.validatedFile = {
      originalName,
      filename: finalName,
      path: finalPath,
      extension,
      mimeType: mimeByExtension[extension] || req.file.mimetype,
      size: stats.size,
      checksum,
      pageCount,
    };

    return next();
  } catch (error) {
    await fs.promises.unlink(tempPath).catch(() => undefined);
    error.status = error.status || 400;
    error.message = error.message || 'Unable to validate uploaded file';
    return next(error);
  }
};

module.exports = {
  uploadOrderFile,
  validateOrderFile,
  uploadDir,
  MAX_FILE_SIZE,
};
