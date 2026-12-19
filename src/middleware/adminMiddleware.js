// ============================================================
// ADMIN MIDDLEWARE — Faqat admin rolidagi foydalanuvchini o'tkazadi
// Ishlatishdan oldin protect middleware chaqirilishi kerak.
// ============================================================
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      ok: false,
      message: "Bu bo'limga faqat admin kira oladi",
    });
  }
  next();
};

module.exports = { adminOnly };
