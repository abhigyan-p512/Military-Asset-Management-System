"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_1 = require("./config/database");
const logger_1 = require("./config/logger");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const dashboardRoutes_1 = __importDefault(require("./routes/dashboardRoutes"));
const purchaseRoutes_1 = __importDefault(require("./routes/purchaseRoutes"));
const transferRoutes_1 = __importDefault(require("./routes/transferRoutes"));
const assignmentRoutes_1 = __importDefault(require("./routes/assignmentRoutes"));
const expenditureRoutes_1 = __importDefault(require("./routes/expenditureRoutes"));
const baseRoutes_1 = __importDefault(require("./routes/baseRoutes"));
const assetRoutes_1 = __importDefault(require("./routes/assetRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
// Middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Request logging
app.use((req, res, next) => {
    logger_1.logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('user-agent')
    });
    next();
});
// Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/dashboard', dashboardRoutes_1.default);
app.use('/api/purchases', purchaseRoutes_1.default);
app.use('/api/transfers', transferRoutes_1.default);
app.use('/api/assignments', assignmentRoutes_1.default);
app.use('/api/expenditures', expenditureRoutes_1.default);
app.use('/api/bases', baseRoutes_1.default);
app.use('/api/assets', assetRoutes_1.default);
app.use('/api/users', userRoutes_1.default);
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// Error handling
app.use((err, req, res, next) => {
    logger_1.logger.error('Error:', err);
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error'
    });
});
// Initialize database and start server
database_1.AppDataSource.initialize()
    .then(() => {
    logger_1.logger.info('Database connected successfully');
    app.listen(PORT, () => {
        logger_1.logger.info(`Server running on port ${PORT}`);
    });
})
    .catch((error) => {
    logger_1.logger.error('Database connection error:', error);
    process.exit(1);
});
exports.default = app;
