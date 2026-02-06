const request = require('supertest');
const app     = require('../index');
const mongoose = require('mongoose');
const Product  = require('../models/Product');
const User     = require('../models/User');
const jwt      = require('jsonwebtoken');

describe('Inventory', () => {
  let token, prodId;

  beforeAll(async () => {
    // create user & token
    const u = await User.findOne({ email:'admin@site.com' });
    token = 'Bearer ' + jwt.sign({ id:u._id, role:u.role }, process.env.JWT_SECRET);
    // create product with stock 1
    const p = await Product.create({ name:'Test', price:1, stock:1 });
    prodId = p._id;
  });

  afterAll(()=>mongoose.connection.close());

  it('blocks order when stock insufficient', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization',token)
      .send({ items:[{ product:prodId, qty:2 }], shipping:{} });
    expect(res.statusCode).toBe(400);
  });
});
