// ============================================================
// AUTH CONTROLLER — Ro'yxatdan o'tish va tizimga kirish
// ============================================================
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const handleError = require('../utils/handleError');
const logActivity = require('../utils/logActivity');
const seedAdmin = require('../utils/seedAdmin');

// Maxfiy admin kirish kodi (katta-kichik harf farq qilmaydi)
const ADMIN_SECRET_CODE = 'BEKA';

// JWT token yaratish
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register — Yangi foydalanuvchini ro'yxatdan o'tkazish
const register = async (req, res) => {
  try {
    const { fullName, phone, password, region, district } = req.body;

    // Oddiy foydalanuvchi ro'yxatdan o'tishda faqat shu rollarni tanlay oladi.
    // 'admin' roli faqat server orqali (seed yoki boshqa admin) beriladi.
    const allowedRoles = ['fermer', 'pitomnik', 'xaridor'];
    const role = allowedRoles.includes(req.body.role) ? req.body.role : 'fermer';

    // Majburiy maydonlarni tekshirish
    if (!phone || !password || !region || !district) {
      return res.status(400).json({
        ok: false,
        message: "Telefon raqam, parol, viloyat va tuman kiritilishi shart",
      });
    }

    // Telefon raqam bandligini tekshirish
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({
        ok: false,
        message: "Bu telefon raqam allaqachon ro'yxatdan o'tgan. Tizimga kiring",
      });
    }

    // Foydalanuvchini yaratish (parol User modelida avtomatik xeshlanadi)
    const user = await User.create({
      fullName,
      phone,
      password,
      role,
      region,
      district,
    });

    // Token yaratib, foydalanuvchi ma'lumotlari bilan qaytaramiz
    const token = generateToken(user);

    logActivity('user_register', `Yangi foydalanuvchi: ${user.fullName || user.phone} (${role})`, user);

    return res.status(201).json({
      ok: true,
      message: "Ro'yxatdan muvaffaqiyatli o'tdingiz",
      token,
      user,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/auth/login — Telefon raqam va parol orqali tizimga kirish
const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        ok: false,
        message: 'Telefon raqam va parol kiritilishi shart',
      });
    }

    // Parol bazada select: false bo'lgani uchun uni alohida so'raymiz
    const user = await User.findOne({ phone }).select('+password');

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: "Telefon raqam yoki parol noto'g'ri",
      });
    }

    // Kiritilgan parolni bazadagi xesh bilan solishtirish
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        message: "Telefon raqam yoki parol noto'g'ri",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        ok: false,
        message: "Hisobingiz bloklangan. Administrator bilan bog'laning",
      });
    }

    const token = generateToken(user);

    // Javobda parol chiqmasligi uchun toJSON ishlatamiz
    return res.json({
      ok: true,
      message: 'Tizimga muvaffaqiyatli kirdingiz',
      token,
      user: user.toJSON(),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/auth/admin-secret — Maxfiy kod orqali Super Admin kirishi
const adminSecretLogin = async (req, res) => {
  try {
    const secretCode = typeof req.body?.secretCode === 'string' ? req.body.secretCode.trim() : '';

    if (!secretCode || secretCode.toUpperCase() !== ADMIN_SECRET_CODE) {
      return res.status(401).json({
        ok: false,
        message: "Maxfiy kod noto'g'ri",
      });
    }

    // Bazadagi Super Admin akkauntini topamiz (bo'lmasa avtomatik yaratamiz)
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      admin = await seedAdmin();
    }

    if (!admin) {
      return res.status(500).json({
        ok: false,
        message: 'Admin akkaunti topilmadi',
      });
    }

    if (!admin.isActive) {
      admin.isActive = true;
      await admin.save();
    }

    const token = generateToken(admin);
    logActivity('admin_secret_login', 'Maxfiy kod orqali admin panelga kirdi', admin);

    return res.json({
      ok: true,
      message: 'Admin sifatida tizimga kirdingiz',
      token,
      user: admin.toJSON(),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = { register, login, adminSecretLogin };
