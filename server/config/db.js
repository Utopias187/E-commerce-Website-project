const mongoose = require('mongoose');

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB ✔ connected');
  } catch (err) {
    console.error('MongoDB ✘', err.message);
    process.exit(1);           // stop the app if DB fails
  }
}

module.exports = connectDB;
