const { Schema, model, Types } = require('mongoose');

const STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];

const itemSchema = new Schema({
  product: { type: Types.ObjectId, ref: 'Product', required: true },
  name:    { type: String, required: true },
  price:   { type: Number, required: true, min: 0 }, // price when ordered
  qty:     { type: Number, required: true, min: 1 }
}, { _id: false });

const requiredText = { type: String, required: true, trim: true, maxlength: 120 };

const shippingSchema = new Schema({
  name:    requiredText,
  address: requiredText,
  city:    requiredText,
  state:   requiredText,
  zip:     { ...requiredText, maxlength: 12 },
  country: { ...requiredText, default: 'US' }
}, { _id: false });

const orderSchema = new Schema({
  user:         { type: Types.ObjectId, ref: 'User', required: true, index: true },
  items:        { type: [itemSchema], validate: list => list.length > 0 },
  shipping:     { type: shippingSchema, required: true },
  subtotal:     { type: Number, required: true, min: 0 },
  shippingCost: { type: Number, required: true, min: 0 },
  total:        { type: Number, required: true, min: 0 },
  status:       { type: String, enum: STATUSES, default: 'pending' },
  paymentIntentId: String
}, { timestamps: true });

module.exports = model('Order', orderSchema);
module.exports.STATUSES = STATUSES;
