"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboardController_1 = require("../controllers/dashboardController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const dashboardController = new dashboardController_1.DashboardController();
router.get('/metrics', auth_1.authenticate, dashboardController.getMetrics.bind(dashboardController));
exports.default = router;
