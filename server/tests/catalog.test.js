const { test } = require('node:test');
const { expect } = require('expect');
const { useDatabase, logIn, addProduct, api } = require('./helpers');
const { spec } = require('../swagger');

useDatabase();

test('lists, searches and pages products', async () => {
  await addProduct({ name: 'Coffee Mug' });
  await addProduct({ name: 'Wireless Mouse' });
  expect((await api('get', '/api/products')).body).toHaveLength(2);
  expect((await api('get', '/api/products?q=mouse')).body.map(p => p.name)).toEqual(['Wireless Mouse']);
  expect((await api('get', '/api/products?limit=1&page=2')).body.map(p => p.name)).toEqual(['Wireless Mouse']);
  expect((await api('get', '/api/products?q[$ne]=x&limit=-5')).status).toBe(200);
});

test('answers 404 for a missing product and 400 for a bad id', async () => {
  expect((await api('get', '/api/products/64b000000000000000000000')).status).toBe(404);
  expect((await api('get', '/api/products/nope')).status).toBe(400);
});

test('only an admin can add, change and delete products', async () => {
  const item = { name: 'Lamp', price: 20 };
  expect((await api('post', '/api/products', await logIn()).send(item)).status).toBe(403);

  const admin = await logIn({ email: 'admin@example.com', role: 'admin' });
  const { status, body } = await api('post', '/api/products', admin).send(item);
  expect(status).toBe(201);
  const url = `/api/products/${body._id}`;
  expect((await api('put', url, admin).send({ price: -1 })).status).toBe(400);
  expect((await api('put', url, admin).send({ price: 25 })).body.price).toBe(25);
  expect((await api('delete', url, admin)).status).toBe(200);
  expect((await api('delete', url, admin)).status).toBe(404);
});

test('takes one review per customer for each product', async () => {
  const token = await logIn();
  const mug = await addProduct();
  const review = { product: mug.id, rating: 5, comment: 'Good mug' };
  expect((await api('post', '/api/reviews', token).send(review)).status).toBe(201);
  expect((await api('post', '/api/reviews', token).send(review)).status).toBe(409);
  expect((await api('post', '/api/reviews', token).send({ ...review, product: 'x' })).status).toBe(404);
  expect((await api('get', `/api/reviews/${mug.id}`)).body).toHaveLength(1);
});

test('the API docs list exactly the routes that exist', () => {
  const routers = {
    auth: 'auth', products: 'product', orders: 'order', reviews: 'review', payments: 'payment'
  };
  const real = Object.entries(routers).flatMap(([url, file]) =>
    require(`../routes/${file}`).stack.flatMap(({ route }) =>
      Object.keys(route.methods).map(method =>
        `${method} /api/${url}${route.path}`.replace(/:(\w+)/g, '{$1}').replace(/\/$/, ''))));
  const documented = Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.keys(methods).map(method => `${method} ${path}`));
  expect(documented.sort()).toEqual(real.sort());
});
