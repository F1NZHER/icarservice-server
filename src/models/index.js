const User = require('./User');
const SyncStatus = require('./SyncStatus');
const Station = require('./Station');
const Service = require('./Service');
const Promotion = require('./Promotion');
const Appointment = require('./Appointment');
const VerificationCode = require('./VerificationCode');

// Определяем связи между моделями (если нужны)

// Связи для User
User.hasMany(Appointment, { foreignKey: 'userId' });
User.hasMany(SyncStatus, { foreignKey: 'userId' });

// Связи для Appointment
Appointment.belongsTo(User, { foreignKey: 'userId' });
Appointment.belongsTo(Service, { foreignKey: 'serviceId' });
Appointment.belongsTo(Station, { foreignKey: 'stationId' });

// Связи для Service
Service.hasMany(Appointment, { foreignKey: 'serviceId' });

// Связи для Station
Station.hasMany(Appointment, { foreignKey: 'stationId' });

// Связи для SyncStatus
SyncStatus.belongsTo(User, { foreignKey: 'userId' });

// VerificationCode не имеет прямых связей с другими таблицами

module.exports = {
  User,
  SyncStatus,
  Station,
  Service,
  Promotion,
  Appointment,
  VerificationCode
};