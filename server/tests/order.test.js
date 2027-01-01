const { test } = require('node:test');
const { expect } = require('expect');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { useDatabase, logIn, addProduct, api, placeOrder, shipping } = require('./helpers');

useDatabase();

test('works out prices, shipping and total on the server', async () => {
  const token = await logIn();
  const mug = await addProduct();
  const res = await api('post', '/api/orders', token)
    .send({ items: [{ product: mug.id, qty: 2, price: 0.01 }], total: 0.01, status: 'paid', shipping });
  expect(res.status).toBe(201);
  expect(res.body).toMatchObject({ subtotal: 25, shippingCost: 5.99, total: 30.99, status: 'pending' });
});

test('adds up prices without rounding drift', async () => {
  const token = await logIn();
  const item = await addProduct({ price: 19.99, stock: 10 });
  expect((await placeOrder(token, item, 3)).body.total).toBe(65.96);
});

for (const qty of [0, -1, 1.5, '2', 100]) test(`rejects a quantity of ${JSON.stringify(qty)}`, async () => {
  const token = await logIn();
  expect((await placeOrder(token, await addProduct({ stock: 500 }), qty)).status).toBe(400);
});

test('counts a repeated product once when checking stock', async () => {
  const token = await logIn();
  const mug = await addProduct({ stock: 5 });
  const line = { product: mug.id, qty: 3 };
  const res = await api('post', '/api/orders', token).send({ items: [line, line], shipping });
  expect(res.status).toBe(400);
  expect(res.body.message).toMatch(/out of stock/);
});

test('needs a login, items and a full address', async () => {
  const mug = await addProduct();
  expect((await placeOrder(undefined, mug)).status).toBe(401);
  const token = await logIn();
  expect((await api('post', '/api/orders', token).send({ items: [], shipping })).status).toBe(400);
  const noAddress = { items: [{ product: mug.id, qty: 1 }], shipping: { city: 'Houston' } };
  expect((await api('post', '/api/orders', token).send(noAddress)).status).toBe(400);
});

test('a customer can change the address but not the status or total', async () => {
  const token = await logIn();
  const { body: order } = await placeOrder(token, await addProduct());
  const res = await api('put', `/api/orders/${order._id}`, token)
    .send({ shipping: { ...shipping, city: 'Austin' }, status: 'paid', total: 0 });
  expect(res.body).toMatchObject({ status: 'pending', total: 30.99, shipping: { city: 'Austin' } });
});

test('a paid order can no longer be changed', async () => {
  const token = await logIn();
  const { body: order } = await placeOrder(token, await addProduct());
  await Order.updateOne({ _id: order._id }, { status: 'paid' });
  expect((await api('put', `/api/orders/${order._id}`, token).send({ shipping })).status).toBe(409);
});

test("a customer cannot see or change someone else's order", async () => {
  const { body: order } = await placeOrder(await logIn(), await addProduct());
  const stranger = await logIn({ email: 'stranger@example.com' });
  expect((await api('get', `/api/orders/${order._id}`, stranger)).status).toBe(404);
  expect((await api('put', `/api/orders/${order._id}`, stranger).send({ shipping })).status).toBe(404);
  expect((await api('get', '/api/orders', stranger)).body).toEqual([]);
});

test('only an admin can list all orders and change a status', async () => {
  const customer = await logIn();
  const { body: order } = await placeOrder(customer, await addProduct());
  const statusUrl = `/api/orders/${order._id}/status`;
  expect((await api('get', '/api/orders/admin/all', customer)).status).toBe(403);
  expect((await api('put', statusUrl, customer).send({ status: 'paid' })).status).toBe(403);

  const admin = await logIn({ email: 'admin@example.com', role: 'admin' });
  expect((await api('get', '/api/orders/admin/all', admin)).body[0].user.email).toBe('buyer@example.com');
  expect((await api('put', statusUrl, admin).send({ status: 'shipped' })).body.status).toBe('shipped');
  expect((await api('put', statusUrl, admin).send({ status: 'free' })).status).toBe(400);
});

for (const status of ['paid', 'shipped', 'delivered'])
  test(`takes items out of stock once when an admin marks an unpaid order ${status}`, async () => {
    const mug = await addProduct();
    const order = (await placeOrder(await logIn(), mug)).body;
    const admin = await logIn({ email: 'admin@example.com', role: 'admin' });
    const setStatus = value => api('put', `/api/orders/${order._id}/status`, admin).send({ status: value });

    expect((await setStatus(status)).body).toMatchObject({ status, user: { email: 'buyer@example.com' } });
    await setStatus('delivered');
    expect((await Product.findById(mug.id)).stock).toBe(3);
  });

test('an order cannot go back to pending or be reopened after it is cancelled', async () => {
  const order = (await placeOrder(await logIn(), await addProduct())).body;
  const admin = await logIn({ email: 'admin@example.com', role: 'admin' });
  const setStatus = value => api('put', `/api/orders/${order._id}/status`, admin).send({ status: value });

  await setStatus('paid');
  expect((await setStatus('pending')).status).toBe(409);
  expect((await setStatus('cancelled')).body.status).toBe('cancelled');
  expect((await setStatus('shipped')).status).toBe(409);
});
