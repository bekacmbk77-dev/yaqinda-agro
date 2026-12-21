// ============================================================
// YANGI MODULLAR MARSHRUTLARI — /api
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  getNews,
  getNewsById,
  getExporters,
  applyExporter,
  getSpecialists,
  getVerifiedNurseries,
} = require('../controllers/newModulesController');

// Yangiliklar
router.get('/news', getNews);
router.get('/news/:id', getNewsById);

// Eksportchilar
router.get('/exporters', getExporters);
router.post('/exporters/apply', applyExporter);

// Ustalar
router.get('/specialists', getSpecialists);

// Sertifikatlangan pitomniklar
router.get('/verified-nurseries', getVerifiedNurseries);

module.exports = router;