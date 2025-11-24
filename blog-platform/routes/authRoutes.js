const express = require('express');
const router = express.Router();
const { login, logout, getAuthStatus } = require('../controllers/authController');
const { isAuthenticated } = require('../middleware/auth');

// Authentication routes
router.post('/login', login);
router.post('/logout', isAuthenticated, logout);
router.get('/status', getAuthStatus);

module.exports = router;
