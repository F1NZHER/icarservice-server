const { User } = require('../models');
const logger = require('../utils/logger');

const userController = {
    async getAllUsers(req, res) {
    try {
      console.log('🔍 Запрос на получение всех пользователей');
      
      const users = await User.findAll({
        attributes: ['uid', 'name', 'email', 'phoneNumber', 'role', 'isActive', 'isEmailVerified', 'createdAt', 'lastLoginAt']
      });
      
      console.log(`✅ Найдено пользователей: ${users.length}`);
      
      res.json({
        success: true,
        data: users,
        message: 'Пользователи получены успешно'
      });
    } catch (error) {
      console.error('❌ Ошибка получения пользователей:', error);
      logger.error('Ошибка получения пользователей:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера при получении пользователей'
      });
    }
  },

  async getUserById(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь не найден'
        });
      }
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      logger.error('Ошибка получения пользователя:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера'
      });
    }
  },

  async createUser(req, res) {
    try {
      const user = await User.create(req.body);
      res.status(201).json({
        success: true,
        data: user,
        message: 'Пользователь создан'
      });
    } catch (error) {
      logger.error('Ошибка создания пользователя:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера'
      });
    }
  },

  async updateUser(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь не найден'
        });
      }
      await user.update(req.body);
      res.json({
        success: true,
        data: user,
        message: 'Пользователь обновлен'
      });
    } catch (error) {
      logger.error('Ошибка обновления пользователя:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера'
      });
    }
  },

  async deleteUser(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь не найден'
        });
      }
      await user.destroy();
      res.json({
        success: true,
        message: 'Пользователь удален'
      });
    } catch (error) {
      logger.error('Ошибка удаления пользователя:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера'
      });
    }
  },

  async toggleUserBlock(req, res) {
    try {
      const user = await User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Пользователь не найден'
        });
      }
      user.isActive = !user.isActive;
      await user.save();
      res.json({
        success: true,
        message: `Пользователь ${user.isActive ? 'разблокирован' : 'заблокирован'}`
      });
    } catch (error) {
      logger.error('Ошибка изменения статуса пользователя:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка сервера'
      });
    }
  }
};

module.exports = userController;