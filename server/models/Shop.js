const mongoose = require('mongoose');

const ShopSchema = new mongoose.Schema({
  owner:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:      { type: String, required: true },
  address:   { type: String, required: true },
  phone:     { type: String, default: '' },
  hours:     { type: String, default: '9:00 AM – 8:00 PM' },
  status:    { type: String, enum: ['open', 'busy', 'closed'], default: 'open' },
  queueTime: { type: Number, default: 0 },            // minutes
  distance:  { type: Number, default: 0 },            // km (set by geo lookup)
  rating:    { type: Number, default: 0, min: 0, max: 5 },
  reviews:   { type: Number, default: 0 },
  services:  { type: [String], default: ['B&W Print', 'Color Print', 'Xerox'] },
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },  // [lng, lat]
  },
  createdAt: { type: Date, default: Date.now },
});

ShopSchema.index({ location: '2dsphere' });
ShopSchema.index({ owner: 1 }, { unique: true });
ShopSchema.index({ status: 1, queueTime: 1 });
ShopSchema.index({ name: 'text', address: 'text' });

module.exports = mongoose.model('Shop', ShopSchema);
