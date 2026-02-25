'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Шаг 1: Добавляем колонку email (разрешаем NULL временно)
    await queryInterface.addColumn('users', 'email', {
      type: Sequelize.STRING(255),
      allowNull: true,
      unique: false
    });

    // Шаг 2: Заполняем email для существующих пользователей
    // Создаем email из phoneNumber (убираем + и добавляем @temp.user)
    await queryInterface.sequelize.query(`
      UPDATE users 
      SET email = LOWER(
        CONCAT(
          'user', 
          uid, 
          '@',
          REPLACE(phoneNumber, '+', ''),
          '.temp'
        )
      )
      WHERE email IS NULL
    `);

    // Шаг 3: Делаем колонку NOT NULL
    await queryInterface.changeColumn('users', 'email', {
      type: Sequelize.STRING(255),
      allowNull: false,
      unique: false // Пока уникальность не включаем
    });

    // Шаг 4: Добавляем уникальность (если нужно)
    // Сначала удаляем возможные дубликаты
    await queryInterface.sequelize.query(`
      DELETE FROM users a
      USING users b
      WHERE a.uid > b.uid 
        AND a.email = b.email
    `);

    // Затем добавляем уникальный индекс
    await queryInterface.addConstraint('users', {
      fields: ['email'],
      type: 'unique',
      name: 'users_email_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Откат миграции - удаляем колонку email
    await queryInterface.removeColumn('users', 'email');
  }
};