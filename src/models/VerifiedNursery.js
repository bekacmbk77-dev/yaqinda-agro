// ============================================================
// VERIFIED NURSERY MODELI — Sertifikatlangan pitomniklar reytingi
// ============================================================
const mongoose = require('mongoose');

const verifiedNurserySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    region: { type: String, required: true, trim: true, index: true, maxlength: 60 },
    district: { type: String, trim: true, default: '', maxlength: 60 },
    survivalRate: { type: Number, default: 95, min: 0, max: 100 },
    varietyGuarantee: { type: Boolean, default: true },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    seedlingsCount: { type: Number, default: 0, min: 0 },
    phone: { type: String, trim: true, default: '', maxlength: 40 },
    description: { type: String, trim: true, default: '', maxlength: 1000 },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('VerifiedNursery', verifiedNurserySchema);