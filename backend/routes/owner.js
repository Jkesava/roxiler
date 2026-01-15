const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// All routes require owner role
router.use(authMiddleware, roleMiddleware('owner'));

router.get('/dashboard', ownerController.getDashboard);

module.exports = router;

