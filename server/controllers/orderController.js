const { db } = require('../config/firebase');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const cleanupUploadedFile = async (filePath) => {
  if (filePath) {
    await fs.promises.unlink(filePath).catch(() => undefined);
  }
};

const createOrder = async (req, res) => {
  try {
    const {
      shopId,
      shopName,
      printType,
      colorMode,
      sides,
      copies,
      pages,
      notes,
      amount,
      customerName,
      customerEmail,
      customerPhone,
    } = req.body;

    if (!req.validatedFile) {
      return res.status(400).json({ message: 'A valid file is required' });
    }

    const shopDoc = await db.collection('shops').doc(shopId).get();
    if (!shopDoc.exists) {
      await cleanupUploadedFile(req.validatedFile.path);
      return res.status(404).json({ message: 'Shop not found' });
    }
    const shop = shopDoc.data();

    let driveFileId = '';
    let driveFileLink = '';

    if (shop.googleDriveLinked && shop.googleDriveRefreshToken) {
      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET
      );
      oauth2Client.setCredentials({ refresh_token: shop.googleDriveRefreshToken });
      const drive = google.drive({ version: 'v3', auth: oauth2Client });

      const fileMetadata = {
        name: req.validatedFile.originalName,
        parents: shop.googleDriveFolderId ? [shop.googleDriveFolderId] : []
      };

      const media = {
        mimeType: req.validatedFile.mimeType,
        body: fs.createReadStream(req.validatedFile.path)
      };

      const driveRes = await drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id, webViewLink, webContentLink'
      });

      driveFileId = driveRes.data.id;
      driveFileLink = driveRes.data.webViewLink;
    } else {
      await cleanupUploadedFile(req.validatedFile.path);
      return res.status(400).json({ message: 'Shop has not linked their Google Drive.' });
    }

    const orderId = `PRT${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder = {
      orderId,
      user: req.user ? req.user.uid : null,
      shopId,
      shopName,
      customerName: customerName || (req.user ? req.user.email : ''),
      customerEmail: customerEmail || (req.user ? req.user.email : ''),
      customerPhone: customerPhone || '',
      fileName: req.validatedFile.originalName,
      fileMimeType: req.validatedFile.mimeType,
      fileSize: req.validatedFile.size,
      driveFileId,
      driveFileLink,
      printType,
      colorMode,
      sides,
      copies: Number(copies) || 1,
      pages: Number(pages) || req.validatedFile.pageCount || 1,
      notes,
      amount: Number(amount) || 0,
      paymentStatus: 'paid',
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const docRef = await db.collection('orders').add(newOrder);
    newOrder._id = docRef.id;
    newOrder.id = docRef.id;

    await cleanupUploadedFile(req.validatedFile.path);

    return res.status(201).json(newOrder);

  } catch (error) {
    console.error(error);
    if (req.validatedFile && req.validatedFile.path) {
      await cleanupUploadedFile(req.validatedFile.path);
    }
    return res.status(500).json({ message: error.message || 'Unable to create order' });
  }
};

module.exports = {
  createOrder,
};
