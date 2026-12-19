// ============================================================
// XATOLARNI FOYDALANUVCHIGA TUSHUNARLI JSON KO'RINISHIDA QAYTARISH
// Har bir controller'ning catch blokida chaqiriladi.
// ============================================================
const handleError = (res, error) => {
  // Mongoose validatsiya xatosi (majburiy maydon, enum, min va hokazo)
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message);
    return res.status(400).json({
      ok: false,
      message: messages.join('. '),
    });
  }

  // Noto'g'ri ID formati (masalan, ObjectId o'rniga "abc" yuborilgan)
  if (error.name === 'CastError') {
    return res.status(400).json({
      ok: false,
      message: "Noto'g'ri ID formati yuborildi",
    });
  }

  // Unikal maydon takrorlanishi (masalan, telefon raqam allaqachon ro'yxatda)
  if (error.code === 11000) {
    return res.status(400).json({
      ok: false,
      message: "Bunday ma'lumot allaqachon mavjud. Boshqa nom yoki qiymat bilan urinib ko'ring",
    });
  }

  // Kutilmagan xato — konsolga yozamiz, foydalanuvchiga umumiy xabar qaytaramiz
  console.error('Kutilmagan xato:', error);
  return res.status(500).json({
    ok: false,
    message: 'Serverda ichki xato yuz berdi. Keyinroq qayta urinib ko\'ring',
  });
};

module.exports = handleError;
