const { DashboardService } = require('../services/dashboardService');

class DashboardController {
  constructor() {
    this.dashboardService = new DashboardService();
  }

  async getMetrics(req, res) {
    try {
      const { baseId, equipmentType, startDate, endDate } = req.query;
      const metrics = await this.dashboardService.getMetrics(
        baseId,
        equipmentType,
        startDate ? new Date(startDate) : undefined,
        endDate ? new Date(endDate) : undefined
      );
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = { DashboardController };

