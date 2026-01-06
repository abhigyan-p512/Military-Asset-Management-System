const { UserRole } = require('../models/User');
const { AppDataSource } = require('../config/database');
const { Base } = require('../models/Base');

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

const requireBaseAccess = async (req, res, next) => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  // Admin has access to all bases
  if (req.user.role === UserRole.ADMIN) {
    next();
    return;
  }

  // Base Commander can only access their assigned base
  if (req.user.role === UserRole.BASE_COMMANDER) {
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

const canManagePurchases = (req, res, next) => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const allowedRoles = [UserRole.ADMIN, UserRole.LOGISTICS_OFFICER, UserRole.BASE_COMMANDER];
  if (!allowedRoles.includes(req.user.role)) {
    res.status(403).json({ error: 'Insufficient permissions for purchase operations' });
    return;
  }

  next();
};

const canManageTransfers = (req, res, next) => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const allowedRoles = [UserRole.ADMIN, UserRole.LOGISTICS_OFFICER];
  if (!allowedRoles.includes(req.user.role)) {
    res.status(403).json({ error: 'Insufficient permissions for transfer operations' });
    return;
  }

  next();
};

const canManageAssets = (req, res, next) => {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const allowedRoles = [UserRole.ADMIN, UserRole.LOGISTICS_OFFICER, UserRole.BASE_COMMANDER];
  if (!allowedRoles.includes(req.user.role)) {
    res.status(403).json({ error: 'Insufficient permissions for asset operations' });
    return;
  }

  next();
};

module.exports = {
  requireRole,
  requireBaseAccess,
  canManagePurchases,
  canManageTransfers,
  canManageAssets
};

