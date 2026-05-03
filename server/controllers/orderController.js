const mongoose = require('mongoose');
const path = require('path');
const Order = require('../models/Order');
const Shop = require('../models/Shop');
const {
  getAllowedStatuses,
  normalizeOrderStatus,
  toStoredOrderStatus,
} = require('../utils/orderStatus');
const { syncShopQueueTime } = require('../utils/shopQueue');

const getFileUrl = (req, filePath = '') => {
  if (!filePath) {
    return '';
  }

  const relativePath = `/uploads/${encodeURIComponent(filePath)}`;
  if (!req) {
    return relativePath;
  }

  const forwardedProto = req.headers['x-forwarded-proto'];
  const protocol = forwardedProto ? forwardedProto.split(',')[0].trim() : req.protocol;
  const host = req.get('host');

  return host ? `${protocol}://${host}${relativePath}` : relativePath;
};

const formatOrder = (order, req) => {
  const plainOrder = order.toObject ? order.toObject() : order;
  const normalizedStatus = normalizeOrderStatus(plainOrder.status);
  const fileExtension = path.extname(plainOrder.fileName || plainOrder.filePath || '').toLowerCase();

  return {
    ...plainOrder,
    fileExtension,
    fileUrl: getFileUrl(req, plainOrder.filePath),
    rawStatus: plainOrder.status,
    status: normalizedStatus,
  };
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

    const shop = mongoose.Types.ObjectId.isValid(shopId)
      ? await Shop.findById(shopId)
      : await Shop.findOne({ name: shopName });

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    if (shop.status === 'closed') {
      return res.status(400).json({ message: 'Shop is currently closed' });
    }

    const order = await Order.create({
      user: req.user?._id || null,
      shop: shop._id,
      shopName: shop.name,
      customerName: customerName || req.user?.name || '',
      customerEmail: customerEmail || req.user?.email || '',
      customerPhone: customerPhone || req.user?.phone || '',
      fileName: req.file ? req.file.originalname : req.body.fileName || 'document',
      filePath: req.file ? req.file.filename : '',
      printType,
      colorMode,
      sides,
      copies: Number(copies) || 1,
      pages: Number(pages) || 1,
      notes,
      amount: Number(amount) || 0,
      paymentStatus: paymentStatus || 'paid',
      status: 'pending',
    });

    const queueTime = await syncShopQueueTime(shop._id);
    const populatedOrder = await Order.findById(order._id).populate('shop', 'name queueTime status');

    return res.status(201).json({
      ...formatOrder(populatedOrder, req),
      queueTime,
    });
  } catch (error) {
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
      .sort({ createdAt: -1 });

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

    const orders = await Order.find({
      $or: [
        { shop: shop._id },
        { shopId: shop._id },
      ],
    })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return res.json({
      shop,
      orders: orders.map((order) => formatOrder(order, req)),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch shop orders' });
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
  updateOrderStatus,
};
