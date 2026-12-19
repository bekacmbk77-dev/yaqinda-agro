// ============================================================
// AUCTION LOT MODELI — Onlayn auksion (jonli savdo)
// ============================================================
const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    bidder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bidderName: { type: String, trim: true, default: '' },
    amount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const auctionLotSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    sellerName: { type: String, trim: true, default: 'Yaqinda Auksion' },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, default: '', maxlength: 1500 },
    region: { type: String, trim: true, default: '', maxlength: 60 },
    district: { type: String, trim: true, default: '', maxlength: 60 },
    unit: { type: String, trim: true, default: 'dona', maxlength: 20 },
    quantity: { type: Number, default: 0, min: 0 },
    image: { type: String, trim: true, default: '' },
    startingPrice: { type: Number, required: true, min: 0 },
    currentPrice: { type: Number, required: true, min: 0 },
    minIncrement: { type: Number, required: true, min: 1 },
    endsAt: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['active', 'ended', 'cancelled'],
      default: 'active',
      index: true,
    },
    bids: { type: [bidSchema], default: [] },
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    winnerName: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

auctionLotSchema.index({ status: 1, endsAt: 1 });

module.exports = mongoose.model('AuctionLot', auctionLotSchema);
