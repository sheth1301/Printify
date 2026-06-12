const router = require('express').Router();
const protect = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const requireRole = require('../middleware/requireRole');
const { uploadOrderFile, validateOrderFile } = require('../middleware/orderUpload');
const {
  createOrder,
  getTrackedOrder,
  getUserOrders,
  getOwnerShopOrders,
  serveOrderFile,
  updateOrderStatus,
} = require('../controllers/orderController');

router.post('/', optionalAuth, uploadOrderFile.single('file'), validateOrderFile, createOrder);
router.get('/track/:orderId', getTrackedOrder);
router.get('/user', protect, getUserOrders);
router.get('/my', protect, getUserOrders);
router.get('/shop', protect, requireRole('shopOwner'), getOwnerShopOrders);
router.get('/:id/file', protect, serveOrderFile);
router.get('/:id/file/:action(download)', protect, serveOrderFile);
router.put('/:id/status', protect, requireRole('shopOwner'), updateOrderStatus);
router.patch('/:id/status', protect, requireRole('shopOwner'), updateOrderStatus);

module.exports = router;
