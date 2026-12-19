// ============================================================
// ACTIVITY LOG MODELI — Saytdagi muhim harakatlar jurnali
// ============================================================
const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    // Harakat turi: register, listing_create, listing_approve, settings_update va hokazo
    action: { type: String, required: true, trim: true, index: true },

    // Harakat haqida qisqa tafsilot
    details: { type: String, trim: true, default: '' },

    // Harakatni bajargan foydalanuvchi (bo'lmasa — tizim)
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    actorName: { type: String, trim: true, default: 'Tizim' },
  },
  { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
