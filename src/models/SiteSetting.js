// ============================================================
// SITE SETTING MODELI — Saytning yagona (singleton) sozlamalari
// Admin panel orqali jonli boshqariladi.
// ============================================================
const mongoose = require('mongoose');

// Standart kategoriyalar (bozor uchun)
const DEFAULT_CATEGORIES = [
  { value: 'kochat', label: "Ko'chat" },
  { value: 'urug', label: "Urug'" },
  { value: 'ogit', label: "O'g'it" },
  { value: 'dori', label: 'Dori' },
  { value: 'agro-mahsulot', label: 'Agro-mahsulot' },
];

const siteSettingSchema = new mongoose.Schema(
  {
    // Bitta asosiy hujjat uchun kalit
    key: { type: String, default: 'main', unique: true },

    siteName: { type: String, trim: true, default: 'Yaqinda' },
    bannerTitle: {
      type: String,
      trim: true,
      default: "Ko'chatlar bozori — yashil makon sari birinchi qadam",
    },
    bannerSubtitle: {
      type: String,
      trim: true,
      default:
        "Fermerlar, pitomniklar va xaridorlar uchun bitta joy. Ko'chat, urug', o'g'it va agro-mahsulotlarni toping.",
    },
    announcementText: { type: String, trim: true, default: '' },
    maintenanceMode: { type: Boolean, default: false },
    autoApproveListings: { type: Boolean, default: false },
    categories: {
      type: [
        {
          value: { type: String, required: true, trim: true },
          label: { type: String, required: true, trim: true },
        },
      ],
      default: DEFAULT_CATEGORIES,
    },
  },
  { timestamps: true }
);

const SiteSetting = mongoose.model('SiteSetting', siteSettingSchema);

// Asosiy sozlamani olish (bo'lmasa yaratadi)
const getSiteSettings = async () => {
  let settings = await SiteSetting.findOne({ key: 'main' });
  if (!settings) {
    settings = await SiteSetting.create({ key: 'main' });
  }
  return settings;
};

module.exports = SiteSetting;
module.exports.getSiteSettings = getSiteSettings;
module.exports.DEFAULT_CATEGORIES = DEFAULT_CATEGORIES;
