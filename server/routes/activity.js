
const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/auth');
const { getActivityLogs } = require('../controllers/activityController');

// All activity-log routes require authentication
router.use(authenticate);

router.get('/', getActivityLogs);

module.exports = router;
