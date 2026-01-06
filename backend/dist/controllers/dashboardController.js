"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const dashboardService_1 = require("../services/dashboardService");
class DashboardController {
    constructor() {
        this.dashboardService = new dashboardService_1.DashboardService();
    }
    async getMetrics(req, res) {
        try {
            const { baseId, equipmentType, startDate, endDate } = req.query;
            const metrics = await this.dashboardService.getMetrics(baseId, equipmentType, startDate ? new Date(startDate) : undefined, endDate ? new Date(endDate) : undefined);
            res.json(metrics);
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.DashboardController = DashboardController;
