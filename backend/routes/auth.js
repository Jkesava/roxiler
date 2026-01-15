const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validate } = require('../middleware/validation');
const { authMiddleware } = require('../middleware/auth');

router.post('/signup', validate('signup'), authController.signup);
router.post('/login', validate('login'), authController.login);
router.patch('/update-password', authMiddleware, authController.updatePassword);

module.exports = router;

