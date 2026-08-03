const router = require('express').Router();
const protect = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const { uploadOrderFile, validateOrderFile } = require('../middleware/orderUpload');
const {
  createOrder,
  getUserOrders,
  trackOrder
} = require('../controllers/orderController');

router.get('/user', protect, getUserOrders);
router.get('/track/:id', trackOrder);
router.post('/', optionalAuth, uploadOrderFile.single('file'), validateOrderFile, createOrder);

module.exports = router;
