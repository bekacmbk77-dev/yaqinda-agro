// ============================================================
// LISTING MARSHRUTLARI — /api/listings
// Ommaviy ro'yxat hamma uchun ochiq, qolgan amallar himoyalangan.
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/upload');
const {
  createListing,
  getListings,
  getMyListings,
  deleteListing,
  toggleFavorite,
  getFavorites,
  incrementViews,
} = require('../controllers/listingController');

// Faqat tasdiqlangan (approved) e'lonlarni ko'rish
router.get('/', getListings);

// O'z e'lonlarim (pending, approved, rejected holatlari bilan)
router.get('/my', protect, getMyListings);

// Saqlangan (sevimli) e'lonlar
router.get('/favorites', protect, getFavorites);

// Ko'rishlar sonini oshirish (ommaviy)
router.post('/:id/view', incrementViews);

// Saqlanganlarga qo'shish / olib tashlash
router.post('/:id/favorite', protect, toggleFavorite);

// Yangi e'lon joylash (ixtiyoriy rasm fayli: multipart/form-data, "image" maydoni)
router.post('/', protect, upload.single('image'), createListing);

// O'z e'lonini o'chirish
router.delete('/:id', protect, deleteListing);

module.exports = router;
