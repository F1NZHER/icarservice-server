const logger = require('../utils/logger');

/**
 * Middleware для проверки прав администратора
 */
const adminMiddleware = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Требуется авторизация'
      });
    }

    if (req.user.role !== 'ADMIN') {
      logger.warn(`Попытка доступа к админ-функции пользователем ${req.user.uid} (${req.user.role})`);
      return res.status(403).json({
        success: false,
        message: 'Доступ запрещен. Требуются права администратора'
      });
    }

    next();
  } catch (error) {
    logger.error('Ошибка в adminMiddleware', error);
    return res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера'
    });
  }
};

module.exports = adminMiddleware;