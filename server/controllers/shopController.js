const Shop = require('../models/Shop');
const { syncShopQueueTime } = require('../utils/shopQueue');

const VALID_SHOP_STATUSES = ['open', 'busy', 'closed'];

const getShopById = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('owner', 'name email');

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const queueTime = await syncShopQueueTime(shop._id);
    const refreshedShop = await Shop.findById(shop._id).populate('owner', 'name email');

    return res.json({
      ...refreshedShop.toObject(),
      queueTime,
    });
  } catch (error) {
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
