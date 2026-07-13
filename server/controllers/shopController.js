const Shop = require('../models/Shop');
const { syncShopQueueTime } = require('../utils/shopQueue');

const VALID_SHOP_STATUSES = ['open', 'busy', 'closed'];

const { db } = require('../config/firebase');
const getShopById = async (req, res) => {
  try {
    const shopDoc = await db.collection('shops').doc(req.params.id).get();

    if (!shopDoc.exists) {
      // Also try to find it by shopId field if it wasn't the document ID
      const snapshot = await db.collection('shops').where('shopId', '==', req.params.id).get();
      if (snapshot.empty) {
        return res.status(404).json({ message: 'Shop not found' });
      }
      return res.json({ _id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
    }

    return res.json({ _id: shopDoc.id, ...shopDoc.data() });
  } catch (error) {
    console.error('Error fetching shop:', error);
    return res.status(500).json({ message: error.message || 'Unable to fetch shop' });
  }
};

const updateShopStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (status && !VALID_SHOP_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid shop status' });
    }

    const shop = await Shop.findById(req.params.id);
    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    if (shop.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (status) {
      shop.status = status;
    }

    shop.queueTime = await syncShopQueueTime(shop._id);
    await shop.save();

    const refreshedShop = await Shop.findById(shop._id).populate('owner', 'name email');

    return res.json(refreshedShop);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update shop status' });
  }
};

module.exports = {
  getShopById,
  updateShopStatus,
};
