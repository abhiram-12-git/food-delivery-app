const jwt = require("jsonwebtoken");
const { JWT_CONFIG, getSecretHash } = require("../config/jwt");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = JWT_CONFIG.secret;

    // Debug info (safe): log whether env secret is used, a masked token prefix and short secret hash
    try {
      const masked = token ? token.slice(0, 8) + '...' + token.slice(-8) : 'no-token';
      const crypto = require('crypto');
      const secretHash = crypto.createHash('sha256').update(String(secret)).digest('hex').slice(0, 8);
      console.log(`Verifying token (masked): ${masked}; using env secret: ${!!process.env.JWT_SECRET}; secretHash: ${secretHash}`);
    } catch (e) {
      console.log('Verifying token, unable to mask token for logging');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (verifyErr) {
      // When verification fails, attempt to decode header and payload (without verifying) for debugging
      try {
        const parts = token.split('.');
        const header = JSON.parse(Buffer.from(parts[0] || '', 'base64').toString() || '{}');
        const payload = JSON.parse(Buffer.from(parts[1] || '', 'base64').toString() || '{}');
        console.error('Token verification failed. token header:', header);
        console.error('Token verification failed. token payload:', payload);
      } catch (decodeErr) {
        console.error('Failed to decode token parts for debugging');
      }
      throw verifyErr; // rethrow to be handled below
    }
    // Store the complete decoded token info
    req.user = {
      id: decoded.id,
      role: decoded.role || 'user', // default to user if not specified
      email: decoded.email,
      firm: decoded.firm // include firm info if present
    };
    
    // Debug log (safe)
    console.log('Token verified successfully. User:', {
      id: req.user.id,
      role: req.user.role,
      hasEmail: !!req.user.email,
      hasFirm: !!req.user.firm
    });
    next();
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(403).json({ error: "Invalid or expired token" });
  }
};

module.exports = verifyToken;
