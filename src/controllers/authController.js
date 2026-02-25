const { User, VerificationCode } = require('../models');
const jwt = require('jsonwebtoken');
const emailService = require('../services/emailService');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

class AuthController {
  
  /**
   * Регистрация нового пользователя
   */
  async register(req, res) {
    try {
      const { name, email, phone, password } = req.body;

      // Приводим номер телефона к формату с +
      let formattedPhone = phone;
      if (!phone.startsWith('+')) {
        formattedPhone = '+' + phone;
      }

      // Проверка существования пользователя
      const existingUser = await User.findOne({
        where: {
          [Op.or]: [
            { email },
            { phoneNumber: formattedPhone }
          ]
        }
      });

      if (existingUser) {
        if (existingUser.email === email) {
          return res.status(400).json({
            success: false,
            message: 'Пользователь с таким email уже существует'
          });
        }
        if (existingUser.phoneNumber === formattedPhone) {
          return res.status(400).json({
            success: false,
            message: 'Пользователь с таким номером телефона уже существует'
          });
        }
      }

      // Создание пользователя
      const user = await User.create({
        name,
        email,
        phoneNumber: formattedPhone,
        password,
        isActive: false,
        isEmailVerified: false
      });

      // Генерация 6-значного кода подтверждения
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Сохранение кода в БД
      await VerificationCode.create({
        email,
        code: verificationCode,
        type: 'EMAIL_VERIFICATION',
        expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 часа
      });

      // Отправка кода на email
      await emailService.sendVerificationCode(email, verificationCode, name);

      // Генерация JWT токена
      const token = jwt.sign(
        { uid: user.uid, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      logger.info(`Зарегистрирован новый пользователь: ${user.name} (ID: ${user.uid})`);

      res.status(201).json({
        success: true,
        message: 'Регистрация успешна. На вашу почту отправлен код подтверждения.',
        data: {
          userId: user.uid,
          username: user.name,
          email: user.email,
          phone: user.phoneNumber,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          token
        }
      });

    } catch (error) {
      logger.error('Ошибка регистрации:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при регистрации пользователя'
      });
    }
  }

  /**
   * Подтверждение email по коду
   */
  async verifyEmail(req, res) {
    try {
      const { email, code } = req.body;

      // Поиск кода подтверждения
      const verificationRecord = await VerificationCode.findOne({
        where: {
          email,
          code,
          type: 'EMAIL_VERIFICATION',
          isUsed: false,
          expiresAt: { [Op.gt]: Date.now() }
        }
      });

      if (!verificationRecord) {
        return res.status(400).json({
          success: false,
          message: 'Неверный или просроченный код подтверждения'
        });
      }

      // Обновление статуса пользователя
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь не найден'
        });
      }

      user.isEmailVerified = true;
      user.isActive = true;
      await user.save();

      // Пометка кода как использованного
      verificationRecord.isUsed = true;
      await verificationRecord.save();

      // Отправка уведомления об успешной верификации
      await emailService.sendVerificationSuccess(email, user.name);

      logger.info(`Email подтвержден: ${email}`);

