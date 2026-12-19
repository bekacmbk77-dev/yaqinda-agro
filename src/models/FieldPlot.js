// ============================================================
// FIELD PLOT MODELI — Interaktiv dala maydoni o'lchagichi
// ============================================================
const mongoose = require('mongoose');

const pointSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false }
);

const fieldPlotSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    region: { type: String, trim: true, default: '', maxlength: 60 },
    district: { type: String, trim: true, default: '', maxlength: 60 },
    points: { type: [pointSchema], default: [] },
    areaSqm: { type: Number, default: 0 },
    areaSotix: { type: Number, default: 0 },
    areaHectare: { type: Number, default: 0 },
    rowSpacing: { type: Number, default: 5 },
    plantSpacing: { type: Number, default: 5 },
    treeCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('FieldPlot', fieldPlotSchema);
