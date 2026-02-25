const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const syncController = require('../controllers/syncController');

// Все маршруты синхронизации требуют авторизации
router.use(authMiddleware);

// Маршруты для отдельных сущностей
router.get('/services', syncController.getServices);
router.get('/promotions', syncController.getPromotions);
router.get('/stations', syncController.getStations);

// Полная синхронизация
router.get('/all', syncController.syncAll);

module.exports = router;