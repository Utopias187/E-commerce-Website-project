const { Schema, model } = require('mongoose');

const productSchema = new Schema({
  name:        { type:String, required:true },
  price:       { type:Number, required:true, min:0 },
  category:    { type:String, index:true },
  images:      [String],
  stock:       { type:Number, default:0 },
  description: String
}, { timestamps:true });

productSchema.index({ name:'text', description:'text' });

module.exports = model('Product', productSchema);
