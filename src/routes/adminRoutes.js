const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const userController = require('../controllers/userController');

// Все маршруты требуют авторизацию и права администратора
router.use(authMiddleware);
router.use(adminMiddleware);

// ============= УПРАВЛЕНИЕ ПОЛЬЗОВАТЕЛЯМИ =============
router.get('/users', userController.getAllUsers);
router.get('/users/:id', userController.getUserById);
router.post('/users', userController.createUser);
router.put('/users/:id', userController.updateUser);
router.delete('/users/:id', userController.deleteUser);
router.patch('/users/:id/toggle-block', userController.toggleUserBlock);
// ============= УПРАВЛЕНИЕ УСЛУГАМИ =============
// Получить все услуги
router.get('/services', (req, res) => {
    res.json({ message: 'Список услуг' });
});

// Получить услугу по ID
router.get('/services/:id', (req, res) => {
    res.json({ message: `Услуга с ID ${req.params.id}` });
});

// Создать услугу
router.post('/services', (req, res) => {
    res.json({ message: 'Услуга создана' });
});

// Обновить услугу
router.put('/services/:id', (req, res) => {
    res.json({ message: `Услуга ${req.params.id} обновлена` });
});

// Удалить услугу
router.delete('/services/:id', (req, res) => {
    res.json({ message: `Услуга ${req.params.id} удалена` });
});

// ============= УПРАВЛЕНИЕ СТО =============

// Получить все СТО
router.get('/stations', (req, res) => {
    res.json({ message: 'Список СТО' });
});

// Получить СТО по ID
router.get('/stations/:id', (req, res) => {
    res.json({ message: `СТО с ID ${req.params.id}` });
});

// Создать СТО
router.post('/stations', (req, res) => {
    res.json({ message: 'СТО создано' });
});

// Обновить СТО
router.put('/stations/:id', (req, res) => {
    res.json({ message: `СТО ${req.params.id} обновлено` });
});

// Удалить СТО
router.delete('/stations/:id', (req, res) => {
    res.json({ message: `СТО ${req.params.id} удалено` });
});

// ============= УПРАВЛЕНИЕ АКЦИЯМИ =============

// Получить все акции
router.get('/promotions', (req, res) => {
    res.json({ message: 'Список акций' });
});

// Получить акцию по ID
router.get('/promotions/:id', (req, res) => {
    res.json({ message: `Акция с ID ${req.params.id}` });
});

// Создать акцию
router.post('/promotions', (req, res) => {
    res.json({ message: 'Акция создана' });
});

// Обновить акцию
router.put('/promotions/:id', (req, res) => {
    res.json({ message: `Акция ${req.params.id} обновлена` });
});

// Удалить акцию
router.delete('/promotions/:id', (req, res) => {
    res.json({ message: `Акция ${req.params.id} удалена` });
});

module.exports = router;