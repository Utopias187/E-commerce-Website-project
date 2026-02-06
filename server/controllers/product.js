// server/controllers/product.js
const Product = require('../models/Product');

exports.list = async (req, res) => {
  const { page = 1, limit = 10, q = '' } = req.query;
  const query = q ? { $text: { $search: q } } : {};
  const products = await Product.find(query)
    .skip((page - 1) * limit)
    .limit(limit);
  res.json(products);
};

exports.getOne = async (req, res) =>
  res.json(await Product.findById(req.params.id));

exports.create = async (req, res) =>
  res.status(201).json(await Product.create(req.body));

exports.update = async (req, res) =>
  res.json(await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }));

exports.remove = async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ msg: 'deleted' });
};
