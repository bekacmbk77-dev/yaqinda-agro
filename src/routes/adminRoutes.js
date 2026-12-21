// ============================================================
// ADMIN MARSHRUTLARI — /api/admin
// Barcha marshrutlar faqat admin uchun (protect + adminOnly).
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');
const {
  seedDemo,
  getStats,
  getAnalytics,
  getListings,
  updateListing,
  approveListing,
  rejectListing,
  toggleVipListing,
  deleteListing,
  getUsers,
  toggleUserBlock,
  changeUserRole,
  resetUserPassword,
  deleteUser,
  getLogs,
} = require('../controllers/adminController');
const {
  adminGetNews,
  adminCreateNews,
  adminUpdateNews,
  adminDeleteNews,
} = require('../controllers/newModulesController');
const {
  getSettings,
  updateSettings,
} = require('../controllers/settingsController');

router.use(protect, adminOnly);

// Statistika va tahlil
router.get('/stats', getStats);
router.get('/analytics', getAnalytics);

// Demo bazani to'ldirish (14 ta viloyat)
router.post('/seed-demo', seedDemo);

// Sayt sozlamalari
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// E'lonlar moderatsiyasi va boshqaruvi
router.get('/listings', getListings);
router.put('/listings/:id', updateListing);
router.patch('/listings/:id/approve', approveListing);
router.patch('/listings/:id/reject', rejectListing);
router.patch('/listings/:id/vip', toggleVipListing);
router.delete('/listings/:id', deleteListing);

// Foydalanuvchilar
router.get('/users', getUsers);
router.patch('/users/:id/block', toggleUserBlock);
router.patch('/users/:id/role', changeUserRole);
router.patch('/users/:id/reset-password', resetUserPassword);
router.delete('/users/:id', deleteUser);

// Tizim jurnali
router.get('/logs', getLogs);

// Yangiliklar boshqaruvi
router.get('/news', adminGetNews);
router.post('/news', adminCreateNews);
router.put('/news/:id', adminUpdateNews);
router.delete('/news/:id', adminDeleteNews);

module.exports = router;
