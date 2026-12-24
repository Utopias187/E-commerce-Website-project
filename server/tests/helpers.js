process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret';

const { before, after, afterEach } = require('node:test');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const request = require('supertest');
const app     = require('../app');
const User    = require('../models/User');
const Product = require('../models/Product');

const PASSWORD = 'test-password-1';
const shipping = { name: 'Test Buyer', address: '1 Test St', city: 'Houston', state: 'TX', zip: '77002' };

/* Give each test file its own empty database. */
function useDatabase() {
  let mongo;
  before(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri('store'));
    await Promise.all(Object.values(mongoose.models).map(m => m.init()));
  });
  afterEach(() => Promise.all(Object.values(mongoose.models).map(m => m.deleteMany({}))));
  after(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });
}

async function logIn({ email = 'buyer@example.com', role = 'user' } = {}) {
  await User.create({ name: 'Test', email, password: PASSWORD, role });
  const res = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  return `Bearer ${res.body.token}`;
}

const addProduct = (fields = {}) => Product.create({ name: 'Mug', price: 12.5, stock: 5, ...fields });

const api = (method, url, token) => {
  const req = request(app)[method](url);
  return token ? req.set('Authorization', token) : req;
};

const placeOrder = (token, product, qty = 2) =>
  api('post', '/api/orders', token).send({ items: [{ product: product.id, qty }], shipping });

module.exports = { useDatabase, logIn, addProduct, api, placeOrder, shipping, PASSWORD };
