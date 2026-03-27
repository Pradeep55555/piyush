const axios = require('axios');
const logger = require('../utils/logger');

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:3001';

/**
 * Validates JWT by calling the User Service /auth/validate endpoint.
 * Attaches the resolved user to req.user on success.
 */
const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authorization header missing or malformed' });
  }

  try {
    const response = await axios.get(`${USER_SERVICE_URL}/auth/validate`, {
      headers: { Authorization: authHeader },
      timeout: 5000,
    });

    req.user = response.data.data.user;
    next();
  } catch (err) {
    if (err.response) {
      const { status, data } = err.response;
      logger.warn('User service rejected token', { status, message: data?.message });
      return res.status(status).json({ success: false, message: data?.message || 'Unauthorized' });
    }
    logger.error('Could not reach user-service', { error: err.message });
    return res.status(503).json({ success: false, message: 'Authentication service unavailable' });
  }
};

module.exports = { authenticate };
