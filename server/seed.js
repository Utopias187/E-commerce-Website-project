/*
  server/seed.js
  ─────────────────────────────────────────────────────────────
  Loads demo data:
    • 1 admin user  (admin@site.com / admin123)
    • 3 products    (each with initial stock)
  You can safely re‑run; it won’t create duplicates.
  Run with:  npm run seed
  ─────────────────────────────────────────────────────────────
*/

require('dotenv').config();
const mongoose  = require('mongoose');
const connectDB = require('./config/db');
const User      = require('./models/User');
const Product   = require('./models/Product');

(async () => {
  await connectDB();

  /* 1️⃣  Admin user ------------------------------------------------ */
  const admin = await User.findOne({ email: 'admin@site.com' }) ||
    await User.create({
      name:     'Admin',
      email:    'admin@site.com',
      password: 'admin123',       // bcrypt hook will hash
      role:     'admin'
    });

  /* 2️⃣  Demo products -------------------------------------------- */
  const demoProducts = [
    {
      name:        'Demo T‑Shirt',
      price:       19.99,
      category:    'Apparel',
      stock:       50,
      description: '100 % cotton Tee',
      images:      ['/img/tshirt.jpg']
    },
    {
      name:        'Coffee Mug',
      price:       12.50,
      category:    'Kitchen',
      stock:       30,
      description: 'Ceramic 350 ml mug',
      images:      ['/img/mug.jpg']
    },
    {
      name:        'Wireless Mouse',
      price:       29.99,
      category:    'Electronics',
      stock:       40,
      description: '2.4 GHz ergonomic mouse',
      images:      ['/img/mouse.jpg']
    }
  ];

  for (const p of demoProducts) {
    await Product.findOneAndUpdate(
      { name: p.name },
      p,
      { upsert: true, new: true }
    );
  }

  console.log('✅ Seed complete:', {
    admin: admin.email,
    products: demoProducts.length
  });

  mongoose.connection.close();
})();
