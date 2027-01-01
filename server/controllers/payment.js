const { isValidObjectId } = require('mongoose');
const Stripe  = require('stripe');
const Order   = require('../models/Order');
const Product = require('../models/Product');
const httpError    = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const sellOrder    = require('../utils/sellOrder');
const { toCents }  = require('../utils/money');

const CURRENCY = 'usd';

/* Created on first use, so the shop can be browsed without a Stripe key. */
let client;
function stripe() {
  if (!process.env.STRIPE_SECRET) throw httpError(503, 'Payments are not set up on this server');
  client ??= new Stripe(process.env.STRIPE_SECRET);
  return client;
}

async function findOwnOrder(req) {
  const { orderId } = req.body;
  const order = typeof orderId === 'string' && isValidObjectId(orderId)
    ? await Order.findOne({ _id: orderId, user: req.user._id })
    : null;
  if (!order) throw httpError(404, 'Order not found');
  return order;
}

const markPaid = async order => await sellOrder(order._id) ?? Order.findById(order._id);

/* An unpaid order can wait for days, so check stock again before taking money. */
async function checkStock(order) {
  const inStock = await Promise.all(order.items.map(i =>
    Product.exists({ _id: i.product, stock: { $gte: i.qty } })));
  const missing = order.items.find((_item, index) => !inStock[index]);
  if (missing) throw httpError(409, `${missing.name} is now out of stock`);
}

const paidInFull = (intent, order) =>
  intent.status === 'succeeded' &&
  intent.currency === CURRENCY &&
  intent.amount_received === toCents(order.total);

/* The amount always comes from the saved order. Any amount in the request is ignored. */
exports.intent = asyncHandler(async (req, res) => {
  const order = await findOwnOrder(req);
  if (order.status !== 'pending') throw httpError(409, 'This order is already paid or closed');

  const intent = order.paymentIntentId
    ? await stripe().paymentIntents.retrieve(order.paymentIntentId)
    : await stripe().paymentIntents.create({
        amount: toCents(order.total),
        currency: CURRENCY,
        payment_method_types: ['card'],
        metadata: { orderId: order.id }
      }, { idempotencyKey: `order-${order.id}` });

  if (!order.paymentIntentId) {
    order.paymentIntentId = intent.id;
    await order.save();
  }
  // Covers a customer who paid but closed the page before it was confirmed.
  if (paidInFull(intent, order)) return res.json({ order: await markPaid(order) });

  await checkStock(order);
  res.json({ clientSecret: intent.client_secret });
});

/* Ask Stripe whether the payment went through, rather than believing the browser. */
exports.confirm = asyncHandler(async (req, res) => {
  const order = await findOwnOrder(req);
  if (order.status !== 'pending') return res.json(order);
  if (!order.paymentIntentId) throw httpError(409, 'Payment has not been started');

  const intent = await stripe().paymentIntents.retrieve(order.paymentIntentId);
  if (!paidInFull(intent, order)) throw httpError(402, 'Payment has not been completed');
  res.json(await markPaid(order));
});

/* Stripe calls this itself, so an order is finished even if the customer never comes back. */
exports.webhook = asyncHandler(async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw httpError(503, 'Stripe webhooks are not set up on this server');

  let event;
  try {
    event = stripe().webhooks.constructEvent(req.body, req.get('Stripe-Signature'), secret);
  } catch (err) {
    if (err.type !== 'StripeSignatureVerificationError') throw err;
    throw httpError(400, 'Invalid Stripe signature');
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    const order = await Order.findOne({ paymentIntentId: intent.id });
    if (order && paidInFull(intent, order)) await markPaid(order);
  }
  res.json({ received: true });
});
