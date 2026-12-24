/*
  Loads demo data: three products, plus an admin user if ADMIN_EMAIL and
  ADMIN_PASSWORD are set. Safe to run again; it does not create duplicates.
  Run with: npm run seed
*/
require('dotenv').config();
const mongoose  = require('mongoose');
const connectDB = require('./config/db');
const User      = require('./models/User');
const Product   = require('./models/Product');

const demoProducts = [
  { name: 'Demo T-Shirt', price: 19.99, category: 'Apparel', stock: 50,
    description: '100% cotton tee', images: ['/img/tshirt.svg'] },
  { name: 'Coffee Mug', price: 12.50, category: 'Kitchen', stock: 30,
    description: 'Ceramic 350 ml mug', images: ['/img/mug.svg'] },
  { name: 'Wireless Mouse', price: 29.99, category: 'Electronics', stock: 40,
    description: '2.4 GHz ergonomic mouse', images: ['/img/mouse.svg'] }
];

async function seedAdmin() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) return console.log('No admin created: set ADMIN_EMAIL and ADMIN_PASSWORD');
  if (await User.exists({ email: email.toLowerCase() })) return console.log('Admin already exists');
  await User.create({ name: 'Admin', email, password, role: 'admin' });
  console.log('Admin created');
}

async function seed() {
  await seedAdmin();
  for (const product of demoProducts)
    await Product.findOneAndUpdate({ name: product.name }, product, { upsert: true });
  console.log(`Products ready: ${demoProducts.length}`);
}

connectDB()
  .then(seed)
  .catch(err => { console.error(err); process.exitCode = 1; })
  .finally(() => mongoose.connection.close());
