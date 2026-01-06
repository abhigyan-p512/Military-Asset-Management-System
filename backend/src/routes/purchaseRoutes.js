const { Router } = require('express');
const { PurchaseController } = require('../controllers/purchaseController');
const { authenticate } = require('../middleware/auth');
const { canManagePurchases } = require('../middleware/rbac');
const { auditLog } = require('../middleware/audit');
const { ActionType, EntityType } = require('../models/AuditLog');

const router = Router();
const purchaseController = new PurchaseController();

router.post(
  '/',
  authenticate,
  canManagePurchases,
  auditLog(ActionType.PURCHASE, EntityType.PURCHASE),
  purchaseController.createPurchase.bind(purchaseController)
);
router.get('/', authenticate, purchaseController.getPurchases.bind(purchaseController));
router.get('/:id', authenticate, purchaseController.getPurchaseById.bind(purchaseController));

module.exports = router;

