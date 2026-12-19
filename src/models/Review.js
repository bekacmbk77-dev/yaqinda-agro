// ============================================================
// REVIEW MODELI — Sotuvchiga xaridorlar qoldirgan baho va izohlar
// ============================================================
const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
  },
  { timestamps: true }
);

// Bir foydalanuvchi bir sotuvchiga bitta baho qoldiradi
reviewSchema.index({ seller: 1, author: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);
