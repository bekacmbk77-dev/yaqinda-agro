// ============================================================
// COLD STORAGE MODELI — Muzlatkichli omborlar katalogi
// ============================================================
const mongoose = require('mongoose');

const coldStorageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    region: { type: String, required: true, trim: true, index: true, maxlength: 60 },
    district: { type: String, trim: true, default: '', maxlength: 60 },
    address: { type: String, trim: true, default: '', maxlength: 200 },
    phone: { type: String, trim: true, default: '', maxlength: 30 },
    capacityTons: { type: Number, required: true, min: 0 },
    availableTons: { type: Number, required: true, min: 0 },
    temperatureMin: { type: Number, default: -2 },
    temperatureMax: { type: Number, default: 4 },
    types: { type: [String], default: [] },
    pricePerTonDay: { type: Number, required: true, min: 0 },
    features: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ColdStorage', coldStorageSchema);
