const tokenUtils = require('../utils/tokenUtils');
const { User } = require('../models');
const logger = require('../utils/logger');

/**
 * Middleware для проверки авторизации
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Получаем токен из заголовка
    const authHeader = req.headers.authorization;
    console.log('Auth header received:', authHeader ? authHeader.substring(0, 30) + '...' : 'missing');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('Invalid auth header format');
      return res.status(401).json({
        success: false,
        message: 'Токен не предоставлен'
      });
    }

    const token = authHeader.split(' ')[1];
    console.log('Token extracted, length:', token.length);
    
    const decoded = tokenUtils.verifyToken(token);
    console.log('Decoded token:', decoded);

    if (!decoded) {
      console.log('Token verification failed');
      return res.status(401).json({
        success: false,
        message: 'Недействительный токен'
      });
    }

    // ВАЖНО: в токене поле называется uid, а не userId
    let userId = decoded.uid || decoded.userId || decoded.id;
    console.log('Looking for user with ID:', userId);

    if (!userId) {
      console.log('No user ID in token');
      return res.status(401).json({
        success: false,
        message: 'Недействительный токен'
      });
    }

    const user = await User.findByPk(userId);
    console.log('User found:', user ? 'yes' : 'no');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Пользователь не найден'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Аккаунт заблокирован'
      });
    }

    // Добавляем пользователя в запрос
    req.user = user;
    req.userId = user.uid;
    req.userRole = user.role;

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    logger.error('Ошибка в authMiddleware', error);
    return res.status(500).json({
      success: false,
      message: 'Внутренняя ошибка сервера'
    });
  }
};

module.exports = authMiddleware;