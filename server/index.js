/* server/index.js
   ──────────────────────────────────────────────────────────
   Express entry point
   • Helmet security headers
   • Rate‑limit on /api/auth/*
   • All feature routers
   • Swagger docs at /api-docs
   • Single app.listen, test‑friendly export
   ────────────────────────────────────────────────────────── */

   require('dotenv').config();
   const express      = require('express');
   const cors         = require('cors');
   const morgan       = require('morgan');
   const helmet       = require('helmet');
   const rateLimit    = require('express-rate-limit');
   const connectDB    = require('./config/db');
   const errorHandler = require('./middleware/error');
   
   /* ── MongoDB ───────────────────────────────────────────── */
   connectDB();
   
   /* ── App + global middleware ──────────────────────────── */
   const app = express();
   
   app.use(helmet());               // adds 12 security headers
   app.use(express.json());
   app.use(cors());
   app.use(morgan('dev'));
   
   /* Rate‑limit: max 100 auth requests / 15 min per IP */
   const authLimiter = rateLimit({
     windowMs: 15 * 60 * 1000,
     max: 100,
     standardHeaders: true,
     legacyHeaders: false
   });
   
   /* ── Health check ─────────────────────────────────────── */
   app.get('/', (_req, res) => res.send('API is running 🎉'));
   
   /* ── Feature routers (limiter first for /api/auth) ────── */
   app.use('/api/auth', authLimiter, require('./routes/auth'));
   app.use('/api/products', require('./routes/product'));
   app.use('/api/orders',   require('./routes/order'));
   app.use('/api/reviews',  require('./routes/review'));
   app.use('/api/payments', require('./routes/payment'));
   
   /* ── Swagger docs (/api-docs) ─────────────────────────── */
   require('./swagger')(app);
   
   /* ── 404 + centralized error handler ──────────────────── */
   app.use((_req, res) => res.status(404).json({ msg: 'Not Found' }));
   app.use(errorHandler);
   
   /* ── Export for Jest / Supertest ──────────────────────── */
   module.exports = app;
   
   /* ── Start HTTP server when run directly ─────────────── */
   if (require.main === module) {
     const PORT = process.env.PORT || 5001;   // 5001 in dev, 10000 on Render
     app.listen(PORT, () =>
       console.log(`Server on http://localhost:${PORT}`)
     );
   }
   