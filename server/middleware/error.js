const DUPLICATE_KEY = 11000;

function toResponse(err) {
  if (err.name === 'ValidationError') return [400, err.message];
  if (err.name === 'CastError')       return [400, 'Invalid id or value'];
  if (err.code === DUPLICATE_KEY)     return [409, 'That already exists'];
  if (err.status >= 400 && (err.status < 500 || err.status === 503)) return [err.status, err.message];
  return [500, 'Server error']; // details stay in the server log
}

// Express recognizes error handlers by their four parameters.
module.exports = (err, _req, res, _next) => {
  const [status, message] = toResponse(err);
  if (status === 500) console.error(err);
  res.status(status).json({ message });
};
