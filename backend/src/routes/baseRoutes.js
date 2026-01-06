const { Router } = require('express');
const { BaseController } = require('../controllers/baseController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { UserRole } = require('../models/User');
const { auditLog } = require('../middleware/audit');
const { ActionType, EntityType } = require('../models/AuditLog');

const router = Router();
const baseController = new BaseController();

router.get('/', authenticate, baseController.getBases.bind(baseController));
router.get('/:id', authenticate, baseController.getBaseById.bind(baseController));
router.post(
  '/',
  authenticate,
  requireRole(UserRole.ADMIN),
  auditLog(ActionType.CREATE, EntityType.BASE),
  baseController.createBase.bind(baseController)
);
router.put(
  '/:id',
  authenticate,
  requireRole(UserRole.ADMIN),
  auditLog(ActionType.UPDATE, EntityType.BASE),
  baseController.updateBase.bind(baseController)
);
router.post(
  '/:baseId/commander',
  authenticate,
  requireRole(UserRole.ADMIN),
  auditLog(ActionType.UPDATE, EntityType.BASE),
  baseController.assignCommander.bind(baseController)
);
router.delete(
  '/:baseId/commander/:userId',
  authenticate,
  requireRole(UserRole.ADMIN),
  auditLog(ActionType.UPDATE, EntityType.BASE),
  baseController.removeCommander.bind(baseController)
);

module.exports = router;

