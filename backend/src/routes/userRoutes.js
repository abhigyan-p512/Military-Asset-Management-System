const { Router } = require('express');
const { UserController } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { UserRole } = require('../models/User');

const router = Router();
const userController = new UserController();

router.get('/', authenticate, requireRole(UserRole.ADMIN), userController.getUsers.bind(userController));
router.get('/commanders', authenticate, requireRole(UserRole.ADMIN), userController.getBaseCommanders.bind(userController));
router.get('/:id', authenticate, requireRole(UserRole.ADMIN), userController.getUserById.bind(userController));

module.exports = router;

