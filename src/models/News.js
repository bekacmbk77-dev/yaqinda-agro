// ============================================================
// NEWS MODELI — Agro-yangiliklar va subsidiyalar blogi
// ============================================================
const mongoose = require('mongoose');

const NEWS_CATEGORIES = ['Yangilik', 'Subsidiya', 'Yashil Makon', 'Eksport'];

const newsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    summary: { type: String, trim: true, default: '', maxlength: 500 },
    content: { type: String, trim: true, default: '', maxlength: 10000 },
    category: {
      type: String,
      enum: NEWS_CATEGORIES,
      default: 'Yangilik',
      index: true,
    },
    image: { type: String, trim: true, default: '' },
    views: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('News', newsSchema);
module.exports.NEWS_CATEGORIES = NEWS_CATEGORIES;