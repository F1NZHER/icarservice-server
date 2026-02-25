const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateRegister, validateLogin, validateEmail } = require('../middleware/validationMiddleware');

// Публичные маршруты
router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/verify-email', validateEmail, authController.verifyEmail);
router.post('/resend-verification', validateEmail, authController.resendVerificationCode);

// Защищенные маршруты
router.get('/me', authMiddleware, authController.me);
router.post('/logout', authMiddleware, authController.logout);

module.exports = router;