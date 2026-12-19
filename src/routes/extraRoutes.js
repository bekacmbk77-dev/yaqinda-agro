// ============================================================
// EXTRA MARSHRUTLARI — /api (startap funksiyalari)
// ============================================================
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const {
  getSellerProfile,
  addSellerReview,
  getGreenStats,
  addTrees,
  getMarketPrices,
  getAgroServices,
  getDiseases,
  getCommunityPosts,
  createCommunityPost,
  addCommunityAnswer,
  globalSearch,
} = require('../controllers/extraController');

// Ommaviy
router.get('/sellers/:id', getSellerProfile);
router.get('/prices', getMarketPrices);
router.get('/services', getAgroServices);
router.get('/diseases', getDiseases);
router.get('/community', getCommunityPosts);
router.get('/search', globalSearch);

// Himoyalangan
router.post('/sellers/:id/reviews', protect, addSellerReview);
router.get('/green/stats', getGreenStats);
router.post('/green/trees', protect, addTrees);
router.post('/community', protect, createCommunityPost);
router.post('/community/:id/answers', protect, addCommunityAnswer);

module.exports = router;
