// ============================================================
// INVENTORY MODELI — Ko'chatlar, urug'lar, o'g'it va dorilar ombori
// Fermer yoki pitomnik egasi o'z omborini shu model orqali boshqaradi.
// ============================================================
const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    // Ombor egasi — fermer yoki pitomnik foydalanuvchisi
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, "Ombor egasi ko'rsatilishi shart"],
      index: true,
    },

    // Mahsulot turi (kategoriya)
    type: {
      type: String,
      enum: {
        values: ['kochat', 'urug', 'ogit', 'dori'],
        message: "Tur faqat 'kochat', 'urug', 'ogit' yoki 'dori' bo'lishi mumkin",
      },
      required: [true, 'Mahsulot turi kiritilishi shart'],
    },

    // Nomi (masalan: "Olma ko'chati — Golden Delicious")
    name: {
      type: String,
      required: [true, 'Mahsulot nomi kiritilishi shart'],
      trim: true,
    },

    // O'lchov birligi
    unit: {
      type: String,
      enum: ['dona', 'kg', 'litr', 'qop', 'tonna'],
      default: 'dona',
    },

    // Ombor qoldig'i (stock)
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, "Qoldiq manfiy bo'lishi mumkin emas"],
    },

    // Sotuv narxi (1 birlik uchun, so'mda)
    price: {
      type: Number,
      required: [true, 'Narx kiritilishi shart'],
      min: [0, "Narx manfiy bo'lishi mumkin emas"],
    },

    // Ogohlantirish chegarasi: qoldiq shu songa yetsa "kam qoldi" hisoblanadi
    minStock: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Qo'shimcha izoh
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    // Virtual maydonlar JSON va oddiy obyektga aylantirishda ham chiqadi
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Qoldiqning umumiy qiymati (so'mda)
inventorySchema.virtual('totalValue').get(function () {
  return this.stock * this.price;
});

// Qoldiq kamayib qolganini tekshirish
inventorySchema.virtual('isLowStock').get(function () {
  return this.minStock > 0 && this.stock <= this.minStock;
});

// Bitta foydalanuvchi omborida bir xil nomdagi mahsulot takrorlanmasin
inventorySchema.index({ owner: 1, name: 1 }, { unique: true });

// Ombor qoldig'ini kirim/chiqim qilish uchun yordamchi metod.
// quantity > 0 — kirim, quantity < 0 — chiqim
inventorySchema.methods.changeStock = function (quantity) {
  const newStock = this.stock + quantity;

  if (newStock < 0) {
    throw new Error("Omborda yetarli qoldiq yo'q");
  }

  this.stock = newStock;
  return this.save();
};

module.exports = mongoose.model('Inventory', inventorySchema);
