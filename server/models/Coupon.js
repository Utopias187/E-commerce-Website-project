const { Schema, model } = require('mongoose');
module.exports = model('Coupon', new Schema({
  code:     { type:String, unique:true },
  amount:   Number,      // fixed discount OR percentage
  percent:  Boolean,     // true = percentage
  expires:  Date,
  usedBy:   [String]     // userId list (optional)
}));

