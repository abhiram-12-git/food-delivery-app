const mongoose = require('mongoose');

const DEFAULT_LOCAL_URI = 'mongodb://127.0.0.1:27017/food';

/**
 * Connect to MongoDB with retry loop.
 * This function will not resolve until a successful connection is established
 * or until maxRetries is reached (defaults to 10). It returns a Promise so
 * callers can `await connectDB()` before starting the server.
 */
const connectDB = async (options = {}) => {
  const { maxRetries = 10, initialDelayMs = 1000 } = options;
  const envUri = process.env.MONGODB_URL;
  const uri = envUri && envUri.trim().length > 0 ? envUri : DEFAULT_LOCAL_URI;

  if (!envUri) {
    console.warn(`⚠️  MONGODB_URL not found in .env file. Falling back to local MongoDB → ${DEFAULT_LOCAL_URI}`);
  }

  let attempt = 0;
  while (true) {
    try {
      await mongoose.connect(uri);
      const { host, name } = mongoose.connection;
      console.log(`✅ MongoDB Connected → ${host}/${name}`);

      // Log disconnection and attempt reconnection in background
      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️  MongoDB disconnected. Attempting reconnection...');
        // Fire-and-forget reconnect attempts
        connectDB({ maxRetries, initialDelayMs });
      });

      return; // resolved successfully
    } catch (err) {
      attempt += 1;
      const delayMs = Math.min(30000, initialDelayMs * Math.pow(2, attempt - 1)); // exponential backoff
      console.error(`❌ MongoDB connection failed (attempt ${attempt}): ${err.message}. Retrying in ${delayMs / 1000}s...`);

      if (attempt >= maxRetries) {
        console.error(`❌ Reached max MongoDB connection attempts (${maxRetries}). Giving up.`);
        throw err; // let caller handle this
      }

      // sleep
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
};

module.exports = { connectDB };
