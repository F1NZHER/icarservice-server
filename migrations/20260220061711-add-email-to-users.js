'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Шаг 1: Добавляем колонку без NOT NULL
    await queryInterface.addColumn('users', 'email', {
      type: Sequelize.STRING(255),
      allowNull: true,
      unique: false
    });

    // Шаг 2: Заполняем email для существующих пользователей
    // Создаем временные email из телефонных номеров
    await queryInterface.sequelize.query(`
      UPDATE users 
      SET email = CONCAT('user', uid, '@', REPLACE("phoneNumber", '+', ''), '.temp')
      WHERE email IS NULL
    `);

    // Шаг 3: Делаем колонку NOT NULL
    await queryInterface.changeColumn('users', 'email', {
      type: Sequelize.STRING(255),
      allowNull: false,
      unique: false
    });

    // Шаг 4: Добавляем уникальный индекс (опционально, может вызвать ошибку если есть дубликаты)
    try {
      await queryInterface.addConstraint('users', {
        fields: ['email'],
        type: 'unique',
        name: 'users_email_unique'
      });
    } catch (error) {
      console.log('Не удалось добавить уникальность email - есть дубликаты');
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('users', 'email');
  }
};