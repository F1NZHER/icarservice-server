'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('verification_codes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      code: {
        type: Sequelize.STRING(6),
        allowNull: false
      },
      type: {
        type: Sequelize.ENUM('EMAIL_VERIFICATION', 'PASSWORD_RESET'),
        defaultValue: 'EMAIL_VERIFICATION',
        allowNull: false
      },
      expiresAt: {
        type: Sequelize.BIGINT,
        allowNull: false
      },
      isUsed: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      createdAt: {
        type: Sequelize.BIGINT,
        defaultValue: () => Date.now()
      }
    });

    // Добавляем индексы
    await queryInterface.addIndex('verification_codes', ['email', 'code'], {
      name: 'idx_email_code'
    });
    
    await queryInterface.addIndex('verification_codes', ['expiresAt'], {
      name: 'idx_expires_at'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('verification_codes');
  }
};