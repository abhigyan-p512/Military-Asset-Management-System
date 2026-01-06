const { Router } = require('express');
const { ExpenditureController } = require('../controllers/expenditureController');
const { authenticate } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');
const { ActionType, EntityType } = require('../models/AuditLog');

const router = Router();
const expenditureController = new ExpenditureController();

router.post(
  '/',
  authenticate,
  auditLog(ActionType.EXPEND, EntityType.EXPENDITURE),
  expenditureController.createExpenditure.bind(expenditureController)
);
router.get('/', authenticate, expenditureController.getExpenditures.bind(expenditureController));

module.exports = router;

