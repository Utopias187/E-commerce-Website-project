const { isValidObjectId } = require('mongoose');
const Product = require('../models/Product');
const Review  = require('../models/Review');
const httpError    = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

exports.add = asyncHandler(async (req, res) => {
  const { product, rating, comment } = req.body;
  if (typeof product !== 'string' || !isValidObjectId(product) || !(await Product.exists({ _id: product })))
    throw httpError(404, 'Product not found');

  const review = await Review.create({ product, rating, comment, user: req.user._id });
  res.status(201).json(review);
});

exports.list = asyncHandler(async (req, res) =>
  res.json(await Review.find({ product: req.params.productId }).sort('-createdAt')));
