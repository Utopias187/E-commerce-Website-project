const User = require('../models/User');
const httpError    = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { readUserId } = require('../utils/token');

async function userIdFrom(header = '') {
  if (!header.startsWith('Bearer ')) throw httpError(401, 'Please log in');
  try {
    return await readUserId(header.slice('Bearer '.length));
  } catch {
    throw httpError(401, 'Please log in again');
  }
}

exports.protect = asyncHandler(async (req, _res, next) => {
  const id = await userIdFrom(req.headers.authorization);
  req.user = await User.findById(id).select('-password');
  if (!req.user) throw httpError(401, 'Please log in again'); // account was deleted
  next();
});

/* Always use after protect, which loads req.user. */
exports.admin = (req, _res, next) =>
  next(req.user?.role === 'admin' ? undefined : httpError(403, 'Admin only'));
