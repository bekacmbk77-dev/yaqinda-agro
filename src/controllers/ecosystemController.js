// ============================================================
// ECOSYSTEM CONTROLLER — 8 ta yangi professional modul:
// Ko'chat pasporti, dala o'lchagich, subsidiyalar, auksion,
// sovutkich omborlar, tuproq tahlili, akademiya va escrow.
// ============================================================
const crypto = require('crypto');
const User = require('../models/User');
const Listing = require('../models/Listing');
const PlantPassport = require('../models/PlantPassport');
const FieldPlot = require('../models/FieldPlot');
const AuctionLot = require('../models/AuctionLot');
const ColdStorage = require('../models/ColdStorage');
const ColdStorageBooking = require('../models/ColdStorageBooking');
const Certificate = require('../models/Certificate');
const EscrowTransaction = require('../models/EscrowTransaction');
const handleError = require('../utils/handleError');
const { notifyAdmin } = require('../utils/telegram');
const { notifyUser } = require('../utils/notify');
const {
  REGION_DISTRICTS,
  SOIL_TYPES,
  REGION_SOIL,
  DISTRICT_SOIL_OVERRIDES,
  SUBSIDY_PROGRAMS,
  ACADEMY_LESSONS,
  ACADEMY_VIDEOS,
  ACADEMY_QUIZ,
  COLD_STORAGE_SEED,
  AUCTION_SEED,
} = require('../utils/ecosystemData');

const makeCode = (prefix, digits = 6) => {
  const bytes = crypto.randomBytes(digits);
  let code = '';
  for (let i = 0; i < digits; i += 1) code += (bytes[i] % 10).toString();
  return `${prefix}-${code}`;
};

const makePassportId = () => {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `YQ-PP-${year}-${random}`;
};

// ============================================================
// 1. KO'CHAT PASPORTI
// ============================================================

