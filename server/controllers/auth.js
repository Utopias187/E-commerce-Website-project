const User = require('../models/User');
const httpError    = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');

const MIN_PASSWORD = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything longer
const EMAIL = /^\S+@\S+\.\S+$/;

const isText = value => typeof value === 'string' && value.trim() !== '';

exports.register = asyncHandler(async (req, res) => {
  // Pick each field by name, so a request cannot set its own role.
  const { name, email, password } = req.body;
  if (!isText(name) || !isText(email) || !EMAIL.test(email.trim()))
    throw httpError(400, 'A name and a valid email are required');
  if (typeof password !== 'string' || password.length < MIN_PASSWORD)
    throw httpError(400, `Password must be at least ${MIN_PASSWORD} characters`);
  if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES)
    throw httpError(400, 'Password is too long');

  if (await User.exists({ email: email.trim().toLowerCase() }))
    throw httpError(409, 'That email is already registered');

  const user = await User.create({ name, email, password });
  res.status(201).json({ token: await signToken(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  // Text only: an object such as {"$gt": ""} would otherwise act as a database query.
  if (!isText(email) || !isText(password))
    throw httpError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await user.matchPassword(password)))
    throw httpError(401, 'Invalid credentials');
  res.json({ token: await signToken(user) });
});

exports.logout = (_req, res) => res.json({ message: 'Client should delete token' });
