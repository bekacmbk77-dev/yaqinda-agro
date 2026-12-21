// ============================================================
// EXTRA CONTROLLER — Startap funksiyalari:
// sotuvchi profili, reyting, yashil makon, bozor narxlari,
// agro-xizmatlar, kasalliklar, community va global qidiruv.
// ============================================================
const User = require('../models/User');
const Listing = require('../models/Listing');
const Review = require('../models/Review');
const CommunityPost = require('../models/CommunityPost');
const handleError = require('../utils/handleError');
const { notifyUser } = require('../utils/notify');
const { MARKET_PRICES, AGRO_SERVICES, DISEASES } = require('../utils/agroData');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/sellers/:id — Sotuvchi profili, e'lonlari va reytingi
const getSellerProfile = async (req, res) => {
  try {
    const seller = await User.findById(req.params.id).select(
      'fullName phone role region district createdAt isActive treesPlanted'
    );
    if (!seller || !['fermer', 'pitomnik', 'xaridor'].includes(seller.role)) {
      return res.status(404).json({ ok: false, message: 'Sotuvchi topilmadi' });
    }

    const [listings, reviews] = await Promise.all([
      Listing.find({ seller: seller._id, status: 'approved' })
        .sort({ isVip: -1, createdAt: -1 })
        .limit(50),
      Review.find({ seller: seller._id })
        .populate('author', 'fullName region district')
        .sort({ createdAt: -1 })
        .limit(50),
    ]);

    const ratingCount = reviews.length;
    const ratingAvg =
      ratingCount > 0
        ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount) * 10) / 10
        : 0;

    return res.json({
      ok: true,
      seller: {
        _id: seller._id,
        fullName: seller.fullName,
        phone: seller.phone,
        role: seller.role,
        region: seller.region,
        district: seller.district,
        createdAt: seller.createdAt,
        verified: ['fermer', 'pitomnik'].includes(seller.role),
        treesPlanted: seller.treesPlanted || 0,
      },
      listings,
      reviews: reviews.map((r) => ({
        _id: r._id,
        rating: r.rating,
        comment: r.comment,
        author: r.author,
        createdAt: r.createdAt,
      })),
      rating: { avg: ratingAvg, count: ratingCount },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/sellers/:id/reviews — Sotuvchiga baho va izoh qoldirish
const addSellerReview = async (req, res) => {
  try {
    const seller = await User.findById(req.params.id).select('role fullName');
    if (!seller || !['fermer', 'pitomnik', 'xaridor'].includes(seller.role)) {
      return res.status(404).json({ ok: false, message: 'Sotuvchi topilmadi' });
    }
    if (seller._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ ok: false, message: "O'zingizga baho bera olmaysiz" });
    }

    const rating = Number(req.body?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ ok: false, message: "Baho 1 dan 5 gacha bo'lishi kerak" });
    }
    const comment = typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 500) : '';

    const review = await Review.findOneAndUpdate(
      { seller: seller._id, author: req.user._id },
      { rating, comment },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ ok: true, message: 'Bahoyingiz saqlandi', review });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/green/stats — Umumiy ekilgan daraxtlar va Top-10 bog'bonlar
