// ============================================================
// ECOSYSTEM MARSHRUTLARI — /api (8 ta yangi modul)
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  createPassport,
  getMyPassports,
  getPassportById,
  createField,
  getMyFields,
  deleteField,
  getSubsidyPrograms,
  getAuctions,
  createAuction,
  placeBid,
  getColdStorages,
  createStorageBooking,
  getMyStorageBookings,
  getSoilGuide,
  getAcademy,
  submitAcademyQuiz,
  getMyCertificates,
  getCertificateByCode,
  createEscrow,
  getMyEscrows,
  updateEscrowStatus,
} = require('../controllers/ecosystemController');

// --- Ko'chat pasporti ---
router.post('/passports', protect, createPassport);
router.get('/passports/my', protect, getMyPassports);
router.get('/passports/:passportId', getPassportById);

// --- Dala maydoni o'lchagich ---
router.post('/fields', protect, createField);
router.get('/fields/my', protect, getMyFields);
router.delete('/fields/:id', protect, deleteField);

// --- Subsidiyalar ---
router.get('/subsidies', getSubsidyPrograms);

// --- Auksion ---
router.get('/auctions', getAuctions);
router.post('/auctions', protect, createAuction);
router.post('/auctions/:id/bids', protect, placeBid);

// --- Sovutkich omborlar ---
router.get('/cold-storages', getColdStorages);
router.get('/cold-storages/bookings/my', protect, getMyStorageBookings);
router.post('/cold-storages/:id/bookings', protect, createStorageBooking);

// --- Tuproq tahlilchisi ---
router.get('/soil-guide', getSoilGuide);

// --- Agro-Akademiya ---
router.get('/academy', getAcademy);
router.post('/academy/quiz', protect, submitAcademyQuiz);
router.get('/academy/certificates/my', protect, getMyCertificates);
router.get('/academy/certificates/:certificateId', getCertificateByCode);

// --- Xavfsiz savdo (Escrow) ---
router.post('/escrow', protect, createEscrow);
router.get('/escrow/my', protect, getMyEscrows);
router.patch('/escrow/:id/status', protect, updateEscrowStatus);

module.exports = router;
