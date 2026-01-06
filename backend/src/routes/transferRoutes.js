const { Router } = require('express');
const { TransferController } = require('../controllers/transferController');
const { authenticate } = require('../middleware/auth');
const { canManageTransfers } = require('../middleware/rbac');
const { auditLog } = require('../middleware/audit');
const { ActionType, EntityType } = require('../models/AuditLog');

const router = Router();
const transferController = new TransferController();

router.post(
  '/',
  authenticate,
  canManageTransfers,
  auditLog(ActionType.TRANSFER, EntityType.TRANSFER),
  transferController.createTransfer.bind(transferController)
);
router.patch(
  '/:id/complete',
  authenticate,
  canManageTransfers,
  auditLog(ActionType.UPDATE, EntityType.TRANSFER),
  transferController.completeTransfer.bind(transferController)
);
router.get('/', authenticate, transferController.getTransfers.bind(transferController));
router.get('/:id', authenticate, transferController.getTransferById.bind(transferController));

module.exports = router;

