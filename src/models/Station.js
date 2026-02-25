const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Station = sequelize.define('Station', {
  stationId: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  address: {
    type: DataTypes.STRING(500),
    allowNull: false,
    unique: true
  },
  latitude: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    validate: {
      min: -90,
      max: 90
    }
  },
  longitude: {
    type: DataTypes.DOUBLE,
    allowNull: false,
    validate: {
      min: -180,
      max: 180
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastUpdated: {
    type: DataTypes.BIGINT,
    defaultValue: () => Date.now()
  }
}, {
  timestamps: false,
  tableName: 'service_stations'
});

module.exports = Station;