const { sendEmail } = require('../config/email');
const logger = require('../utils/logger');

class EmailService {
  
  async sendVerificationCode(email, code, name) {
    try {
      const subject = 'Подтверждение email - ICarService';
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Здравствуйте, ${name}!</h2>
          <p>Для подтверждения вашего email используйте код:</p>
          <div style="background: #f0f0f0; padding: 20px; text-align: center; font-size: 32px; letter-spacing: 5px;">
            <strong>${code}</strong>
          </div>
          <p>Код действителен 24 часа.</p>
        </div>
      `;

      const result = await sendEmail(email, subject, html);
      
      if (result.success) {
        logger.info(`Код подтверждения отправлен на ${email}`);
      } else {
        logger.error(`Ошибка отправки кода на ${email}:`, result.error);
      }

      return result;
    } catch (error) {
      logger.error('Ошибка в emailService.sendVerificationCode:', error);
      throw error;
    }
  }

  async sendVerificationSuccess(email, name) {
    try {
      const subject = 'Email подтвержден - ICarService';
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4CAF50;">Email успешно подтвержден!</h2>
          <p>Здравствуйте, ${name}!</p>
          <p>Ваш email успешно подтвержден. Теперь вы можете войти в приложение.</p>
        </div>
      `;

      await sendEmail(email, subject, html);
      logger.info(`Уведомление об успешной верификации отправлено на ${email}`);
    } catch (error) {
      logger.error('Ошибка отправки уведомления:', error);
    }
  }
}

module.exports = new EmailService();