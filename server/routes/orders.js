const router = require('express').Router();
const optionalAuth = require('../middleware/optionalAuth');
const { uploadOrderFile, validateOrderFile } = require('../middleware/orderUpload');
const {
  createOrder,
} = require('../controllers/orderController');

router.post('/', optionalAuth, uploadOrderFile.single('file'), validateOrderFile, createOrder);

module.exports = router;
