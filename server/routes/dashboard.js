
const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/auth');
const { getDashboardStats } = require('../controllers/dashboardController');

// Dashboard statistics require authentication
router.get('/stats', authenticate, getDashboardStats);

module.exports = router;
