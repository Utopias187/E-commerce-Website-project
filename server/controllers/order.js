const { isValidObjectId } = require('mongoose');
const Order   = require('../models/Order');
const Product = require('../models/Product');
const httpError    = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const sellOrder    = require('../utils/sellOrder');
const { toCents, toDollars, SHIPPING_CENTS } = require('../utils/money');

const MAX_LINES = 50;
const MAX_QTY   = 99;

/* Check the requested items and combine repeated products: Map of product id to quantity. */
function readItems(items) {
  if (!Array.isArray(items) || !items.length || items.length > MAX_LINES)
    throw httpError(400, 'An order needs between 1 and 50 items');

  const wanted = new Map();
  for (const item of items) {
    const id = item?.product;
    if (typeof id !== 'string' || !isValidObjectId(id)) throw httpError(400, 'Unknown product');
    const qty = (wanted.get(id) ?? 0) + (Number.isInteger(item.qty) && item.qty > 0 ? item.qty : NaN);
    if (!(qty <= MAX_QTY)) throw httpError(400, `Quantity must be a whole number from 1 to ${MAX_QTY}`);
    wanted.set(id, qty);
  }
  return wanted;
}

/* Names and prices come from the database, never from the request. */
async function priceItems(wanted) {
  const products = await Product.find({ _id: { $in: [...wanted.keys()] } });
  const byId = new Map(products.map(p => [p.id, p]));

  return [...wanted].map(([id, qty]) => {
    const product = byId.get(id);
    if (!product) throw httpError(400, 'A product in your cart is no longer available');
    if (product.stock < qty) throw httpError(400, `${product.name} is out of stock`);
    return { product: product._id, name: product.name, price: product.price, qty };
  });
}

async function findOwnOrder(req) {
  const order = await Order.findById(req.params.id);
  // Someone else's order looks the same as one that does not exist.
  if (!order || !order.user.equals(req.user._id)) throw httpError(404, 'Order not found');
  return order;
}

exports.create = asyncHandler(async (req, res) => {
  const items = await priceItems(readItems(req.body.items));
  const subtotal = items.reduce((sum, i) => sum + toCents(i.price) * i.qty, 0);

  const order = await Order.create({
    user: req.user._id,
    items,
    shipping: req.body.shipping,
    subtotal: toDollars(subtotal),
    shippingCost: toDollars(SHIPPING_CENTS),
    total: toDollars(subtotal + SHIPPING_CENTS)
  });
  res.status(201).json(order);
});

exports.mine = asyncHandler(async (req, res) =>
  res.json(await Order.find({ user: req.user._id }).sort('-createdAt')));

exports.getOne = asyncHandler(async (req, res) => res.json(await findOwnOrder(req)));

/* Customers can only change the address, and only before paying. */
exports.updateShipping = asyncHandler(async (req, res) => {
  const order = await findOwnOrder(req);
  if (order.status !== 'pending') throw httpError(409, 'A paid order cannot be changed');
  order.shipping = req.body.shipping;
  await order.save();
  res.json(order);
});

/* ── Admin only ───────────────────────────────────────── */

exports.listAll = asyncHandler(async (_req, res) =>
  res.json(await Order.find().populate('user', 'email').sort('-createdAt')));

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!Order.STATUSES.includes(status)) throw httpError(400, 'Unknown status');

  if (status === 'pending') throw httpError(409, 'An order cannot go back to pending');

  const { id } = req.params;
  const sold = status !== 'cancelled' && await sellOrder(id, status);
  const order = sold || await Order.findOneAndUpdate(
    { _id: id, status: { $ne: 'cancelled' } }, { status }, { returnDocument: 'after' });
  if (!order) throw await Order.exists({ _id: id })
    ? httpError(409, 'A cancelled order cannot be reopened')
    : httpError(404, 'Order not found');
  res.json(await order.populate('user', 'email'));
});
