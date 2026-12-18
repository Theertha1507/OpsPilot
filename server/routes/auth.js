const express = require('express');
const router = express.Router();
const { register, login, logout, currentUser } = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const { check } = require('express-validator');

router.post('/register', [
  check('name').notEmpty().withMessage('Name is required'),
  check('email').isEmail().withMessage('Valid email required'),
  check('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], register);

router.post('/login', login);
router.post('/logout', logout);
router.get('/current', authenticate, currentUser);

module.exports = router;