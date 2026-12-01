const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT token for a user
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'fallback_secret_interview_agent_2026',
    { expiresIn: '7d' }
  );
};

module.exports = { generateToken };
