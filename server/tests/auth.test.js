const { test } = require('node:test');
const { expect } = require('expect');
const { createSecretKey } = require('crypto');
const { SignJWT } = require('jose');
const User = require('../models/User');
const { useDatabase, logIn, api, PASSWORD } = require('./helpers');

useDatabase();
const buyer = { name: 'Ana', email: 'ana@example.com', password: PASSWORD };

test('registers a user and stores a hashed password', async () => {
  const res = await api('post', '/api/auth/register').send(buyer);
  expect(res.status).toBe(201);
  expect(res.body.token).toEqual(expect.any(String));
  expect((await User.findOne({ email: buyer.email })).password).not.toBe(PASSWORD);
});

test('ignores a role sent with the registration', async () => {
  await api('post', '/api/auth/register').send({ ...buyer, role: 'admin' });
  expect((await User.findOne({ email: buyer.email })).role).toBe('user');
});

test('rejects a duplicate email in any letter case', async () => {
  await api('post', '/api/auth/register').send(buyer);
  const res = await api('post', '/api/auth/register').send({ ...buyer, email: 'ANA@example.com' });
  expect(res.status).toBe(409);
});

for (const [label, change] of [
  ['a short password', { password: 'short' }],
  ['a missing name', { name: '' }],
  ['a bad email', { email: 'nope' }],
  ['a password over 72 bytes', { password: 'x'.repeat(73) }]
]) test(`rejects ${label}`, async () => {
  const res = await api('post', '/api/auth/register').send({ ...buyer, ...change });
  expect(res.status).toBe(400);
});

test('rejects a wrong password', async () => {
  await logIn({ email: buyer.email });
  const res = await api('post', '/api/auth/login').send({ email: buyer.email, password: 'wrong-password' });
  expect(res.status).toBe(401);
});

test('rejects a database query sent in place of an email', async () => {
  await logIn();
  const res = await api('post', '/api/auth/login').send({ email: { $gt: '' }, password: PASSWORD });
  expect(res.status).toBe(400);
});

test('rejects forged, damaged and expired tokens', async () => {
  const user = await User.create(buyer);
  const sign = (secret, expires) => new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' }).setSubject(user.id)
    .setExpirationTime(expires).sign(createSecretKey(secret, 'utf8'));
  const tokens = ['nonsense', await sign('wrong-secret', '1h'), await sign(process.env.JWT_SECRET, 1)];
  for (const token of tokens)
    expect((await api('get', '/api/orders', `Bearer ${token}`)).status).toBe(401);
});

test('rejects a token whose account was deleted', async () => {
  const token = await logIn();
  await User.deleteMany({});
  expect((await api('get', '/api/orders', token)).status).toBe(401);
});
