const { Schema, model, Types } = require('mongoose');

const reviewSchema = new Schema({
  user:    { type:Types.ObjectId, ref:'User', required:true },
  product: { type:Types.ObjectId, ref:'Product', required:true },
  rating:  { type:Number, min:1, max:5, required:true },
  comment: { type:String, maxlength:2000 }
}, { timestamps:true });

reviewSchema.index({ user:1, product:1 }, { unique:true });

module.exports = model('Review', reviewSchema);
