const { Router } = require('express');
const { DashboardController } = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

const router = Router();
const dashboardController = new DashboardController();

router.get('/metrics', authenticate, dashboardController.getMetrics.bind(dashboardController));

module.exports = router;

