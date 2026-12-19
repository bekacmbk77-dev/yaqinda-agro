// ============================================================
// ESCROW TRANSACTION MODELI — Xavfsiz savdo (kafolat) tizimi
// Holatlar: payment_frozen -> in_transit -> received
// ============================================================
const mongoose = require('mongoose');

const historySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['payment_frozen', 'in_transit', 'received', 'cancelled'],
      required: true,
    },
    at: { type: Date, default: Date.now },
    note: { type: String, trim: true, default: '', maxlength: 300 },
  },
  { _id: false }
);

const escrowTransactionSchema = new mongoose.Schema(
  {
    escrowId: { type: String, required: true, unique: true, index: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', default: null },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    quantity: { type: Number, required: true, min: 1 },
    unit: { type: String, trim: true, default: 'dona', maxlength: 20 },
    unitPrice: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['payment_frozen', 'in_transit', 'received', 'cancelled'],
      default: 'payment_frozen',
      index: true,
    },
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EscrowTransaction', escrowTransactionSchema);
