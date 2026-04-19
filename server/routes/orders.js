const router = require('express').Router();
const protect = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const requireRole = require('../middleware/requireRole');
const upload = require('../middleware/orderUpload');
const {
  createOrder,
  getTrackedOrder,
  getUserOrders,
  getOwnerShopOrders,
  updateOrderStatus,
} = require('../controllers/orderController');

router.post('/', optionalAuth, upload.single('file'), createOrder);
router.get('/track/:orderId', getTrackedOrder);
router.get('/user', protect, getUserOrders);
router.get('/my', protect, getUserOrders);
router.get('/shop', protect, requireRole('shopOwner'), getOwnerShopOrders);
router.put('/:id/status', protect, requireRole('shopOwner'), updateOrderStatus);
router.patch('/:id/status', protect, requireRole('shopOwner'), updateOrderStatus);

module.exports = router;
