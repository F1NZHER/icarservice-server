const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SyncStatus = sequelize.define('SyncStatus', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  entityName: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  lastSyncTimestamp: {
    type: DataTypes.BIGINT,
    defaultValue: 0
  },
  lastSyncHash: {
    type: DataTypes.STRING(64),
    allowNull: true
  }
}, {
  timestamps: false,
  tableName: 'sync_status'
});

module.exports = SyncStatus;