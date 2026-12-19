// ============================================================
// FINANCE MODELI — Kirim-chiqim va moliya daftari
// Kundalik xarajatlar, daromadlar va nasiya/qarz yozuvlari shu yerda.
// ============================================================
const mongoose = require('mongoose');

const financeSchema = new mongoose.Schema(
  {
    // Daftar egasi — fermer yoki pitomnik foydalanuvchisi
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, "Daftar egasi ko'rsatilishi shart"],
      index: true,
    },

    // Yozuv turi: xarajat yoki daromad
    type: {
      type: String,
      enum: {
        values: ['xarajat', 'daromad'],
        message: "Tur faqat 'xarajat' yoki 'daromad' bo'lishi mumkin",
      },
      required: [true, 'Yozuv turi kiritilishi shart'],
    },

    // Xarajat yoki daromad kategoriyasi
    category: {
      type: String,
      enum: {
        values: [
          'ishchi kuchi',
          "yoqilg'i",
          "o'g'it",
          'dori',
          "ko'chat",
          "urug'",
          'sotuv',
          'boshqa',
        ],
        message: "Kategoriya ro'yxatdagi qiymatlardan biri bo'lishi kerak",
      },
      default: 'boshqa',
    },

    // Summa (so'mda)
    amount: {
      type: Number,
      required: [true, 'Summa kiritilishi shart'],
      min: [0, "Summa manfiy bo'lishi mumkin emas"],
    },

    // Yozuv sanasi (kundalik hisob-kitob uchun)
    date: {
      type: Date,
      default: Date.now,
    },

    // Izoh (masalan: "3 ishchiga kunlik haq")
    description: {
      type: String,
      trim: true,
      default: '',
    },

    // To'lov turi: naqd, karta yoki nasiya (qarz)
    paymentType: {
      type: String,
      enum: {
        values: ['naqd', 'karta', 'nasiya'],
        message: "To'lov turi 'naqd', 'karta' yoki 'nasiya' bo'lishi mumkin",
      },
      default: 'naqd',
    },

    // --- Qarz daftari maydonlari (paymentType === 'nasiya' bo'lganda) ---

    // Qarshi tomon: qarz bergan yoki qarz olgan shaxsning ismi
    counterparty: {
      type: String,
      trim: true,
      default: '',
    },

    // Hozirgacha to'langan summa
    paidAmount: {
      type: Number,
      default: 0,
      min: [0, "To'langan summa manfiy bo'lishi mumkin emas"],
    },

    // Qarzni qaytarish muddati
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Saqlashdan oldin tekshirishlar
financeSchema.pre('validate', function () {
  // To'langan summa umumiy summadan oshmasligi kerak
  if (this.paidAmount > this.amount) {
    this.invalidate('paidAmount', "To'langan summa umumiy summadan oshmasligi kerak");
  }

  // Naqd yoki karta orqali to'lov to'liq to'langan hisoblanadi
  if (this.paymentType !== 'nasiya') {
    this.paidAmount = this.amount;
  }
});

// Qolgan qarz summasi
financeSchema.virtual('remaining').get(function () {
  return Math.max(this.amount - this.paidAmount, 0);
});

// Qarz to'liq to'langanmi
financeSchema.virtual('isSettled').get(function () {
  return this.paidAmount >= this.amount;
});

// Hisobotlar uchun tez qidiruv indekslari
financeSchema.index({ owner: 1, date: -1 });
financeSchema.index({ owner: 1, paymentType: 1 });

// Qarzga qisman yoki to'liq to'lov qo'shish
financeSchema.methods.addPayment = function (sum) {
  if (this.paymentType !== 'nasiya') {
    throw new Error("Faqat nasiya yozuviga to'lov qo'shish mumkin");
  }

  if (sum <= 0) {
    throw new Error("To'lov summasi noldan katta bo'lishi kerak");
  }

  if (this.paidAmount + sum > this.amount) {
    throw new Error("To'lov summasi qolgan qarzdan oshib ketdi");
  }

  this.paidAmount += sum;
  return this.save();
};

module.exports = mongoose.model('Finance', financeSchema);
