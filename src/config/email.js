// config/email.js
const nodemailer = require('nodemailer');

// Настройки для Mail.ru
const transporter = nodemailer.createTransport({
  host: 'smtp.mail.ru',
  port: 465,
  secure: true, // true для 465 порта
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Функция отправки письма
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: `"ICarService" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Письмо отправлено:', info.messageId);
    
    return { 
      success: true, 
      messageId: info.messageId 
    };
  } catch (error) {
    console.error('❌ Ошибка отправки письма:', error);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

// Проверка соединения
const verifyConnection = async () => {
  try {
    await transporter.verify();
    console.log('✅ Почтовый сервер готов к отправке');
    return true;
  } catch (error) {
    console.error('❌ Ошибка подключения к почтовому серверу:', error);
    return false;
  }
};

module.exports = {
  sendEmail,
  verifyConnection
};