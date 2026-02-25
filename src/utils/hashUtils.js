const bcrypt = require('bcrypt');

const hashUtils = {
  /**
   * Хеширование пароля
   * @param {string} password - пароль
   * @returns {Promise<string>} - хеш
   */
  async hashPassword(password) {
    const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS));
    return bcrypt.hash(password, salt);
  },

  /**
   * Проверка пароля
   * @param {string} password - пароль для проверки
   * @param {string} hash - сохраненный хеш
   * @returns {Promise<boolean>}
   */
  async comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
  },

  /**
   * Генерация простого хеша для синхронизации
   * @param {Object} data - данные
   * @returns {string} - MD5 хеш
   */
  generateSyncHash(data) {
    const crypto = require('crypto');
    return crypto.createHash('md5')
      .update(JSON.stringify(data) + Date.now())
      .digest('hex');
  }
};

module.exports = hashUtils;