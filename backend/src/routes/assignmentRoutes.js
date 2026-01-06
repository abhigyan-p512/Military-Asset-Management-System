const { Router } = require('express');
const { AssignmentController } = require('../controllers/assignmentController');
const { authenticate } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');
const { ActionType, EntityType } = require('../models/AuditLog');

const router = Router();
const assignmentController = new AssignmentController();

router.post(
  '/',
  authenticate,
  auditLog(ActionType.ASSIGN, EntityType.ASSIGNMENT),
  assignmentController.createAssignment.bind(assignmentController)
);
router.get('/', authenticate, assignmentController.getAssignments.bind(assignmentController));
router.patch(
  '/:id/return',
  authenticate,
  auditLog(ActionType.UPDATE, EntityType.ASSIGNMENT),
  assignmentController.returnAssignment.bind(assignmentController)
);

module.exports = router;

