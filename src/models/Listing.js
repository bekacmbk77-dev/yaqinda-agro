// ============================================================
// LISTING MODELI — Ko'chatlar va mahsulotlar bozori (e'lonlar)
// Foydalanuvchilar ko'chat yoki agro-mahsulotlarini sotuvga qo'yadi.
// ============================================================
const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    // E'lon egasi (sotuvchi)
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, "Sotuvchi ko'rsatilishi shart"],
      index: true,
    },

    // E'lon sarlavhasi
    title: {
      type: String,
      required: [true, 'Sarlavha kiritilishi shart'],
      trim: true,
    },

    // Batafsil tavsif
    description: {
      type: String,
      trim: true,
      default: '',
    },

    // Kategoriya — bozorda filtrlash uchun (ro'yxati admin sozlamalarida)
    category: {
      type: String,
      required: [true, 'Kategoriya kiritilishi shart'],
      trim: true,
    },

    // Narx (1 birlik uchun, so'mda)
    price: {
      type: Number,
      required: [true, 'Narx kiritilishi shart'],
      min: [0, "Narx manfiy bo'lishi mumkin emas"],
    },

    // O'lchov birligi
    unit: {
      type: String,
      enum: ['dona', 'kg', 'litr', 'qop', 'tonna'],
      default: 'dona',
    },

    // Sotuvga qo'yilgan miqdor
    quantity: {
      type: Number,
      required: [true, 'Miqdor kiritilishi shart'],
      min: [0, "Miqdor manfiy bo'lishi mumkin emas"],
    },

    // Hudud — e'lonlarni viloyat va tuman bo'yicha filtrlash uchun
    region: {
      type: String,
      required: [true, 'Viloyat kiritilishi shart'],
      trim: true,
    },
    district: {
      type: String,
      required: [true, 'Tuman kiritilishi shart'],
      trim: true,
    },

    // Asosiy rasm (yuklangan fayl yo'li yoki tashqi havola)
    image: {
      type: String,
      default: '',
    },

    // Qo'shimcha rasmlar ro'yxati (eski yozuvlar bilan moslik uchun)
    images: {
      type: [String],
      default: [],
    },

    // E'lon holati (moderatsiya): pending — tekshiruvda, approved — tasdiqlangan, rejected — rad etilgan
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'rejected'],
        message: "Holat 'pending', 'approved' yoki 'rejected' bo'lishi mumkin",
      },
      default: 'pending',
      index: true,
    },

    // Admin rad etish sababi (ixtiyoriy)
    rejectReason: {
      type: String,
      trim: true,
      default: '',
    },

    // VIP / TOP e'lon (admin belgilaydi)
    isVip: {
      type: Boolean,
      default: false,
      index: true,
    },

    // E'lon necha marta ko'rilgani
    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Ombor bilan bog'lanish (ixtiyoriy).
    // E'londan sotilganda ombor qoldig'ini kamaytirish uchun ishlatiladi.
    inventoryItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Inventory',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Bozorda asosiy filtr: hudud + kategoriya + tasdiqlangan holat
listingSchema.index({ region: 1, district: 1, category: 1, status: 1 });

// Sarlavha va tavsif bo'yicha matnli qidiruv
listingSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Listing', listingSchema);
