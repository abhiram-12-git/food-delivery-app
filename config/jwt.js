require('dotenv').config();

const JWT_CONFIG = {
  secret: process.env.JWT_SECRET || 'jwt_secret',
  expiresIn: '24h'
};

// Add a function to get a hash of the secret for debugging
const getSecretHash = () => {
  try {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(String(JWT_CONFIG.secret)).digest('hex').slice(0, 8);
  } catch (e) {
    return 'hash-error';
  }
};

module.exports = { JWT_CONFIG, getSecretHash };