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
const extraRoutes = require('./routes/extraRoutes');
const ecosystemRoutes = require('./routes/ecosystemRoutes');
const newModulesRoutes = require('./routes/newModulesRoutes');
const userRoutes = require('./routes/userRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const { getSiteSettings } = require('./models/SiteSetting');
const seedAdmin = require('./utils/seedAdmin');
const seedUzbekistan = require('./seed/seedUzbekistan');
const Listing = require('./models/Listing');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middleware ---

// CORS — barcha tashqi domenlarga ruxsat (yaqinda-agro.vercel.app, boshqa .vercel.app, lokal)
// Auth Bearer token (Authorization header) orqali ishlaydi, cookie ishlatilmaydi.
app.use(
  cors({
    origin: '*',
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);

// Barcha OPTIONS (preflight) so'rovlariga 204 javob
app.options('*', cors());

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
app.use('/api', extraRoutes);
app.use('/api', ecosystemRoutes);
app.use('/api', newModulesRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);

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

  // Baza bo'sh bo'lsa (5 tadan kam e'lon), demo bazani bir marta to'ldiramiz
  try {
    const listingCount = await Listing.countDocuments();
    if (listingCount < 5) {
      await seedUzbekistan();
    }
  } catch (error) {
    console.error('Demo seed xatosi:', error.message);
  }

  app.listen(PORT, () => {
    console.log(`Server ${PORT}-portda ishlayapti`);
  });
});
