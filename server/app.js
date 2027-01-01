/* The Express app. It does not connect or listen, so tests can load it safely. */
const express   = require('express');
const cors      = require('cors');
const morgan    = require('morgan');
const helmet    = require('helmet');
const rateLimit = require('express-rate-limit');
const errorHandler = require('./middleware/error');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
// Stripe signs the exact bytes it sends, so its webhook needs the body unparsed.
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '50kb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

/* At most 100 login or registration requests per IP every 15 minutes. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts, try again later' }
});

app.get('/', (_req, res) => res.send('API is running'));

app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/products', require('./routes/product'));
app.use('/api/orders',   require('./routes/order'));
app.use('/api/reviews',  require('./routes/review'));
app.use('/api/payments', require('./routes/payment'));

require('./swagger')(app); // docs at /api-docs

app.use((_req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

module.exports = app;
