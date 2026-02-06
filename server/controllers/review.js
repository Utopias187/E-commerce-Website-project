const Review = require('../models/Review');

exports.add = async (req, res) => {
  const review = await Review.create({
    ...req.body,
    user: req.user._id
  });
  res.status(201).json(review);
};

exports.list = async (req, res) =>
  res.json(await Review.find({ product: req.params.productId }));
