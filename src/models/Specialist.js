// ============================================================
// SPECIALIST MODELI — Payvandchi, butovchi, agronom ustalar
// ============================================================
const mongoose = require('mongoose');

const SPECIALTIES = ['Payvandchi usta', "Daraxt butovchi", 'Agronom', "Tomchilatib sug'orish ustasi"];

const specialistSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    specialty: { type: String, required: true, trim: true, enum: SPECIALTIES, index: true },
    region: { type: String, required: true, trim: true, index: true, maxlength: 60 },
    district: { type: String, trim: true, default: '', maxlength: 60 },
    experienceYears: { type: Number, default: 0, min: 0 },
    price: { type: String, trim: true, default: '', maxlength: 120 },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    phone: { type: String, trim: true, default: '', maxlength: 40 },
    description: { type: String, trim: true, default: '', maxlength: 1000 },
    isVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Specialist', specialistSchema);
module.exports.SPECIALTIES = SPECIALTIES;