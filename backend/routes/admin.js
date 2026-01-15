const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// All routes require admin role
router.use(authMiddleware, roleMiddleware('admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/stores', adminController.getStores);
router.post('/stores', validate('store'), adminController.addStore);
router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.post('/users', validate('signup'), adminController.addUser);

module.exports = router;

