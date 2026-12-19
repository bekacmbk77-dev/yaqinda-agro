// ============================================================
// AUTH MARSHRUTLARI — /api/auth
// ============================================================
const express = require('express');
const router = express.Router();

const { register, login, adminSecretLogin } = require('../controllers/authController');

// Ro'yxatdan o'tish
router.post('/register', register);

// Tizimga kirish
router.post('/login', login);

// Maxfiy kod orqali Super Admin kirishi
router.post('/admin-secret', adminSecretLogin);

module.exports = router;
