// ============================================================
// COMMUNITY POST MODELI — Dehqonlar Maslahatxonasi (savol-javob)
// ============================================================
const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const communityPostSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, trim: true, default: 'Umumiy' },
    answers: [answerSchema],
  },
  { timestamps: true }
);

communityPostSchema.index({ createdAt: -1 });

module.exports = mongoose.model('CommunityPost', communityPostSchema);
