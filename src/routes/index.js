const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const adminRoutes = require('./adminRoutes');
const syncRoutes = require('./syncRoutes');

// Публичные маршруты
router.use('/auth', authRoutes);

// Защищенные маршруты
router.use('/sync', syncRoutes);
router.use('/admin', adminRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: Date.now(),
    uptime: process.uptime()
  });
});

module.exports = router;