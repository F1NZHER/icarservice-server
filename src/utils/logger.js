const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../../logs');
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  _writeToFile(level, message) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${level}] ${message}\n`;
    const filename = `${level.toLowerCase()}-${new Date().toISOString().split('T')[0]}.log`;
    const filepath = path.join(this.logDir, filename);
    
    fs.appendFile(filepath, logMessage, (err) => {
      if (err) console.error('Ошибка записи в лог:', err);
    });
  }

  info(message) {
    console.log(`[INFO] ${message}`);
    this._writeToFile('INFO', message);
  }

  warn(message) {
    console.warn(`[WARN] ${message}`);
    this._writeToFile('WARN', message);
  }

  error(message, error = null) {
    console.error(`[ERROR] ${message}`, error || '');
    let errorMessage = message;
    if (error) {
      errorMessage += `\n${error.stack || error}`;
    }
    this._writeToFile('ERROR', errorMessage);
  }

  debug(message) {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${message}`);
      this._writeToFile('DEBUG', message);
    }
  }
}

module.exports = new Logger();