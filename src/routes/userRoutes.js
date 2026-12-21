// ============================================================
// USER MARSHRUTLARI — /api/users (profil sozlamalari)
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { updateTelegram, testTelegram } = require('../controllers/userController');

router.use(protect);
router.put('/me/telegram', updateTelegram);
router.post('/me/telegram/test', testTelegram);

module.exports = router;