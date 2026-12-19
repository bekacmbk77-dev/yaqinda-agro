// ============================================================
// FINANCE MARSHRUTLARI — /api/finance
// Barcha marshrutlar JWT token bilan himoyalangan.
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  createRecord,
  getRecords,
  getStats,
} = require('../controllers/financeController');

// Barcha rollar o'z moliya daftarini yuritishi mumkin
router.use(protect);

// Yangi yozuv qo'shish (xarajat, daromad yoki nasiya)
router.post('/', createRecord);

// Barcha yozuvlarni ko'rish
router.get('/', getRecords);

// Umumiy kirim, chiqim, sof foyda va qarzlar statistikasi
router.get('/stats', getStats);

module.exports = router;
