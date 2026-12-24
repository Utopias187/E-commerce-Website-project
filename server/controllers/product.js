const Product = require('../models/Product');
const httpError    = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

const MAX_LIMIT = 100;
const wholeNumber = (value, fallback) => Math.max(1, Number.parseInt(value, 10) || fallback);

const orNotFound = product => {
  if (!product) throw httpError(404, 'Product not found');
  return product;
};

exports.list = asyncHandler(async (req, res) => {
  const page  = wholeNumber(req.query.page, 1);
  const limit = Math.min(wholeNumber(req.query.limit, 10), MAX_LIMIT);
  const q     = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  const products = await Product.find(q ? { $text: { $search: q } } : {})
    .sort('_id')
    .skip((page - 1) * limit)
    .limit(limit);
  res.json(products);
});

exports.getOne = asyncHandler(async (req, res) =>
  res.json(orNotFound(await Product.findById(req.params.id))));

exports.create = asyncHandler(async (req, res) =>
  res.status(201).json(await Product.create(req.body)));

exports.update = asyncHandler(async (req, res) =>
  res.json(orNotFound(await Product.findByIdAndUpdate(
    req.params.id, { $set: req.body }, { returnDocument: 'after', runValidators: true }))));

exports.remove = asyncHandler(async (req, res) => {
  orNotFound(await Product.findByIdAndDelete(req.params.id));
  res.json({ message: 'Deleted' });
});
