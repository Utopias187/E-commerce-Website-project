const { beforeEach, mock, test } = require('node:test');
const { expect } = require('expect');
const Stripe  = require('stripe');
const Order   = require('../models/Order');
const Product = require('../models/Product');
const { useDatabase, logIn, addProduct, api, placeOrder } = require('./helpers');

useDatabase();

const TOTAL_CENTS = 3099; // two mugs at $12.50 plus $5.99 shipping
const succeeded = { id: 'pi_1', status: 'succeeded', currency: 'usd', amount_received: TOTAL_CENTS };

// The real Stripe client, with only its network calls replaced.
const intents = Object.getPrototypeOf(new Stripe('sk_test_fake').paymentIntents);
const create   = mock.method(intents, 'create', () => {});
const retrieve = mock.method(intents, 'retrieve', () => {});
const answer = (call, value) => call.mock.mockImplementation(async () => value);

let token, mug, order;

beforeEach(async () => {
  process.env.STRIPE_SECRET = 'sk_test_fake';
  create.mock.resetCalls();
  answer(create, { id: 'pi_1', status: 'requires_payment_method', client_secret: 'secret_1' });
  answer(retrieve, succeeded);
  token = await logIn();
  mug = await addProduct();
  order = (await placeOrder(token, mug)).body;
});

const start   = (body = {}, as = token) => api('post', '/api/payments/intent', as).send({ orderId: order._id, ...body });
const confirm = (as = token) => api('post', '/api/payments/confirm', as).send({ orderId: order._id });

test('charges the saved total, whatever amount the browser sends', async () => {
  const res = await start({ amount: 0.5, total: 0.5 });
  expect(res.body).toEqual({ clientSecret: 'secret_1' });
  expect(create.mock.calls[0].arguments).toEqual([
    expect.objectContaining({ amount: TOTAL_CENTS, currency: 'usd' }),
    { idempotencyKey: `order-${order._id}` }
  ]);
});

test("cannot pay for or confirm someone else's order", async () => {
  const stranger = await logIn({ email: 'stranger@example.com' });
  expect((await start({}, stranger)).status).toBe(404);
  expect((await confirm(stranger)).status).toBe(404);
  expect(create.mock.callCount()).toBe(0);
});

test('marks the order paid and reduces stock once', async () => {
  await start();
  expect((await confirm()).body.status).toBe('paid');
  expect((await confirm()).body.status).toBe('paid');
  expect((await Product.findById(mug.id)).stock).toBe(3);
});

test('reduces stock once when two confirmations arrive together', async () => {
  await start();
  await Promise.all([confirm(), confirm(), confirm()]);
  expect((await Product.findById(mug.id)).stock).toBe(3);
});

for (const [label, change] of [
  ['is unfinished', { status: 'requires_payment_method' }],
  ['is too small', { amount_received: 50 }],
  ['is in another currency', { currency: 'jpy' }]
]) test(`does not mark the order paid when the payment ${label}`, async () => {
  await start();
  answer(retrieve, { ...succeeded, ...change });
  expect((await confirm()).status).toBe(402);
  expect((await Order.findById(order._id)).status).toBe('pending');
});

test('does not confirm a payment that was never started', async () => {
  expect((await confirm()).status).toBe(409);
});

test('finishes an order that was paid before the page closed', async () => {
  await start();
  expect((await start()).body.order.status).toBe('paid');
  expect(create.mock.callCount()).toBe(1);
});

test('does not start a payment when an item has since sold out', async () => {
  await Product.updateOne({ _id: mug.id }, { stock: 1 });
  const res = await start();
  expect(res.status).toBe(409);
  expect(res.body.message).toBe('Mug is now out of stock');
});

test('does not take payment twice', async () => {
  await start();
  await confirm();
  expect((await start()).status).toBe(409);
});

test('says so when Stripe is not set up', async () => {
  delete process.env.STRIPE_SECRET;
  const res = await start();
  expect(res.status).toBe(503);
  expect(res.body.message).toMatch(/not set up/);
});

test('hides the details of an unexpected Stripe error', async () => {
  const log = mock.method(console, 'error', () => {});
  create.mock.mockImplementation(async () => { throw new Error('secret detail'); });
  const res = await start();
  expect(res.status).toBe(500);
  expect(res.body).toEqual({ message: 'Server error' });
  log.mock.restore();
});

const WEBHOOK_SECRET = 'whsec_test_fake';

function webhook(intent, { type = 'payment_intent.succeeded', secret = WEBHOOK_SECRET } = {}) {
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
  const payload = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object: intent } });
  const signature = new Stripe('sk_test_fake').webhooks.generateTestHeaderString({ payload, secret });
  return api('post', '/api/payments/webhook')
    .set('Content-Type', 'application/json').set('Stripe-Signature', signature).send(payload);
}

const currentStatus = async () => (await Order.findById(order._id)).status;

test('webhook finishes an order when the customer never comes back', async () => {
  await start();
  expect((await webhook(succeeded)).status).toBe(200);
  expect(await currentStatus()).toBe('paid');
  expect((await Product.findById(mug.id)).stock).toBe(3);
});

test('reduces stock once when Stripe repeats a webhook', async () => {
  await start();
  await Promise.all([webhook(succeeded), webhook(succeeded), confirm()]);
  expect((await Product.findById(mug.id)).stock).toBe(3);
});

test('rejects a webhook that Stripe did not sign', async () => {
  await start();
  expect((await webhook(succeeded, { secret: 'whsec_wrong' })).status).toBe(400);
  expect(await currentStatus()).toBe('pending');
});

test('webhook does not mark an underpaid order as paid', async () => {
  await start();
  expect((await webhook({ ...succeeded, amount_received: 50 })).status).toBe(200);
  expect(await currentStatus()).toBe('pending');
});

test('webhook ignores other events and unknown payments', async () => {
  await start();
  expect((await webhook(succeeded, { type: 'payment_intent.created' })).status).toBe(200);
  expect((await webhook({ ...succeeded, id: 'pi_other' })).status).toBe(200);
  expect(await currentStatus()).toBe('pending');
});

test('webhook is off until its secret is set', async () => {
  const request = webhook(succeeded);
  delete process.env.STRIPE_WEBHOOK_SECRET;
  expect((await request).status).toBe(503);
});
