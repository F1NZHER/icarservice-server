require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const sequelize = require('./config/database');
const routes = require('./routes');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

// Настройка CORS
const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  credentials: true,
  maxAge: 86400
};

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('combined'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Слишком много запросов, попробуйте позже'
  }
});
app.use('/api', limiter);

// Логирование всех запросов
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url} - IP: ${req.ip}`);
  next();
});

// Маршруты API
app.use('/api/v1', routes);

// Обработка 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Маршрут не найден'
  });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  logger.error('Необработанная ошибка:', err);
  res.status(500).json({
    success: false,
    message: 'Внутренняя ошибка сервера',
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
});

// Запуск сервера
async function startServer() {
  try {
    // Подключение к базе данных
    await sequelize.authenticate();
    logger.info('Подключение к базе данных успешно');

    // Синхронизация моделей с БД
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    logger.info('Модели синхронизированы');

    // Создание администратора по умолчанию если его нет
    const { User } = require('./models');
    const adminExists = await User.findOne({ where: { role: 'ADMIN' } });
    
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: 'egor.goncharka@mail.ru', // Добавлено обязательное поле email
        phoneNumber: '79526134399',
        password: 'admin123', // будет захэширован
        role: 'ADMIN',
        isActive: true,
        isEmailVerified: true, // Добавлено
        createdAt: Date.now()
      });
      logger.info('Создан администратор по умолчанию');
    } else {
      logger.info('Администратор уже существует');
    }

    // Запуск сервера
    app.listen(PORT, () => {
      logger.info(`Сервер запущен на порту ${PORT}`);
      logger.info(`API доступно по адресу http://localhost:${PORT}/api/v1`);
    });

  } catch (error) {
    logger.error('Ошибка запуска сервера:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('Получен сигнал SIGTERM, завершаем работу...');
  sequelize.close().then(() => {
    logger.info('Подключение к БД закрыто');
    process.exit(0);
  });
});

// Запускаем сервер
startServer();