// ============================================================
// YANGI MODULLAR CONTROLLER
// Yangiliklar, eksportchilar, ustalar, sertifikatlangan pitomniklar
// ============================================================
const News = require('../models/News');
const Exporter = require('../models/Exporter');
const Specialist = require('../models/Specialist');
const VerifiedNursery = require('../models/VerifiedNursery');
const handleError = require('../utils/handleError');
const { NEWS_SEED, EXPORTERS_SEED, SPECIALISTS_SEED, VERIFIED_NURSERIES_SEED } = require('../utils/newModulesData');

const ensureSeed = async (Model, seed) => {
  const count = await Model.countDocuments();
  if (count > 0) return;
  try {
    await Model.insertMany(seed);
  } catch (error) {
    console.error('Seed xatosi:', error.message);
  }
};

// ---------- NEWS (public) ----------
const getNews = async (req, res) => {
  try {
    await ensureSeed(News, NEWS_SEED);
    const { category } = req.query;
    const filter = {};
    if (typeof category === 'string' && category.trim()) filter.category = category.trim();
    const items = await News.find(filter).sort({ createdAt: -1 }).limit(100);
    return res.json({ ok: true, count: items.length, news: items });
  } catch (error) {
    return handleError(res, error);
  }
};

const getNewsById = async (req, res) => {
  try {
    const item = await News.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ ok: false, message: 'Yangilik topilmadi' });
    }
    item.views = (item.views || 0) + 1;
    await item.save();
    return res.json({ ok: true, news: item });
  } catch (error) {
    return handleError(res, error);
  }
};

// ---------- EXPORTERS ----------
const getExporters = async (req, res) => {
  try {
    await ensureSeed(Exporter, EXPORTERS_SEED);
    const items = await Exporter.find({ status: 'approved' }).sort({ createdAt: -1 }).limit(200);
    return res.json({ ok: true, count: items.length, exporters: items });
  } catch (error) {
    return handleError(res, error);
  }
};

const applyExporter = async (req, res) => {
  try {
    const companyName = typeof req.body?.companyName === 'string' ? req.body.companyName.trim() : '';
    const country = typeof req.body?.country === 'string' ? req.body.country.trim() : '';
    const region = typeof req.body?.region === 'string' ? req.body.region.trim() : '';
    const products = Array.isArray(req.body?.products)
      ? req.body.products.map((p) => String(p).trim()).filter(Boolean)
      : (typeof req.body?.products === 'string' ? req.body.products.split(',').map((p) => p.trim()).filter(Boolean) : []);
    const minVolume = typeof req.body?.minVolume === 'string' ? req.body.minVolume.trim() : '';
    const priceRange = typeof req.body?.priceRange === 'string' ? req.body.priceRange.trim() : '';
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 1000) : '';

    if (!companyName) {
      return res.status(400).json({ ok: false, message: 'Kompaniya nomi kiritilishi shart' });
    }
    if (!phone && !email) {
      return res.status(400).json({ ok: false, message: "Telefon yoki email kiritilishi shart" });
    }

    const exporter = await Exporter.create({
      companyName: companyName.slice(0, 160),
      country: country.slice(0, 80),
      region: region.slice(0, 60),
      products,
      minVolume: minVolume.slice(0, 120),
      priceRange: priceRange.slice(0, 120),
      phone: phone.slice(0, 40),
      email: email.slice(0, 120),
      description,
      isVerified: false,
      status: 'pending',
    });

    return res.status(201).json({ ok: true, message: "Arizangiz qabul qilindi. Admin tekshiruvidan so'ng ro'yxatga qo'shiladi.", exporter });
  } catch (error) {
    return handleError(res, error);
  }
};

// ---------- SPECIALISTS ----------
const getSpecialists = async (req, res) => {
  try {
    await ensureSeed(Specialist, SPECIALISTS_SEED);
    const { region, specialty } = req.query;
    const filter = {};
    if (typeof region === 'string' && region.trim()) filter.region = region.trim();
    if (typeof specialty === 'string' && specialty.trim()) filter.specialty = specialty.trim();
    const items = await Specialist.find(filter).sort({ rating: -1, createdAt: -1 }).limit(200);
    return res.json({ ok: true, count: items.length, specialists: items });
  } catch (error) {
    return handleError(res, error);
  }
};

// ---------- VERIFIED NURSERIES ----------
const getVerifiedNurseries = async (req, res) => {
  try {
    await ensureSeed(VerifiedNursery, VERIFIED_NURSERIES_SEED);
    const items = await VerifiedNursery.find({ isVerified: true }).sort({ rating: -1, survivalRate: -1 }).limit(100);
    return res.json({ ok: true, count: items.length, nurseries: items });
  } catch (error) {
    return handleError(res, error);
  }
};

// ---------- ADMIN NEWS CRUD ----------
const adminGetNews = async (req, res) => {
  try {
    await ensureSeed(News, NEWS_SEED);
    const items = await News.find().sort({ createdAt: -1 }).limit(300);
    return res.json({ ok: true, count: items.length, news: items });
  } catch (error) {
    return handleError(res, error);
  }
};

const adminCreateNews = async (req, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'Yangilik';
    const image = typeof req.body?.image === 'string' ? req.body.image.trim() : '';

    if (!title) {
      return res.status(400).json({ ok: false, message: 'Sarlavha kiritilishi shart' });
    }

    const item = await News.create({
      title: title.slice(0, 200),
      summary: summary.slice(0, 500),
      content: content.slice(0, 10000),
      category,
      image: image.slice(0, 500),
    });

    return res.status(201).json({ ok: true, message: "Yangilik qo'shildi", news: item });
  } catch (error) {
    return handleError(res, error);
  }
};

const adminUpdateNews = async (req, res) => {
  try {
    const item = await News.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ ok: false, message: 'Yangilik topilmadi' });
    }

    const body = req.body || {};
    if (typeof body.title === 'string') item.title = body.title.trim();
    if (typeof body.summary === 'string') item.summary = body.summary.trim();
    if (typeof body.content === 'string') item.content = body.content.trim();
    if (typeof body.category === 'string') item.category = body.category.trim();
    if (typeof body.image === 'string') item.image = body.image.trim();

    if (!item.title) {
      return res.status(400).json({ ok: false, message: 'Sarlavha bo\'sh bo\'lmasligi kerak' });
    }

    await item.save();
    return res.json({ ok: true, message: 'Yangilik yangilandi', news: item });
  } catch (error) {
    return handleError(res, error);
  }
};

const adminDeleteNews = async (req, res) => {
  try {
    const item = await News.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ ok: false, message: 'Yangilik topilmadi' });
    }
    await item.deleteOne();
    return res.json({ ok: true, message: "Yangilik o'chirildi" });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getNews,
  getNewsById,
  getExporters,
  applyExporter,
  getSpecialists,
  getVerifiedNurseries,
  adminGetNews,
  adminCreateNews,
  adminUpdateNews,
  adminDeleteNews,
};