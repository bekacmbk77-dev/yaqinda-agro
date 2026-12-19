// ============================================================
// YUKLANGAN RASMNI O'CHIRISH — serverdagi "uploads/" faylini olib tashlaydi
// ============================================================
const fs = require('fs');
const path = require('path');

const UPLOADS_PREFIX = '/uploads/';

const deleteUploadedFile = (imagePath) => {
  if (!imagePath || !String(imagePath).startsWith(UPLOADS_PREFIX)) return;
  const fileName = path.basename(imagePath);
  const fullPath = path.join(__dirname, '..', '..', 'uploads', fileName);
  fs.promises.unlink(fullPath).catch(() => {
    // Fayl allaqachon o'chirilgan yoki mavjud emas — e'tiborsiz qoldiramiz
  });
};

module.exports = deleteUploadedFile;
