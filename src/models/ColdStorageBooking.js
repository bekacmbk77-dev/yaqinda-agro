// ============================================================
// COLD STORAGE BOOKING MODELI — Ombor ijarasi bronlari
// ============================================================
const mongoose = require('mongoose');

const coldStorageBookingSchema = new mongoose.Schema(
  {
    storage: { type: mongoose.Schema.Types.ObjectId, ref: 'ColdStorage', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tons: { type: Number, required: true, min: 1 },
    days: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ColdStorageBooking', coldStorageBookingSchema);
