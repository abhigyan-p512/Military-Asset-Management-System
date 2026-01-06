"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditLog = void 0;
const database_1 = require("../config/database");
const AuditLog_1 = require("../models/AuditLog");
const auditLog = (actionType, entityType) => {
    return async (req, res, next) => {
        const originalSend = res.json.bind(res);
        const originalStatus = res.status.bind(res);
        let statusCode = 200;
        res.status = function (code) {
            statusCode = code;
            return originalStatus(code);
        };
        res.json = function (body) {
            // Only log successful operations (2xx status codes)
            if (statusCode >= 200 && statusCode < 300) {
                const auditLogRepository = database_1.AppDataSource.getRepository(AuditLog_1.AuditLog);
                const log = auditLogRepository.create({
                    actionType,
                    entityType,
                    entityId: req.params.id || req.body.id || undefined,
                    userId: req.user?.id,
                    username: req.user?.username,
                    oldValues: req.method === 'PUT' || req.method === 'PATCH' ? req.body : undefined,
                    newValues: req.body,
                    ipAddress: req.ip || req.socket.remoteAddress,
                    userAgent: req.get('user-agent'),
                    notes: `${req.method} ${req.path}`
                });
                auditLogRepository.save(log).catch(err => {
                    console.error('Failed to save audit log:', err);
                });
            }
            return originalSend(body);
        };
        next();
    };
};
exports.auditLog = auditLog;
