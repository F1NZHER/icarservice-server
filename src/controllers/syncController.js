const { Service, Promotion, Station, SyncStatus } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger');

const syncController = {
  /**
   * Получение обновлений услуг
   */
  async getServices(req, res) {
    try {
      const { since } = req.query;
      const timestamp = since ? parseInt(since) : 0;
      
      logger.info(`Запрос синхронизации услуг с момента: ${timestamp}`);
      
      const services = await Service.findAll({
        where: {
          [Op.or]: [
            { lastUpdated: { [Op.gt]: timestamp } },
            { serviceId: { [Op.notIn]: sequelize.literal('SELECT serviceId FROM services WHERE lastUpdated <= ' + timestamp) } }
          ]
        },
        order: [['lastUpdated', 'ASC']]
      });
      
      // Получаем максимальное время обновления
      const maxUpdated = services.length > 0 
        ? Math.max(...services.map(s => s.lastUpdated))
        : timestamp;
      
      res.json({
        success: true,
        data: services,
        syncInfo: {
          count: services.length,
          lastSync: maxUpdated,
          timestamp: Date.now()
        }
      });
      
    } catch (error) {
      logger.error('Ошибка синхронизации услуг:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка синхронизации услуг'
      });
    }
  },
  
  /**
   * Получение обновлений акций
   */
  async getPromotions(req, res) {
    try {
      const { since } = req.query;
      const timestamp = since ? parseInt(since) : 0;
      
      const promotions = await Promotion.findAll({
        where: {
          lastUpdated: { [Op.gt]: timestamp }
        },
        order: [['lastUpdated', 'ASC']]
      });
      
      res.json({
        success: true,
        data: promotions
      });
      
    } catch (error) {
      logger.error('Ошибка синхронизации акций:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка синхронизации акций'
      });
    }
  },
  
  /**
   * Получение обновлений СТО
   */
  async getStations(req, res) {
    try {
      const { since } = req.query;
      const timestamp = since ? parseInt(since) : 0;
      
      const stations = await Station.findAll({
        where: {
          lastUpdated: { [Op.gt]: timestamp }
        },
        order: [['lastUpdated', 'ASC']]
      });
      
      res.json({
        success: true,
        data: stations
      });
      
    } catch (error) {
      logger.error('Ошибка синхронизации СТО:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка синхронизации СТО'
      });
    }
  },
  
  /**
   * Полная синхронизация всех данных
   */
  async syncAll(req, res) {
    try {
      const { since } = req.query;
      const timestamp = since ? parseInt(since) : 0;
      
      const [services, promotions, stations] = await Promise.all([
        Service.findAll({ where: { lastUpdated: { [Op.gt]: timestamp } } }),
        Promotion.findAll({ where: { lastUpdated: { [Op.gt]: timestamp } } }),
        Station.findAll({ where: { lastUpdated: { [Op.gt]: timestamp } } })
      ]);
      
      res.json({
        success: true,
        data: {
          services,
          promotions,
          stations
        },
        syncInfo: {
          servicesCount: services.length,
          promotionsCount: promotions.length,
          stationsCount: stations.length,
          timestamp: Date.now()
        }
      });
      
    } catch (error) {
      logger.error('Ошибка полной синхронизации:', error);
      res.status(500).json({
        success: false,
        message: 'Ошибка синхронизации'
      });
    }
  }
};

module.exports = syncController;