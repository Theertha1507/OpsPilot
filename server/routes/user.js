
const express = require('express');
const router = express.Router();

const { getEngineerList } = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/auth');

// Only admins can view the engineer list
router.get('/engineers', authenticate, authorize('admin'), getEngineerList);

module.exports = router;