// POST /api/passports
const createPassport = async (req, res) => {
  try {
    const variety = typeof req.body?.variety === 'string' ? req.body.variety.trim() : '';
    const quantity = Number(req.body?.quantity);
    const region = typeof req.body?.region === 'string' ? req.body.region.trim() : '';
    const district = typeof req.body?.district === 'string' ? req.body.district.trim() : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim().slice(0, 500) : '';
    const plantedDateRaw = req.body?.plantedDate;

    if (!variety) {
      return res.status(400).json({ ok: false, message: "Ko'chat navi kiritilishi shart" });
    }
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 10000000) {
      return res.status(400).json({ ok: false, message: "Ko'chat soni 1 dan katta bo'lishi kerak" });
    }
    if (!region) {
      return res.status(400).json({ ok: false, message: 'Viloyat tanlanishi shart' });
    }
    const plantedDate = new Date(plantedDateRaw);
    if (Number.isNaN(plantedDate.getTime())) {
      return res.status(400).json({ ok: false, message: "Ekilgan sana noto'g'ri kiritildi" });
    }
    if (plantedDate.getTime() > Date.now() + 24 * 60 * 60 * 1000) {
      return res.status(400).json({ ok: false, message: 'Ekilgan sana kelajakda bo\'lishi mumkin emas' });
    }

    let passport = null;
    for (let attempt = 0; attempt < 5 && !passport; attempt += 1) {
      try {
        passport = await PlantPassport.create({
          passportId: makePassportId(),
          owner: req.user._id,
          variety: variety.slice(0, 100),
          quantity: Math.round(quantity),
          region: region.slice(0, 60),
          district: district.slice(0, 60),
          plantedDate,
          notes,
        });
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
    }
    if (!passport) {
      return res.status(500).json({ ok: false, message: 'Pasport ID yaratilmadi. Qayta urinib ko\'ring' });
    }

    return res.status(201).json({
      ok: true,
      message: "Ko'chat pasporti yaratildi",
      passport,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/passports/my
const getMyPassports = async (req, res) => {
  try {
    const passports = await PlantPassport.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ ok: true, count: passports.length, passports });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/passports/:passportId
const getPassportById = async (req, res) => {
  try {
    const code = String(req.params.passportId || '').trim().toUpperCase();
    const passport = await PlantPassport.findOne({ passportId: code }).populate(
      'owner',
      'fullName role region district'
    );
    if (!passport) {
      return res.status(404).json({ ok: false, message: 'Pasport topilmadi' });
    }
    return res.json({ ok: true, passport });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// 2. DALA MAYDONI O'LCHAGICH
// ============================================================

// Sferik ko'pburchak maydonini hisoblash (kvadrat metr)
const calculatePolygonArea = (points) => {
  if (!Array.isArray(points) || points.length < 3) return 0;
  const R = 6378137;
  const toRad = (deg) => (deg * Math.PI) / 180;
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    sum +=
      toRad(p2.lng - p1.lng) *
      (2 + Math.sin(toRad(p1.lat)) + Math.sin(toRad(p2.lat)));
  }
  return Math.abs((sum * R * R) / 2);
};

// POST /api/fields
const createField = async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const region = typeof req.body?.region === 'string' ? req.body.region.trim() : '';
    const district = typeof req.body?.district === 'string' ? req.body.district.trim() : '';
    const rawPoints = Array.isArray(req.body?.points) ? req.body.points : [];
    const rowSpacing = Number(req.body?.rowSpacing ?? 5);
    const plantSpacing = Number(req.body?.plantSpacing ?? 5);

    if (!name) {
      return res.status(400).json({ ok: false, message: 'Maydon nomi kiritilishi shart' });
    }
    if (rawPoints.length < 3) {
      return res.status(400).json({ ok: false, message: 'Kamida 3 ta nuqta belgilang' });
    }
    if (rawPoints.length > 500) {
      return res.status(400).json({ ok: false, message: 'Nuqtalar soni 500 tadan oshmasligi kerak' });
    }

    const points = [];
    for (const p of rawPoints) {
      const lat = Number(p?.lat);
      const lng = Number(p?.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return res.status(400).json({ ok: false, message: "Noto'g'ri koordinata kiritildi" });
      }
      points.push({ lat, lng });
    }

    if (!Number.isFinite(rowSpacing) || rowSpacing <= 0 || rowSpacing > 50) {
      return res.status(400).json({ ok: false, message: "Qator orasidagi masofa 0.1–50 m bo'lishi kerak" });
    }
    if (!Number.isFinite(plantSpacing) || plantSpacing <= 0 || plantSpacing > 50) {
      return res.status(400).json({ ok: false, message: "Ko'chat orasidagi masofa 0.1–50 m bo'lishi kerak" });
    }

    const areaSqm = calculatePolygonArea(points);
    const areaSotix = areaSqm / 100;
    const areaHectare = areaSqm / 10000;
    const treeCount = Math.floor(areaSqm / (rowSpacing * plantSpacing));

    const field = await FieldPlot.create({
      owner: req.user._id,
      name: name.slice(0, 100),
      region: region.slice(0, 60),
      district: district.slice(0, 60),
      points,
      areaSqm: Math.round(areaSqm * 100) / 100,
      areaSotix: Math.round(areaSotix * 100) / 100,
      areaHectare: Math.round(areaHectare * 10000) / 10000,
      rowSpacing,
      plantSpacing,
      treeCount,
    });

    return res.status(201).json({ ok: true, message: "Maydon saqlandi", field });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/fields/my
const getMyFields = async (req, res) => {
  try {
    const fields = await FieldPlot.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ ok: true, count: fields.length, fields });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /api/fields/:id
const deleteField = async (req, res) => {
  try {
    const field = await FieldPlot.findById(req.params.id);
    if (!field) {
      return res.status(404).json({ ok: false, message: 'Maydon topilmadi' });
    }
    if (field.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ ok: false, message: "Bu maydonni o'chirishga ruxsatingiz yo'q" });
    }
    await field.deleteOne();
    return res.json({ ok: true, message: "Maydon o'chirildi" });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// 3. SUBSIDIYALAR
// ============================================================

// GET /api/subsidies
const getSubsidyPrograms = async (req, res) => {
  return res.json({ ok: true, count: SUBSIDY_PROGRAMS.length, programs: SUBSIDY_PROGRAMS });
};

// ============================================================
// 4. ONLAYN AUKSION
// ============================================================

const finalizeExpiredAuctions = async () => {
  const expired = await AuctionLot.find({ status: 'active', endsAt: { $lte: new Date() } });
  for (const lot of expired) {
    const lastBid = lot.bids[lot.bids.length - 1];
    lot.status = 'ended';
    if (lastBid) {
      lot.winner = lastBid.bidder;
      lot.winnerName = lastBid.bidderName || '';
    }
    await lot.save();
  }
};

const ensureDemoAuctions = async () => {
  const count = await AuctionLot.countDocuments();
  if (count > 0) return;

  const seller = await User.findOne({ role: { $in: ['fermer', 'pitomnik'] }, isActive: { $ne: false } }).select(
    'fullName phone'
  );
  const baseTime = Date.now();
  const lots = AUCTION_SEED.map((seed) => ({
    seller: seller?._id || null,
    sellerName: seller?.fullName || 'Yaqinda agro sotuvchisi',
    title: seed.title,
    description: seed.description,
    region: seed.region,
    district: seed.district,
    unit: seed.unit,
    quantity: seed.quantity,
    startingPrice: seed.startingPrice,
    currentPrice: seed.startingPrice,
    minIncrement: seed.minIncrement,
    endsAt: new Date(baseTime + seed.endsInHours * 60 * 60 * 1000),
    status: 'active',
  }));

  try {
    await AuctionLot.insertMany(lots);
  } catch (error) {
    console.error('Auksion demo seed xatosi:', error.message);
  }
};

const formatAuction = (lot) => {
  const obj = lot.toObject ? lot.toObject() : lot;
  const bids = obj.bids || [];
  return {
    ...obj,
    bidCount: bids.length,
    bids: bids.slice(-20),
    serverNow: new Date().toISOString(),
  };
};

// GET /api/auctions?status=active|ended|all
const getAuctions = async (req, res) => {
  try {
    await ensureDemoAuctions();
    await finalizeExpiredAuctions();

    const status = typeof req.query.status === 'string' ? req.query.status : 'all';
    const filter = {};
    if (status === 'active' || status === 'ended') filter.status = status;

    const lots = await AuctionLot.find(filter)
      .populate('seller', 'fullName role region district')
      .sort({ status: 1, endsAt: 1 })
      .limit(100);

    const sorted = lots.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
      return new Date(a.endsAt) - new Date(b.endsAt);
    });

    return res.json({
      ok: true,
      count: sorted.length,
      serverNow: new Date().toISOString(),
      auctions: sorted.map(formatAuction),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/auctions
const createAuction = async (req, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 1500) : '';
    const region = typeof req.body?.region === 'string' ? req.body.region.trim() : '';
    const district = typeof req.body?.district === 'string' ? req.body.district.trim() : '';
    const unit = typeof req.body?.unit === 'string' && req.body.unit.trim() ? req.body.unit.trim().slice(0, 20) : 'dona';
    const quantity = Number(req.body?.quantity ?? 0);
    const startingPrice = Number(req.body?.startingPrice);
    const minIncrement = Number(req.body?.minIncrement);
    const endsAt = new Date(req.body?.endsAt);

    if (!title) {
      return res.status(400).json({ ok: false, message: 'Lot nomi kiritilishi shart' });
    }
    if (!Number.isFinite(startingPrice) || startingPrice < 0) {
      return res.status(400).json({ ok: false, message: "Boshlang'ich narx noto'g'ri" });
    }
    if (!Number.isFinite(minIncrement) || minIncrement < 1) {
      return res.status(400).json({ ok: false, message: "Minimal qadam 1 so'mdan kam bo'lmasligi kerak" });
    }
    if (!Number.isFinite(quantity) || quantity < 0) {
      return res.status(400).json({ ok: false, message: "Miqdor noto'g'ri kiritildi" });
    }
    if (Number.isNaN(endsAt.getTime()) || endsAt.getTime() <= Date.now()) {
      return res.status(400).json({ ok: false, message: "Tugash vaqti kelajakda bo'lishi kerak" });
    }
    if (endsAt.getTime() > Date.now() + 30 * 24 * 60 * 60 * 1000) {
      return res.status(400).json({ ok: false, message: "Tugash vaqti 30 kundan oshmasligi kerak" });
    }

    const lot = await AuctionLot.create({
      seller: req.user._id,
      sellerName: req.user.fullName || req.user.phone || 'Sotuvchi',
      title: title.slice(0, 160),
      description,
      region: region.slice(0, 60),
      district: district.slice(0, 60),
      unit,
      quantity,
      startingPrice,
      currentPrice: startingPrice,
      minIncrement,
      endsAt,
      status: 'active',
    });

    notifyAdmin(
      `🔨 <b>Yangi auksion loti!</b>\n\n` +
        `📌 ${lot.title}\n` +
        `💰 Boshlang'ich: ${Number(lot.startingPrice).toLocaleString('ru-RU')} so'm\n` +
        `📈 Qadam: ${Number(lot.minIncrement).toLocaleString('ru-RU')} so'm\n` +
        `📦 ${lot.quantity} ${lot.unit}\n` +
        `📍 ${lot.region}, ${lot.district}\n` +
        `👤 ${req.user.fullName || req.user.phone}\n` +
        `⏰ Tugash: ${new Date(lot.endsAt).toLocaleString('uz-UZ')}`
    ).catch(() => {});

    return res.status(201).json({ ok: true, message: 'Lot auksionga qo\'yildi', auction: formatAuction(lot) });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/auctions/:id/bids
const placeBid = async (req, res) => {
  try {
    await finalizeExpiredAuctions();
    const lot = await AuctionLot.findById(req.params.id).populate('seller', 'fullName role region district');
    if (!lot) {
      return res.status(404).json({ ok: false, message: 'Lot topilmadi' });
    }
    if (lot.status !== 'active' || lot.endsAt.getTime() <= Date.now()) {
      return res.status(400).json({ ok: false, message: 'Auksion allaqachon tugagan' });
    }
    if (lot.seller && lot.seller._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ ok: false, message: "O'z lotingizga narx taklif qila olmaysiz" });
    }

    const amount = Number(req.body?.amount);
    const minAllowed = lot.currentPrice + lot.minIncrement;
    if (!Number.isFinite(amount) || amount < minAllowed) {
      return res.status(400).json({
        ok: false,
        message: `Taklif kamida ${Math.round(minAllowed).toLocaleString('ru-RU')} so'm bo'lishi kerak`,
      });
    }

    // Oldingi narx taklif qilgan odam (agar bor bo'lsa) — bildirishnoma uchun
    const previousBidder = lot.bids.length ? lot.bids[lot.bids.length - 1].bidder : null;

    lot.bids.push({
      bidder: req.user._id,
      bidderName: req.user.fullName || req.user.phone || 'Ishtirokchi',
      amount,
    });
    lot.currentPrice = amount;
    await lot.save();
    await lot.populate('seller', 'fullName role region district');

    notifyAdmin(
      `📈 <b>Auksionda narx oshdi!</b>\n\n` +
        `📌 ${lot.title}\n` +
        `💰 Yangi narx: ${Number(amount).toLocaleString('ru-RU')} so'm\n` +
        `👤 Taklif beruvchi: ${req.user.fullName || req.user.phone}\n` +
        `📊 Jami takliflar: ${lot.bids.length}`
    ).catch(() => {});

    // Oldingi taklif egasiga bildirishnoma (o'ziga yuborilmaydi)
    try {
      if (previousBidder && previousBidder.toString() !== req.user._id.toString()) {
        await notifyUser(previousBidder, {
          title: "Auksionda narx oshdi",
          message: `"${lot.title}" lotida yangi taklif: ${Math.round(amount).toLocaleString('ru-RU')} so'm. Sizning taklifingiz ortda qoldi.`,
          link: '/auctions',
        });
      }
    } catch (e) {
      console.error('Auction notification xatosi:', e.message);
    }

    return res.status(201).json({
      ok: true,
      message: `Taklifingiz qabul qilindi: ${Math.round(amount).toLocaleString('ru-RU')} so'm`,
      auction: formatAuction(lot),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// 5. SOVUTKICH OMBORLAR (COLD STORAGE)
// ============================================================

const ensureDemoStorages = async () => {
  const count = await ColdStorage.countDocuments();
  if (count > 0) return;
  try {
    await ColdStorage.insertMany(COLD_STORAGE_SEED);
  } catch (error) {
    console.error('Ombor demo seed xatosi:', error.message);
  }
};

// GET /api/cold-storages?region=&type=&q=
const getColdStorages = async (req, res) => {
  try {
    await ensureDemoStorages();
    const { region, type } = req.query;
    const filter = { isActive: true };
    if (typeof region === 'string' && region.trim()) filter.region = region.trim();
    if (typeof type === 'string' && type.trim()) filter.types = type.trim();

    const storages = await ColdStorage.find(filter).sort({ region: 1, name: 1 }).limit(200);
    return res.json({ ok: true, count: storages.length, storages });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/cold-storages/:id/bookings
const createStorageBooking = async (req, res) => {
  try {
    const storage = await ColdStorage.findById(req.params.id);
    if (!storage || !storage.isActive) {
      return res.status(404).json({ ok: false, message: 'Ombor topilmadi' });
    }
    const tons = Number(req.body?.tons);
    const days = Number(req.body?.days);
    const startDate = new Date(req.body?.startDate);

    if (!Number.isFinite(tons) || tons < 1) {
      return res.status(400).json({ ok: false, message: "Tonna miqdori 1 dan kam bo'lmasligi kerak" });
    }
    if (!Number.isFinite(days) || days < 1 || days > 365) {
      return res.status(400).json({ ok: false, message: "Kunlar soni 1–365 oralig'ida bo'lishi kerak" });
    }
    if (Number.isNaN(startDate.getTime())) {
      return res.status(400).json({ ok: false, message: "Boshlanish sanasi noto'g'ri" });
    }
    if (tons > storage.availableTons) {
      return res.status(400).json({
        ok: false,
        message: `Omborda faqat ${storage.availableTons} tonna bo'sh joy mavjud`,
      });
    }

    const totalPrice = Math.round(tons * days * storage.pricePerTonDay);
    const booking = await ColdStorageBooking.create({
      storage: storage._id,
      user: req.user._id,
      tons,
      days,
      startDate,
      totalPrice,
      status: 'confirmed',
    });

    storage.availableTons = Math.max(0, storage.availableTons - tons);
    await storage.save();
    await booking.populate('storage', 'name region district pricePerTonDay');

    return res.status(201).json({
      ok: true,
      message: 'Ombor joyi band qilindi',
      booking,
      storage,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/cold-storages/bookings/my
const getMyStorageBookings = async (req, res) => {
  try {
    const bookings = await ColdStorageBooking.find({ user: req.user._id })
      .populate('storage', 'name region district phone address temperatureMin temperatureMax')
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ ok: true, count: bookings.length, bookings });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// 6. TUPROQ VA HUDUDIY MOSLIK TAHLILCHISI
// ============================================================

// GET /api/soil-guide?region=&district=
const getSoilGuide = async (req, res) => {
  try {
    const regionRaw = typeof req.query.region === 'string' ? req.query.region.trim() : '';
    const region = REGION_DISTRICTS[regionRaw] ? regionRaw : 'Toshkent';
    const districts = REGION_DISTRICTS[region] || [];
    const districtRaw = typeof req.query.district === 'string' ? req.query.district.trim() : '';
    const district = districts.includes(districtRaw) ? districtRaw : '';

    const overrideKey = district ? DISTRICT_SOIL_OVERRIDES[`${region}|${district}`] : '';
    const soilKey = overrideKey || REGION_SOIL[region] || 'boz';
    const soil = SOIL_TYPES[soilKey] || SOIL_TYPES.boz;

    return res.json({
      ok: true,
      region,
      district,
      districts,
      soilKey,
      soil,
      regions: Object.keys(REGION_DISTRICTS),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// 7. AGRO-AKADEMIYA VA SERTIFIKAT
// ============================================================

// GET /api/academy
const getAcademy = async (req, res) => {
  return res.json({
    ok: true,
    lessons: ACADEMY_LESSONS,
    videos: ACADEMY_VIDEOS,
    quiz: ACADEMY_QUIZ.map(({ id, question, options }) => ({ id, question, options })),
    passScore: 4,
    quizTotal: ACADEMY_QUIZ.length,
  });
};

// POST /api/academy/quiz — testni topshirish va sertifikat olish
const submitAcademyQuiz = async (req, res) => {
  try {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const answers = req.body?.answers;

    if (!fullName || fullName.length < 3) {
      return res.status(400).json({ ok: false, message: 'Ism-familiyani to\'liq kiriting' });
    }
    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ ok: false, message: 'Test javoblari yuborilmadi' });
    }

    let score = 0;
    const results = ACADEMY_QUIZ.map((q, index) => {
      const chosen = Number(Array.isArray(answers) ? answers[index] : answers[q.id]);
      const isCorrect = chosen === q.correct;
      if (isCorrect) score += 1;
      return {
        id: q.id,
        question: q.question,
        chosen,
        correct: q.correct,
        isCorrect,
      };
    });

    const passScore = 4;
    const passed = score >= passScore;

    let certificate = null;
    if (passed) {
      certificate = await Certificate.create({
        user: req.user._id,
        fullName: fullName.slice(0, 120),
        score,
        total: ACADEMY_QUIZ.length,
        passed: true,
        certificateId: `YQ-AA-${new Date().getFullYear()}-${crypto
          .randomBytes(3)
          .toString('hex')
          .toUpperCase()}`,
        issuedAt: new Date(),
      });
    }

    return res.status(passed ? 201 : 200).json({
      ok: true,
      passed,
      score,
      total: ACADEMY_QUIZ.length,
      passScore,
      results,
      certificate,
      message: passed
        ? "Tabriklaymiz! Sertifikatlangan bog'bon sertifikatiga loyiq topildingiz."
        : `Ball: ${score}/${ACADEMY_QUIZ.length}. O'tish uchun kamida ${passScore} ta to'g'ri javob kerak.`,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/academy/certificates/my
const getMyCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({ user: req.user._id })
      .sort({ issuedAt: -1 })
      .limit(20);
    return res.json({ ok: true, count: certificates.length, certificates });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/academy/certificates/:certificateId
const getCertificateByCode = async (req, res) => {
  try {
    const code = String(req.params.certificateId || '').trim().toUpperCase();
    const certificate = await Certificate.findOne({ certificateId: code });
    if (!certificate) {
      return res.status(404).json({ ok: false, message: 'Sertifikat topilmadi' });
    }
    return res.json({ ok: true, certificate });
  } catch (error) {
    return handleError(res, error);
  }
};

// ============================================================
// 8. XAVFSIZ SAVDO (ESCROW KAFOLAT)
// ============================================================

const populateEscrow = (query) =>
  query
    .populate('buyer', 'fullName phone role region district')
    .populate('seller', 'fullName phone role region district');

// POST /api/escrow
const createEscrow = async (req, res) => {
  try {
    const listingId = typeof req.body?.listingId === 'string' ? req.body.listingId.trim() : '';
    const quantity = Number(req.body?.quantity);

    if (!listingId) {
      return res.status(400).json({ ok: false, message: "E'lon tanlanmadi" });
    }
    if (!Number.isFinite(quantity) || quantity < 1) {
      return res.status(400).json({ ok: false, message: "Miqdor 1 dan kam bo'lmasligi kerak" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }
    const sellerId = (listing.seller?._id || listing.seller)?.toString();
    if (!sellerId) {
      return res.status(400).json({ ok: false, message: "E'londa sotuvchi ko'rsatilmagan" });
    }
    if (sellerId === req.user._id.toString()) {
      return res.status(400).json({ ok: false, message: "O'z e'loningiz uchun bitim ocha olmaysiz" });
    }
    if (quantity > listing.quantity) {
      return res.status(400).json({
        ok: false,
        message: `E'londa faqat ${listing.quantity} ${listing.unit} mavjud`,
      });
    }

    const unitPrice = Number(listing.price || 0);
    const amount = Math.round(unitPrice * quantity);

    let escrow = null;
    for (let attempt = 0; attempt < 5 && !escrow; attempt += 1) {
      try {
        escrow = await EscrowTransaction.create({
          escrowId: makeCode(`YQ-ESC-${new Date().getFullYear()}`, 6),
          listing: listing._id,
          buyer: req.user._id,
          seller: sellerId,
          title: listing.title,
          quantity: Math.round(quantity),
          unit: listing.unit || 'dona',
          unitPrice,
          amount,
          status: 'payment_frozen',
          history: [
            {
              status: 'payment_frozen',
              note: "To'lov muzlatildi. Xavfsiz hisobda saqlanmoqda.",
            },
          ],
        });
      } catch (error) {
        if (error.code !== 11000) throw error;
      }
    }
    if (!escrow) {
      return res.status(500).json({ ok: false, message: "Bitim yaratilmadi. Qayta urinib ko'ring" });
    }

    const populated = await populateEscrow(EscrowTransaction.findById(escrow._id));
    return res.status(201).json({
      ok: true,
      message: "Xavfsiz bitim ochildi. To'lov muzlatildi.",
      escrow: populated,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/escrow/my
const getMyEscrows = async (req, res) => {
  try {
    const escrows = await populateEscrow(
      EscrowTransaction.find({ $or: [{ buyer: req.user._id }, { seller: req.user._id }] }).sort({
        createdAt: -1,
      })
    ).limit(100);
    return res.json({ ok: true, count: escrows.length, escrows });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/escrow/:id/status
const updateEscrowStatus = async (req, res) => {
  try {
    const nextStatus = req.body?.status;
    const escrow = await EscrowTransaction.findById(req.params.id);
    if (!escrow) {
      return res.status(404).json({ ok: false, message: 'Bitim topilmadi' });
    }

    const isBuyer = escrow.buyer.toString() === req.user._id.toString();
    const isSeller = escrow.seller.toString() === req.user._id.toString();
    if (!isBuyer && !isSeller) {
      return res.status(403).json({ ok: false, message: "Bu bitimga ruxsatingiz yo'q" });
    }

    let note = '';
    if (nextStatus === 'in_transit') {
      if (!isSeller) {
        return res.status(403).json({ ok: false, message: 'Bu bosqichni faqat sotuvchi belgilaydi' });
      }
      if (escrow.status !== 'payment_frozen') {
        return res.status(400).json({ ok: false, message: "Bitim holati bu amalga mos emas" });
      }
      note = "Mahsulot yo'lga chiqdi. Sotuvchi yetkazib berishni boshladi.";
    } else if (nextStatus === 'received') {
      if (!isBuyer) {
        return res.status(403).json({ ok: false, message: 'Qabul qilishni faqat xaridor tasdiqlaydi' });
      }
      if (escrow.status !== 'in_transit') {
        return res.status(400).json({ ok: false, message: "Avval mahsulot yo'lga chiqishi kerak" });
      }
      note = "Xaridor mahsulotni qabul qildi. To'lov sotuvchiga o'tkazildi.";
    } else if (nextStatus === 'cancelled') {
      if (escrow.status !== 'payment_frozen') {
        return res.status(400).json({ ok: false, message: "Bu bosqichda bitimni bekor qilib bo'lmaydi" });
      }
      note = "Bitim bekor qilindi. Muzlatilgan to'lov xaridorga qaytariladi.";
    } else {
      return res.status(400).json({ ok: false, message: "Noto'g'ri bitim holati" });
    }

    escrow.status = nextStatus;
    escrow.history.push({ status: nextStatus, note });
    await escrow.save();

    const populated = await populateEscrow(EscrowTransaction.findById(escrow._id));
    const messages = {
      in_transit: "Holat yangilandi: Mahsulot yo'lda",
      received: "Holat yangilandi: Qabul qilindi. Bitim muvaffaqiyatli yakunlandi!",
      cancelled: "Bitim bekor qilindi",
    };
    return res.json({ ok: true, message: messages[nextStatus], escrow: populated });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createPassport,
  getMyPassports,
  getPassportById,
  createField,
  getMyFields,
  deleteField,
  getSubsidyPrograms,
  getAuctions,
  createAuction,
  placeBid,
  getColdStorages,
  createStorageBooking,
  getMyStorageBookings,
  getSoilGuide,
  getAcademy,
  submitAcademyQuiz,
  getMyCertificates,
  getCertificateByCode,
  createEscrow,
  getMyEscrows,
  updateEscrowStatus,
};
