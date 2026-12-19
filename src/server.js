// ============================================================
// YAQINDA BACKEND — Asosiy server fayli
// Express, CORS, dotenv, MongoDB ulanishi va barcha marshrutlar.
// ============================================================
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/db');

// Marshrutlar
const authRoutes = require('./routes/authRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const financeRoutes = require('./routes/financeRoutes');
const listingRoutes = require('./routes/listingRoutes');
const aiRoutes = require('./routes/aiRoutes');
const adminRoutes = require('./routes/adminRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const weatherRoutes = require('./routes/weatherRoutes');
const { getSiteSettings } = require('./models/SiteSetting');
const seedAdmin = require('./utils/seedAdmin');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---

// CORS — lokal va ruxsat etilgan domenlardan so'rovlarni qabul qilish
// Ruxsat etilgan domenlar .env dagi CLIENT_URLS (yoki CLIENT_URL) da vergul bilan yoziladi.
// Masalan: CLIENT_URLS=https://yaqinda.uz,https://www.yaqinda.uz
// CORS_ALLOW_ALL=true bo'lsa, barcha domenlarga ruxsat beriladi.
// Lokal manzillar (localhost, 127.0.0.1) va brauzersiz so'rovlar doim ruxsat etiladi.
const envOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || '')
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const localOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

app.use(
  cors({
    origin: (origin, callback) => {
      // Brauzersiz so'rovlar (mobil ilova, curl, server-server) uchun Origin bo'lmaydi
      if (!origin) return callback(null, true);
      if (localOriginPattern.test(origin)) return callback(null, true);
      if (process.env.CORS_ALLOW_ALL === 'true') return callback(null, true);
      if (envOrigins.includes(origin.replace(/\/+$/, ''))) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// JSON so'rov tanasini o'qish
app.use(express.json());

// So'rovlar jurnalini konsolga chiqarish
app.use(morgan('dev'));

// Yuklangan rasmlarni statik (public) qilib ochish: /uploads/...
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// --- Marshrutlar ---

// Server tirikligini tekshirish (Render health check)
app.get('/', (req, res) => {
  res.json({ ok: true, message: 'Yaqinda API ishlamoqda' });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Yaqinda API ishlamoqda' });
});

app.use('/api/auth', authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/weather', weatherRoutes);

// --- Xatolarni ushlash ---

// 404 — mavjud bo'lmagan manzil
app.use((req, res) => {
  res.status(404).json({ ok: false, message: 'Bunday manzil topilmadi' });
});

// Kutilmagan xatolar uchun umumiy ushlagich
app.use((err, req, res, next) => {
  console.error('Server xatosi:', err.message);

  // Rasm yuklashdagi xatolar (juda katta fayl va hokazo)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      ok: false,
      message: "Rasm hajmi 5 MB dan oshmasligi kerak",
    });
  }

  res.status(err.statusCode || 500).json({
    ok: false,
    message: err.message || 'Serverda ichki xato yuz berdi',
  });
});

// --- Serverni ishga tushirish ---

// Avval bazaga ulanamiz, keyin so'rovlarni qabul qilamiz
connectDB().then(async () => {
  // Admin bo'lmasa, avtomatik Super Admin akkauntini yaratamiz
  await seedAdmin();
  // Sayt sozlamalari hujjati mavjudligini ta'minlaymiz
  await getSiteSettings();

  app.listen(PORT, () => {
    console.log(`Server ${PORT}-portda ishlayapti`);
  });
});
