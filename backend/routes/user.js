const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// All routes require user role
router.use(authMiddleware, roleMiddleware('user'));

router.get('/stores', userController.getStores);
router.post('/ratings', validate('rating'), userController.submitRating);
router.patch('/ratings/:storeId', userController.updateRating);

module.exports = router;

