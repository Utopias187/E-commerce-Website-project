/* server/controllers/order.js */

const Order   = require('../models/Order');
const Product = require('../models/Product');

/* helper used by create */
async function validateStock(items) {
  for (const it of items) {
    const p = await Product.findById(it.product);
    if (!p || p.stock < it.qty) {
      throw new Error(`${p?.name || 'Item'} is out of stock`);
    }
    it.price = p.price; // snapshot price
  }
}

exports.create = async (req, res, next) => {
  try {
    const { items, shipping } = req.body;
    await validateStock(items);

    const total = items.reduce((s, i) => s + i.price * i.qty, 0);

    const order = await Order.create({
      user: req.user._id,
      items,
      shipping,
      total,
      status: 'pending'
    });

    res.status(201).json(order);
  } catch (err) { next(err); }
};

exports.mine = async (req, res, next) => {
  try {
    const mine = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json(mine);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const ord = await Order.findById(req.params.id);
    if (!ord) return res.status(404).json({ msg: 'Order not found' });
    if (!ord.user.equals(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ msg: 'Forbidden' });

    Object.assign(ord, req.body);
    await ord.save();
    res.json(ord);
  } catch (err) { next(err); }
};

/* ── ADMIN‑ONLY ───────────────────────────────────────── */

exports.listAll = async (_req, res, next) => {
  try {
    const all = await Order.find()
      .populate('user', 'email')
      .sort('-createdAt');
    res.json(all);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const ord = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(ord);
  } catch (err) { next(err); }
};
