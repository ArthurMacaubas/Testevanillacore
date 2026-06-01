// api/auth/authRoutes.js
const express = require('express');
const authController = require('./authController');
const auth = require('../../middlewares/auth');

const router = express.Router();

// Públicas
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protegidas
router.get('/me', auth.authenticate, authController.getProfile);

module.exports = router;
