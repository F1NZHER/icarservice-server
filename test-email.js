require('dotenv').config();
const { sendEmail, verifyConnection } = require('./config/email');

async function testMailRuConnection() {
  console.log('🔍 Проверка подключения к Mail.ru...');
  
  try {
    const isConnected = await verifyConnection();
    
    if (!isConnected) {
      console.log('❌ Не удалось подключиться к Mail.ru');
      console.log('\nПроверьте настройки:');
      console.log('1. EMAIL_USER:', process.env.EMAIL_USER);
      console.log('2. EMAIL_PASS:', process.env.EMAIL_PASS ? '✓ установлен' : '✗ не установлен');
      console.log('3. EMAIL_HOST:', process.env.EMAIL_HOST);
      console.log('4. EMAIL_PORT:', process.env.EMAIL_PORT);
      return;
    }

    console.log('✅ Подключение к Mail.ru успешно!');
    
    // Отправляем тестовое письмо
    console.log('\n📧 Отправка тестового письма...');
    
    const testCode = Math.floor(100000 + Math.random() * 900000).toString();
    const testEmail = process.env.TEST_EMAIL || process.env.EMAIL_USER;
    
    if (!testEmail) {
      console.log('❌ Не указан EMAIL_USER в .env файле');
      return;
    }
    
    const result = await sendEmail(
      testEmail,
      'Тестовое письмо от ICarService',
      `
        <h2>Тестовое письмо</h2>
        <p>Если вы видите это письмо, значит отправка через Mail.ru работает!</p>
        <p>Код подтверждения: <b>${testCode}</b></p>
        <p>Время отправки: ${new Date().toLocaleString()}</p>
      `
    );

    if (result.success) {
      console.log('✅ Тестовое письмо отправлено!');
      console.log('📨 Проверьте почтовый ящик:', testEmail);
      if (result.previewUrl) {
        console.log('🔗 Preview URL:', result.previewUrl);
      }
      console.log('📬 Ответ сервера:', result.response);
    } else {
      console.log('❌ Ошибка отправки:', result.error);
    }
  } catch (error) {
    console.error('❌ Ошибка:', error);
  }
}

// Запускаем тест
testMailRuConnection().catch(console.error);