// ============================================================
// INVENTORY MARSHRUTLARI — /api/inventory
// Barcha marshrutlar JWT token bilan himoyalangan.
// ============================================================
const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createItem,
  getItems,
  updateStock,
  deleteItem,
} = require('../controllers/inventoryController');

// Ombor faqat fermer va pitomnik uchun
router.use(protect, authorize('fermer', 'pitomnik'));

// Yangi mahsulot qo'shish
router.post('/', createItem);

// O'z omboridagi mahsulotlar ro'yxati
router.get('/', getItems);

// Qoldiqni yangilash (kirim/chiqim)
router.patch('/:id/stock', updateStock);

// Mahsulotni o'chirish
router.delete('/:id', deleteItem);

module.exports = router;
