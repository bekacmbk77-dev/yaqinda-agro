// ============================================================
// AUTH MIDDLEWARE — JWT token orqali foydalanuvchini tekshirish
// Himoyalangan marshrutlar oldidan ishlatiladi.
// ============================================================
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// So'rovdagi "Authorization: Bearer <token>" sarlavhasidan tokenni ajratib olish
const getTokenFromHeader = (req) => {
  const header = req.headers.authorization || '';

  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }

  return null;
};

// Himoyalangan sahifalarga ruxsat berish
const protect = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      return res.status(401).json({
        ok: false,
        message: "Ruxsat berilmadi. Avval tizimga kiring (token yuborilmadi)",
      });
    }

    // Tokenni tekshirish va ichidagi ma'lumotni olish
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        ok: false,
        message: "Token yaroqsiz yoki muddati tugagan. Qaytadan tizimga kiring",
      });
    }

    // Token ichidagi id bo'yicha foydalanuvchini bazadan topish
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: "Bu tokenga tegishli foydalanuvchi topilmadi",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        ok: false,
        message: "Hisobingiz bloklangan. Administrator bilan bog'laning",
      });
    }

    // Foydalanuvchini keyingi controller'lar uchun so'rovga biriktiramiz
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware xatosi:', error.message);
    return res.status(500).json({
      ok: false,
      message: 'Serverda ichki xato yuz berdi',
    });
  }
};

// Rol bo'yicha ruxsat berish (masalan: faqat fermer va pitomnik)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        ok: false,
        message: `Bu amalni bajarish uchun ruxsatingiz yo'q. Kerakli rol: ${roles.join(', ')}`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