const getGreenStats = async (req, res) => {
  try {
    const [users, totalResult] = await Promise.all([
      User.find({ role: { $ne: 'admin' }, treesPlanted: { $gt: 0 } })
        .select('fullName role region district treesPlanted')
        .sort({ treesPlanted: -1 })
        .limit(10),
      User.aggregate([
        { $match: { role: { $ne: 'admin' } } },
        { $group: { _id: null, total: { $sum: '$treesPlanted' } } },
      ]),
    ]);

    const totalTrees = totalResult[0]?.total || 0;
    const myTrees = req.user ? (await User.findById(req.user._id).select('treesPlanted'))?.treesPlanted || 0 : 0;

    return res.json({
      ok: true,
      totalTrees,
      myTrees,
      topGardeners: users,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/green/trees — Ekilgan daraxtlar sonini qo'shish
const addTrees = async (req, res) => {
  try {
    const count = Number(req.body?.count);
    if (!Number.isFinite(count) || count <= 0 || count > 100000) {
      return res.status(400).json({ ok: false, message: "Daraxtlar soni 1 dan 100000 gacha bo'lishi kerak" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { treesPlanted: Math.round(count) } },
      { new: true, select: 'treesPlanted' }
    );

    return res.json({
      ok: true,
      message: `${Math.round(count)} ta daraxt hisobga olindi. Rahmat!`,
      myTrees: user?.treesPlanted || 0,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/prices — Bozor narxlari indeksi
const getMarketPrices = async (req, res) => {
  return res.json({ ok: true, prices: MARKET_PRICES, updatedAt: new Date().toISOString() });
};

// GET /api/services — Agro-xizmatlar (texnika va ishchi kuchi ijarasi)
const getAgroServices = async (req, res) => {
  return res.json({ ok: true, services: AGRO_SERVICES });
};

// GET /api/diseases — Kasalliklar ensiklopediyasi
const getDiseases = async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const items = q
      ? DISEASES.filter((d) =>
          [d.name, d.crop, d.symptoms, d.treatment].some((v) => v.toLowerCase().includes(q))
        )
      : DISEASES;
    return res.json({ ok: true, count: items.length, diseases: items });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/community — Barcha savollar (eng yangi birinchi)
const getCommunityPosts = async (req, res) => {
  try {
    const posts = await CommunityPost.find()
      .populate('author', 'fullName role region district')
      .populate('answers.author', 'fullName role region district')
      .sort({ createdAt: -1 })
      .limit(100);
    return res.json({ ok: true, count: posts.length, posts });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/community — Yangi savol berish
const createCommunityPost = async (req, res) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    const category =
      typeof req.body?.category === 'string' && req.body.category.trim()
        ? req.body.category.trim().slice(0, 60)
        : 'Umumiy';

    if (!title || !body) {
      return res.status(400).json({ ok: false, message: 'Savol sarlavhasi va matni kiritilishi shart' });
    }

    const post = await CommunityPost.create({
      author: req.user._id,
      title: title.slice(0, 200),
      body: body.slice(0, 2000),
      category,
    });
    await post.populate('author', 'fullName role region district');

    return res.status(201).json({ ok: true, message: "Savolingiz joylandi", post });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/community/:id/answers — Savolga javob yozish
const addCommunityAnswer = async (req, res) => {
  try {
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    if (!body) {
      return res.status(400).json({ ok: false, message: 'Javob matni kiritilishi shart' });
    }

    const post = await CommunityPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ ok: false, message: 'Savol topilmadi' });
    }

    post.answers.push({ author: req.user._id, body: body.slice(0, 1000) });
    await post.save();
    await post.populate('author', 'fullName role region district');
    await post.populate('answers.author', 'fullName role region district');

    // Savol egasiga bildirishnoma (o'ziga javob yozsa yuborilmaydi)
    try {
      if (post.author && post.author._id && post.author._id.toString() !== req.user._id.toString()) {
        await notifyUser(post.author._id, {
          title: "Savolingizga yangi javob keldi",
          message: `${req.user.fullName || req.user.phone || 'Foydalanuvchi'} savolingizga javob yozdi: "${post.title}"`,
          link: '/community',
        });
      }
    } catch (e) {
      console.error('Forum notification xatosi:', e.message);
    }

    return res.status(201).json({ ok: true, message: 'Javobingiz qo\'shildi', post });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/search?q= — Global qidiruv (e'lonlar, fermerlar, kasalliklar)
const globalSearch = async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      return res.json({ ok: true, listings: [], sellers: [], diseases: [] });
    }
    const regex = new RegExp(escapeRegex(q), 'i');

    const [listings, sellers] = await Promise.all([
      Listing.find({ status: 'approved', $or: [{ title: regex }, { description: regex }] })
        .populate('seller', 'fullName phone region district role')
        .sort({ isVip: -1, createdAt: -1 })
        .limit(8),
      User.find({
        role: { $in: ['fermer', 'pitomnik'] },
        $or: [{ fullName: regex }, { region: regex }, { district: regex }],
      })
        .select('fullName role region district')
        .limit(6),
    ]);

    const diseases = DISEASES.filter((d) =>
      [d.name, d.crop, d.symptoms].some((v) => v.toLowerCase().includes(q.toLowerCase()))
    ).slice(0, 6);

    return res.json({ ok: true, listings, sellers, diseases });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getSellerProfile,
  addSellerReview,
  getGreenStats,
  addTrees,
  getMarketPrices,
  getAgroServices,
  getDiseases,
  getCommunityPosts,
  createCommunityPost,
  addCommunityAnswer,
  globalSearch,
};
