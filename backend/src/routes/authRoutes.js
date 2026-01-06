const { Router } = require('express');
const { AuthController } = require('../controllers/authController');

const router = Router();
const authController = new AuthController();

router.post('/register', authController.register.bind(authController));
router.post('/login', authController.login.bind(authController));

module.exports = router;

