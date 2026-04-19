const Order = require('../models/Order');
const Shop = require('../models/Shop');
const { ACTIVE_QUEUE_STATUSES } = require('./orderStatus');

const syncShopQueueTime = async (shopId) => {
  const activeOrders = await Order.countDocuments({
    shop: shopId,
    status: { $in: ACTIVE_QUEUE_STATUSES },
  });

  const queueTime = activeOrders * 2;

  await Shop.findByIdAndUpdate(shopId, { queueTime });

  return queueTime;
};

module.exports = {
  syncShopQueueTime,
};
