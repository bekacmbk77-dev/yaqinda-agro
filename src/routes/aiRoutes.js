// ============================================================
// AI MARSHRUTLARI — /api/ai
// AI Agro-Maslahatchi savol-javob endpointi.
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { ask } = require('../controllers/aiController');

// Fermerga savol berish imkoniyati (tizimga kirgan foydalanuvchilar uchun)
router.post('/ask', protect, ask);

module.exports = router;
