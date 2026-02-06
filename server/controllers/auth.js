const jwt  = require('jsonwebtoken');
const User = require('../models/User');

const genToken = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json({ token: genToken(user._id) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ msg: 'Invalid credentials' });
  res.json({ token: genToken(user._id) });
};

exports.logout = (_req, res) => res.json({ msg: 'Client should delete token' });
