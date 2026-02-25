const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const VerificationCode = sequelize.define('VerificationCode', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  code: {
    type: DataTypes.STRING(6),
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('EMAIL_VERIFICATION', 'PASSWORD_RESET'),
    defaultValue: 'EMAIL_VERIFICATION',
    allowNull: false
  },
  expiresAt: {
    type: DataTypes.BIGINT,
    allowNull: false
  },
  isUsed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  createdAt: {
    type: DataTypes.BIGINT,
    defaultValue: () => Date.now()
  }
}, {
  timestamps: false,
  tableName: 'verification_codes',
  indexes: [
    {
      name: 'idx_email_code',
      fields: ['email', 'code']
    },
    {
      name: 'idx_expires_at',
      fields: ['expiresAt']
    }
  ]
});

// Метод для проверки срока действия
VerificationCode.prototype.isExpired = function() {
  return Date.now() > this.expiresAt;
};

// Метод для проверки валидности кода
VerificationCode.prototype.isValid = function() {
  return !this.isUsed && !this.isExpired();
};

module.exports = VerificationCode;