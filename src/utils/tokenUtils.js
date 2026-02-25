const jwt = require('jsonwebtoken');

const tokenUtils = {
  /**
   * Генерирует JWT токен
   */
  generateToken(payload) {
    return jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '30d' }
    );
  },

  /**
   * Проверяет и декодирует токен
   */
  verifyToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return decoded;
    } catch (error) {
      console.error('Token verification error:', error.message);
      return null;
    }
  },

  /**
   * Декодирует токен без проверки подписи
   */
  decodeToken(token) {
    return jwt.decode(token);
  }
};

module.exports = tokenUtils;