      res.json({
        success: true,
        message: 'Email успешно подтвержден',
        data: {
          isEmailVerified: true
        }
      });

    } catch (error) {
      logger.error('Ошибка подтверждения email:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при подтверждении email'
      });
    }
  }

  /**
   * Повторная отправка кода подтверждения
   */
  async resendVerificationCode(req, res) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь не найден'
        });
      }

      if (user.isEmailVerified) {
        return res.status(400).json({
          success: false,
          message: 'Email уже подтвержден'
        });
      }

      // Деактивация старых кодов
      await VerificationCode.update(
        { isUsed: true },
        { 
          where: { 
            email, 
            type: 'EMAIL_VERIFICATION',
            isUsed: false 
          } 
        }
      );

      // Генерация нового кода
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      await VerificationCode.create({
        email,
        code: verificationCode,
        type: 'EMAIL_VERIFICATION',
        expiresAt: Date.now() + 24 * 60 * 60 * 1000
      });

      // Отправка кода
      await emailService.sendVerificationCode(email, verificationCode, user.name);

      logger.info(`Код подтверждения отправлен повторно на ${email}`);

      res.json({
        success: true,
        message: 'Код подтверждения отправлен повторно'
      });

    } catch (error) {
      logger.error('Ошибка повторной отправки кода:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при отправке кода подтверждения'
      });
    }
  }

  /**
   * Вход в систему
   */
  async login(req, res) {
    try {
      const { phone, password } = req.body;

      console.log('\n=== ПОПЫТКА ВХОДА ===');
      console.log('📞 Телефон из запроса:', phone);
      console.log('🔑 Пароль из запроса:', password);

      // Приводим номер к формату с + (как в БД)
      let searchPhone = phone;
      if (!phone.startsWith('+')) {
        searchPhone = '+' + phone;
      }
      console.log('📞 Ищем в БД по номеру:', searchPhone);

      // Ищем пользователя
      const user = await User.findOne({ 
        where: { phoneNumber: searchPhone } 
      });

      if (!user) {
        console.log('❌ Пользователь НЕ НАЙДЕН');
        
        // Для отладки покажем первый найденный номер из БД
        const firstUser = await User.findOne();
        if (firstUser) {
          console.log('Пример номера в БД:', firstUser.phoneNumber);
        }
        
        return res.status(401).json({
          success: false,
          message: 'Неверный номер телефона или пароль'
        });
      }

      console.log('✅ Пользователь НАЙДЕН:');
      console.log('   ID:', user.uid);
      console.log('   Имя:', user.name);
      console.log('   Email:', user.email);
      console.log('   Телефон в БД:', user.phoneNumber);
      console.log('   Роль:', user.role);
      console.log('   Активен:', user.isActive);
      console.log('   Email подтвержден:', user.isEmailVerified);

      // Проверка активности
      if (!user.isActive) {
        console.log('❌ Пользователь заблокирован');
        return res.status(403).json({
          success: false,
          message: 'Аккаунт заблокирован. Обратитесь к администратору'
        });
      }

      // Проверка подтверждения email
      if (!user.isEmailVerified) {
        console.log('❌ Email не подтвержден');
        return res.status(403).json({
          success: false,
          message: 'Пожалуйста, подтвердите ваш email перед входом',
          data: {
            needVerification: true,
            email: user.email
          }
        });
      }

      // Проверка пароля
      console.log('🔐 Проверка пароля...');
      const isValidPassword = await user.validatePassword(password);
      console.log('   Результат:', isValidPassword ? '✅ верный' : '❌ неверный');

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Неверный номер телефона или пароль'
        });
      }

      // Обновление времени последнего входа
      user.lastLoginAt = Date.now();
      await user.save();

      // Генерация JWT токена
      const token = jwt.sign(
        { uid: user.uid, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
      );

      console.log('✅ Вход выполнен успешно');
      console.log('=== КОНЕЦ ===\n');

      logger.info(`Вход пользователя: ${user.name} (ID: ${user.uid})`);

      res.json({
        success: true,
        message: 'Вход выполнен успешно',
        data: {
          userId: user.uid,
          username: user.name,
          email: user.email,
          phone: user.phoneNumber,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          token
        }
      });

    } catch (error) {
      console.error('❌ Ошибка входа:', error);
      logger.error('Ошибка входа:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера при входе'
      });
    }
  }

  /**
   * Получение информации о текущем пользователе
   */
  async me(req, res) {
    try {
      const user = req.user;

      res.json({
        success: true,
        data: {
          userId: user.uid,
          username: user.name,
          email: user.email,
          phone: user.phoneNumber,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          createdAt: user.createdAt,
          lastLoginAt: user.lastLoginAt
        }
      });

    } catch (error) {
      logger.error('Ошибка получения профиля:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера'
      });
    }
  }

  /**
   * Выход из системы
   */
  async logout(req, res) {
    try {
      logger.info(`Выход пользователя: ${req.user.name} (ID: ${req.user.uid})`);
      
      res.json({
        success: true,
        message: 'Выход выполнен успешно'
      });

    } catch (error) {
      logger.error('Ошибка выхода:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера'
      });
    }
  }

  /**
   * Запрос на сброс пароля
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь с таким email не найден'
        });
      }

      // Генерация кода для сброса пароля
      const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Сохранение кода в БД
      await VerificationCode.create({
        email,
        code: resetCode,
        type: 'PASSWORD_RESET',
        expiresAt: Date.now() + 1 * 60 * 60 * 1000 // 1 час
      });

      // Отправка кода на email
      await emailService.sendPasswordResetCode(email, resetCode, user.name);

      logger.info(`Запрос сброса пароля для ${email}`);

      res.json({
        success: true,
        message: 'Код для сброса пароля отправлен на ваш email'
      });

    } catch (error) {
      logger.error('Ошибка запроса сброса пароля:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при обработке запроса'
      });
    }
  }

  /**
   * Сброс пароля
   */
  async resetPassword(req, res) {
    try {
      const { email, code, newPassword } = req.body;

      // Поиск кода подтверждения
      const verificationRecord = await VerificationCode.findOne({
        where: {
          email,
          code,
          type: 'PASSWORD_RESET',
          isUsed: false,
          expiresAt: { [Op.gt]: Date.now() }
        }
      });

      if (!verificationRecord) {
        return res.status(400).json({
          success: false,
          message: 'Неверный или просроченный код'
        });
      }

      // Обновление пароля пользователя
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь не найден'
        });
      }

      user.password = newPassword;
      await user.save();

      // Пометка кода как использованного
      verificationRecord.isUsed = true;
      await verificationRecord.save();

      logger.info(`Пароль сброшен для ${email}`);

      res.json({
        success: true,
        message: 'Пароль успешно изменен'
      });

    } catch (error) {
      logger.error('Ошибка сброса пароля:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка при сбросе пароля'
      });
    }
  }
}

module.exports = new AuthController();