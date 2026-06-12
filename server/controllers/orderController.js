const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const Order = require('../models/Order');
const Shop = require('../models/Shop');
const { uploadDir } = require('../middleware/orderUpload');
const {
  getAllowedStatuses,
  normalizeOrderStatus,
  toStoredOrderStatus,
} = require('../utils/orderStatus');
const { syncShopQueueTime } = require('../utils/shopQueue');

const getAbsoluteRoute = (req, relativePath = '') => {
  if (!relativePath) {
    return '';
  }

  if (!req) {
    return relativePath;
  }

  const forwardedProto = req.headers['x-forwarded-proto'];
  const protocol = forwardedProto ? forwardedProto.split(',')[0].trim() : req.protocol;
  const host = req.get('host');

  return host ? `${protocol}://${host}${relativePath}` : relativePath;
};

const getFileUrl = (req, orderId = '') => (
  getAbsoluteRoute(req, orderId ? `/api/orders/${orderId}/file` : '')
);

const getFileDownloadUrl = (req, orderId = '') => (
  getAbsoluteRoute(req, orderId ? `/api/orders/${orderId}/file/download` : '')
);

const formatOrder = (order, req) => {
  const plainOrder = order.toObject ? order.toObject() : order;
  const normalizedStatus = normalizeOrderStatus(plainOrder.status);
  const fileExtension = path.extname(plainOrder.fileName || plainOrder.filePath || '').toLowerCase();
  const orderId = String(plainOrder._id || '');

  return {
    ...plainOrder,
    fileExtension,
    fileUrl: getFileUrl(req, orderId),
    fileDownloadUrl: getFileDownloadUrl(req, orderId),
    hasFile: Boolean(plainOrder.filePath),
    rawStatus: plainOrder.status,
    status: normalizedStatus,
  };
};

const getSafeFilePath = (fileName = '') => {
  if (!fileName) {
    return '';
  }

  const resolvedUploadDir = path.resolve(uploadDir);
  const resolvedFilePath = path.resolve(uploadDir, path.basename(fileName));
  return resolvedFilePath.startsWith(resolvedUploadDir) ? resolvedFilePath : '';
};

const userCanAccessOrderFile = (order, user) => {
  if (!order || !user) {
    return false;
  }

  const userId = user._id.toString();
  const orderUserId = order.user?._id?.toString?.() || order.user?.toString?.();
  const ownerId = order.shop?.owner?._id?.toString?.() || order.shop?.owner?.toString?.();

  return orderUserId === userId || ownerId === userId;
};

const cleanupUploadedFile = async (filePath = '') => {
  if (filePath) {
    await fs.promises.unlink(filePath).catch(() => undefined);
  }
};

const findOwnerShop = async (ownerId) => {
  const shop = await Shop.findOne({ owner: ownerId });
  if (!shop) {
    return null;
  }

  await syncShopQueueTime(shop._id);
  return Shop.findById(shop._id).populate('owner', 'name email');
};

const createOrder = async (req, res) => {
  let savedFilePath = req.validatedFile?.path;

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
      paymentStatus,
      customerName,
      customerEmail,
      customerPhone,
    } = req.body;

    if (!req.validatedFile) {
      return res.status(400).json({ message: 'A valid PDF or image file is required' });
    }

    const shop = mongoose.Types.ObjectId.isValid(shopId)
      ? await Shop.findById(shopId)
      : await Shop.findOne({ name: shopName });

    if (!shop) {
      await cleanupUploadedFile(savedFilePath);
      savedFilePath = '';
      return res.status(404).json({ message: 'Shop not found' });
    }

    if (shop.status === 'closed') {
      await cleanupUploadedFile(savedFilePath);
      savedFilePath = '';
      return res.status(400).json({ message: 'Shop is currently closed' });
    }

    const order = await Order.create({
      user: req.user?._id || null,
      shop: shop._id,
      shopName: shop.name,
      customerName: customerName || req.user?.name || '',
      customerEmail: customerEmail || req.user?.email || '',
      customerPhone: customerPhone || req.user?.phone || '',
      fileName: req.validatedFile.originalName,
      filePath: req.validatedFile.filename,
      fileMimeType: req.validatedFile.mimeType,
      fileSize: req.validatedFile.size,
      fileChecksum: req.validatedFile.checksum,
      filePageCount: req.validatedFile.pageCount,
      printType,
      colorMode,
      sides,
      copies: Number(copies) || 1,
      pages: Number(pages) || req.validatedFile.pageCount || 1,
      notes,
      amount: Number(amount) || 0,
      paymentStatus: paymentStatus || 'paid',
      status: 'pending',
    });

    savedFilePath = '';

    const queueTime = await syncShopQueueTime(shop._id);
    const populatedOrder = await Order.findById(order._id).populate('shop', 'name queueTime status');

    return res.status(201).json({
      ...formatOrder(populatedOrder, req),
      queueTime,
    });
  } catch (error) {
    await cleanupUploadedFile(savedFilePath);

    return res.status(500).json({ message: error.message || 'Unable to create order' });
  }
};

const getTrackedOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
      .populate('shop', 'name address queueTime status');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await syncShopQueueTime(order.shop?._id || order.shop);
    const refreshedOrder = await Order.findById(order._id).populate('shop', 'name address queueTime status');

    return res.json(formatOrder(refreshedOrder, req));
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch order' });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [
        { user: req.user._id },
        { userId: req.user._id },
      ],
    })
      .populate('shop', 'name queueTime status address')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json(orders.map((order) => formatOrder(order, req)));
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch user orders' });
  }
};

const getOwnerShopOrders = async (req, res) => {
  try {
    const shop = await findOwnerShop(req.user._id);

    if (!shop) {
      return res.status(404).json({ message: 'No shop found for this owner' });
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 200);
    const skip = (page - 1) * limit;
    const statuses = String(req.query.statuses || '')
      .split(',')
      .map((status) => status.trim())
      .filter(Boolean);

    const orderQuery = {
      $or: [
        { shop: shop._id },
        { shopId: shop._id },
      ],
    };

    if (statuses.length) {
      orderQuery.status = { $in: statuses };
    }

    const [orders, total] = await Promise.all([
      Order.find(orderQuery)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(orderQuery),
    ]);

    return res.json({
      shop,
      orders: orders.map((order) => formatOrder(order, req)),
      pagination: {
        page,
        limit,
        total,
        hasMore: skip + orders.length < total,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch shop orders' });
  }
};

const serveOrderFile = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('shop', 'owner');

    if (!order || !order.filePath) {
      return res.status(404).json({ message: 'File not found' });
    }

    if (!userCanAccessOrderFile(order, req.user)) {
      return res.status(403).json({ message: 'Not authorized to access this file' });
    }

    const filePath = getSafeFilePath(order.filePath);
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Stored file is missing' });
    }

    const download = req.params.action === 'download' || req.query.download === '1';
    const disposition = download ? 'attachment' : 'inline';
    const safeName = path.basename(order.fileName || 'document.pdf').replace(/"/g, '');

    res.setHeader('Content-Type', order.fileMimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
    res.setHeader('Cache-Control', 'private, max-age=60');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    return res.sendFile(filePath);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to load file' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const nextStatus = toStoredOrderStatus(req.body.status);

    if (!nextStatus) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${getAllowedStatuses().join(', ')}`,
      });
    }

    const order = await Order.findById(req.params.id).populate('shop');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (!order.shop || order.shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    order.status = nextStatus;
    order.updatedAt = new Date();
    await order.save();

    const queueTime = await syncShopQueueTime(order.shop._id);
    const populatedOrder = await Order.findById(order._id)
      .populate('shop', 'name queueTime status')
      .populate('user', 'name email');

    return res.json({
      ...formatOrder(populatedOrder, req),
      queueTime,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update order status' });
  }
};

module.exports = {
  createOrder,
  getTrackedOrder,
  getUserOrders,
  getOwnerShopOrders,
  serveOrderFile,
  updateOrderStatus,
};
