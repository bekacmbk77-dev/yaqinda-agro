// ============================================================
// CERTIFICATE MODELI — Agro-Akademiya sertifikatlari
// ============================================================
const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    passed: { type: Boolean, required: true },
    certificateId: { type: String, required: true, unique: true, index: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Certificate', certificateSchema);
