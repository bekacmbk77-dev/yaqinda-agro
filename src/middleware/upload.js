// ============================================================
// RASM YUKLASH — multer orqali "uploads/" papkasiga saqlash
// ============================================================
const fs = require('fs');
const path = require('path');
const multer = require('multer');

// uploads papkasi loyiha ildizida bo'ladi
const uploadDir = path.join(__dirname, '..', '..', 'uploads');

// Papka mavjud bo'lmasa, avtomatik yaratamiz
fs.mkdirSync(uploadDir, { recursive: true });

// Fayl nomi: tasodifiy + asl kengaytma (bir xil nomlar ustma-ust tushmasligi uchun)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `listing-${unique}${ext}`);
  },
});

// Faqat rasm fayllarini qabul qilamiz
const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    return cb(null, true);
  }
  return cb(new Error("Faqat rasm fayllarini yuklash mumkin (jpg, png, webp, gif)"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

module.exports = { upload, uploadDir };
