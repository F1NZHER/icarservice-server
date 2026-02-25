const { body, validationResult } = require('express-validator');

const validateRegister = [
  body('name')
    .notEmpty().withMessage('Имя обязательно')
    .isLength({ min: 2 }).withMessage('Имя должно содержать минимум 2 символа'),
  body('email')
    .notEmpty().withMessage('Email обязателен')
    .isEmail().withMessage('Некорректный email'),
  body('phone')
    .notEmpty().withMessage('Телефон обязателен')
    .matches(/^[0-9+\-\s()]{10,20}$/).withMessage('Некорректный номер телефона'),
  body('password')
    .notEmpty().withMessage('Пароль обязателен')
    .isLength({ min: 4 }).withMessage('Пароль должен содержать минимум 4 символа'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }
    next();
  }
];

const validateLogin = [
  body('phone').notEmpty().withMessage('Телефон обязателен'),
  body('password').notEmpty().withMessage('Пароль обязателен'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }
    next();
  }
];

const validateEmail = [
  body('email').isEmail().withMessage('Некорректный email'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }
    next();
  }
];

module.exports = {
  validateRegister,
  validateLogin,
  validateEmail
};