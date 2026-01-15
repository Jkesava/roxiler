const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

/**
 * Generate JWT token
 */
exports.generateToken = (payload, secret, expiresIn = '24h') => {
  return jwt.sign(payload, secret, { expiresIn });
};

/**
 * Verify JWT token
 */
exports.ver

