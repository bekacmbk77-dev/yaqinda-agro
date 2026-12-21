// ============================================================
// EXPORTER MODELI — Ulgurji xaridorlar va eksportchilar
// ============================================================
const mongoose = require('mongoose');

const exporterSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, maxlength: 160 },
    country: { type: String, trim: true, default: '', maxlength: 80 },
    region: { type: String, trim: true, default: '', maxlength: 60 },
    products: { type: [String], default: [] },
    minVolume: { type: String, trim: true, default: '', maxlength: 120 },
    priceRange: { type: String, trim: true, default: '', maxlength: 120 },
    phone: { type: String, trim: true, default: '', maxlength: 40 },
    email: { type: String, trim: true, default: '', maxlength: 120 },
    description: { type: String, trim: true, default: '', maxlength: 1000 },
    isVerified: { type: Boolean, default: true },
    status: { type: String, enum: ['approved', 'pending'], default: 'approved' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Exporter', exporterSchema);