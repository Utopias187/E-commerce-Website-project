/* Starts the API: check settings, connect to MongoDB, then listen. */
require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');

const DEFAULT_PORT = 5001;

const missing = ['MONGO_URI', 'JWT_SECRET'].filter(name => !process.env[name]);
if (missing.length) {
  console.error(`Missing in server/.env: ${missing.join(', ')}`);
  process.exit(1);
}

connectDB().then(() => {
  const port = process.env.PORT || DEFAULT_PORT;
  app.listen(port, () => console.log(`Server on http://localhost:${port}`));
});
