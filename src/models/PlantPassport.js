// ============================================================
// PLANT PASSPORT MODELI — QR-kodli "Ko'chat Pasporti"
// ============================================================
const mongoose = require('mongoose');

const plantPassportSchema = new mongoose.Schema(
  {
    passportId: { type: String, required: true, unique: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    variety: { type: String, required: true, trim: true, maxlength: 100 },
    quantity: { type: Number, required: true, min: 1 },
    region: { type: String, required: true, trim: true, maxlength: 60 },
    district: { type: String, trim: true, default: '', maxlength: 60 },
    plantedDate: { type: Date, required: true },
    notes: { type: String, trim: true, default: '', maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlantPassport', plantPassportSchema);
