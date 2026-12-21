// ============================================================
// USER MODELI — Foydalanuvchilar (fermer, pitomnik, xaridor)
// Ro'yxatdan o'tish va kirish telefon raqam + parol orqali bo'ladi.
// ============================================================
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // To'liq ism (ixtiyoriy, lekin e'lonlarda ko'rsatish uchun tavsiya etiladi)
    fullName: {
      type: String,
      trim: true,
      default: '',
    },

    // Telefon raqam — kirish uchun asosiy identifikator.
    // Format: +998901234567 (faqat O'zbekiston raqamlari)
    phone: {
      type: String,
      required: [true, 'Telefon raqam kiritilishi shart'],
      unique: true,
      trim: true,
      match: [/^\+998\d{9}$/, "Telefon raqam +998XXXXXXXXX ko'rinishida bo'lishi kerak"],
    },

    // Parol — bazada xeshlangan (bcrypt) holda saqlanadi.
    // select: false — oddiy so'rovlarda parol javobga chiqmaydi
    password: {
      type: String,
      required: [true, 'Parol kiritilishi shart'],
      minlength: [6, "Parol kamida 6 belgidan iborat bo'lishi kerak"],
      select: false,
    },

    // Rol — foydalanuvchining tizimdagi vazifasi
    role: {
      type: String,
      enum: {
        values: ['fermer', 'pitomnik', 'xaridor', 'admin'],
        message: "Rol faqat 'fermer', 'pitomnik', 'xaridor' yoki 'admin' bo'lishi mumkin",
      },
      default: 'fermer',
    },

    // Viloyat va tuman — e'lonlarni hudud bo'yicha filtrlash uchun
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

    // Hisob holati (kelajakda foydalanuvchini bloklash uchun)
    isActive: {
      type: Boolean,
      default: true,
    },

    // "Yashil Makon" — foydalanuvchi ekkan daraxtlar soni
    treesPlanted: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Saqlangan (sevimli) e'lonlar
    favorites: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Listing',
      },
    ],

    // Telegram bildirishnomalar uchun chat ID (ixtiyoriy)
    telegramId: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    // createdAt va updatedAt maydonlari avtomatik qo'shiladi
    timestamps: true,
  }
);

// Parolni saqlashdan oldin xeshlash
userSchema.pre('save', async function () {
  // Parol o'zgarmagan bo'lsa, qayta xeshlash shart emas
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Kirishda kiritilgan parolni bazadagi xesh bilan solishtirish
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Javoblarda parol va __v maydonlarini olib tashlash
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
