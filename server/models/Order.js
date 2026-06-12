const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const OrderSchema = new mongoose.Schema({
  orderId:   { type: String, default: () => 'PRT' + Math.floor(10000 + Math.random() * 90000), unique: true },
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  shop:      { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', required: true },
  shopName:  { type: String },
  customerName: { type: String, default: '' },
  customerEmail: { type: String, default: '' },
  customerPhone: { type: String, default: '' },
  fileName:  { type: String, required: true },
  filePath:  { type: String },     // server file path
  fileMimeType: { type: String, default: '' },
  fileSize: { type: Number, default: 0 },
  fileChecksum: { type: String, default: '' },
  filePageCount: { type: Number, default: 0 },
  printType: { type: String, enum: ['print', 'xerox'], default: 'print' },
  colorMode: { type: String, enum: ['bw', 'color'],   default: 'bw' },
  sides:     { type: String, enum: ['single', 'double'], default: 'single' },
  copies:    { type: Number, default: 1, min: 1 },
  pages:     { type: Number, default: 1, min: 1 },
  notes:     { type: String, default: '' },
  amount:    { type: Number, required: true },
  status:    { type: String, enum: ['pending', 'accepted', 'printing', 'ready', 'completed', 'cancelled', 'uploaded', 'collected'], default: 'pending' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

OrderSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

OrderSchema.index({ shop: 1, status: 1, createdAt: -1 });
OrderSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Order', OrderSchema);
