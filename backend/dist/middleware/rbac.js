"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canManageAssets = exports.canManageTransfers = exports.canManagePurchases = exports.requireBaseAccess = exports.requireRole = void 0;
const User_1 = require("../models/User");
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({ error: 'Insufficient permissions' });
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
const requireBaseAccess = async (req, res, next) => {
    if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
    }
    // Admin has access to all bases
    if (req.user.role === User_1.UserRole.ADMIN) {
        next();
        return;
    }
    // Base Commander can only access their assigned base
    if (req.user.role === User_1.UserRole.BASE_COMMANDER) {
        const baseId = req.params.baseId || req.body.baseId || req.query.baseId;
        if (!baseId) {
            res.status(400).json({ error: 'Base ID required' });
            return;
        }
        if (req.user.baseId !== baseId) {
            res.status(403).json({ error: 'Access denied to this base' });
            return;
        }
    }
    next();
};
exports.requireBaseAccess = requireBaseAccess;
const canManagePurchases = (req, res, next) => {
    if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
    }
    const allowedRoles = [User_1.UserRole.ADMIN, User_1.UserRole.LOGISTICS_OFFICER, User_1.UserRole.BASE_COMMANDER];
    if (!allowedRoles.includes(req.user.role)) {
        res.status(403).json({ error: 'Insufficient permissions for purchase operations' });
        return;
    }
    next();
};
exports.canManagePurchases = canManagePurchases;
const canManageTransfers = (req, res, next) => {
    if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
    }
    const allowedRoles = [User_1.UserRole.ADMIN, User_1.UserRole.LOGISTICS_OFFICER];
    if (!allowedRoles.includes(req.user.role)) {
        res.status(403).json({ error: 'Insufficient permissions for transfer operations' });
        return;
    }
    next();
};
exports.canManageTransfers = canManageTransfers;
const canManageAssets = (req, res, next) => {
    if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
    }
    const allowedRoles = [User_1.UserRole.ADMIN, User_1.UserRole.LOGISTICS_OFFICER, User_1.UserRole.BASE_COMMANDER];
    if (!allowedRoles.includes(req.user.role)) {
        res.status(403).json({ error: 'Insufficient permissions for asset operations' });
        return;
    }
    next();
};
exports.canManageAssets = canManageAssets;
