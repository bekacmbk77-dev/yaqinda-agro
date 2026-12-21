// ============================================================
// LISTING CONTROLLER — Ko'chatlar va mahsulotlar bozori (e'lonlar)
// ============================================================
const Listing = require('../models/Listing');
const User = require('../models/User');
const { getSiteSettings } = require('../models/SiteSetting');
const handleError = require('../utils/handleError');
const deleteUploadedFile = require('../utils/deleteUploadedFile');
const logActivity = require('../utils/logActivity');
const { notifyAdmin } = require('../utils/telegram');

// POST /api/listings — Yangi e'lon joylash
const createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      unit,
      quantity,
      region,
      district,
      image,
      images,
      inventoryItem,
    } = req.body;

    if (
      !title ||
      !category ||
      price === undefined ||
      price === '' ||
      quantity === undefined ||
      quantity === ''
    ) {
      // Yuborilgan rasm qoldirib ketilmasin
      if (req.file) deleteUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        ok: false,
        message: "Sarlavha, kategoriya, narx va miqdor kiritilishi shart",
      });
    }

    // Rasm: avval yuklangan fayl, keyin kelgan havola
    const uploadedImage = req.file ? `/uploads/${req.file.filename}` : '';
    const finalImage = uploadedImage || (typeof image === 'string' ? image.trim() : '');

    // Eski mijozlar images ro'yxat yuborsa, uni ham saqlaymiz
    let imageList = [];
    if (Array.isArray(images)) {
      imageList = images.filter((item) => typeof item === 'string' && item.trim());
    } else if (typeof images === 'string' && images.trim()) {
      try {
        const parsed = JSON.parse(images);
        if (Array.isArray(parsed)) imageList = parsed.filter((item) => typeof item === 'string');
      } catch {
        imageList = [images.trim()];
      }
    }
    if (finalImage && !imageList.includes(finalImage)) imageList.unshift(finalImage);

    // Admin sozlamasi: e'lonlarni avtomatik tasdiqlash yoqilganmi
    const settings = await getSiteSettings();
    const autoApprove = Boolean(settings.autoApproveListings);

    const listing = await Listing.create({
      seller: req.user._id,
      title,
      description,
      category,
      price: Number(price),
      unit,
      quantity: Number(quantity),
      // Hudud kiritilmasa, foydalanuvchining profilidagi hudud olinadi
      region: region || req.user.region,
      district: district || req.user.district,
      image: finalImage,
      images: imageList,
      inventoryItem: inventoryItem || null,
      // Auto-tasdiq yoqilgan bo'lsa darhol approved, aks holda pending
      status: autoApprove ? 'approved' : 'pending',
    });

    await logActivity(
      'listing_create',
      `Yangi e'lon: "${listing.title}" (${autoApprove ? 'avto-tasdiq' : 'tekshiruvda'})`,
      req.user
    );

    // Super Admin ga Telegram bildirishnoma (token bo'lmasa jim o'tadi)
    notifyAdmin(
      `🆕 <b>Yangi e'lon joylandi!</b>\n\n` +
        `📌 ${listing.title}\n` +
        `📂 ${listing.category}\n` +
        `💰 ${Number(listing.price).toLocaleString('ru-RU')} so'm / ${listing.unit}\n` +
        `📦 ${listing.quantity} ${listing.unit}\n` +
        `📍 ${listing.region}, ${listing.district}\n` +
        `👤 ${req.user.fullName || req.user.phone}\n` +
        `⏳ ${autoApprove ? 'Avto-tasdiq' : 'Tekshiruvda'}`
    ).catch(() => {});

    return res.status(201).json({
      ok: true,
      message: autoApprove
        ? "E'loningiz tasdiqlandi va bozorga chiqarildi"
        : "E'loningiz tekshiruvga yuborildi. Admin tasdiqlagach bozorda chiqadi",
      listing,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/listings — Ommaga ochiq bozor ro'yxati
// Faqat admin tasdiqlagan (approved) e'lonlar ko'rinadi.
// Filterlar: ?region=Toshkent&district=Bo'ka&category=kochat
const getListings = async (req, res) => {
  try {
    const { region, district, category } = req.query;

    // Faqat tasdiqlangan e'lonlar ommaga chiqadi
    const filter = { status: 'approved' };

    if (region) filter.region = region;
    if (district) filter.district = district;
    if (category) filter.category = category;

    const listings = await Listing.find(filter)
      .populate('seller', 'fullName phone region district role')
      .sort({ isVip: -1, createdAt: -1 });

    return res.json({
      ok: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/listings/my — Foydalanuvchining o'z e'lonlari (barcha holatlar bilan)
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.user._id }).sort({ createdAt: -1 });

    return res.json({
      ok: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /api/listings/:id — O'z e'lonini o'chirish
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        ok: false,
        message: "E'lon topilmadi",
      });
    }

    // Faqat e'lon egasi o'chira oladi
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        ok: false,
        message: "Bu e'lon sizga tegishli emas. Faqat o'z e'loningizni o'chira olasiz",
      });
    }

    // Yuklangan rasm faylini ham o'chiramiz
    deleteUploadedFile(listing.image);
    await listing.deleteOne();

    return res.json({
      ok: true,
      message: "E'lon o'chirildi",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/listings/:id/favorite — Saqlanganlarga qo'shish yoki olib tashlash
const toggleFavorite = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).select('_id title');
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }

    const user = await User.findById(req.user._id);
    const idStr = listing._id.toString();
    const exists = user.favorites.some((id) => id.toString() === idStr);

    if (exists) {
      user.favorites = user.favorites.filter((id) => id.toString() !== idStr);
    } else {
      user.favorites.push(listing._id);
    }
    await user.save();

    return res.json({
      ok: true,
      isFavorite: !exists,
      message: exists ? "Saqlanganlardan olib tashlandi" : "Saqlanganlarga qo'shildi",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/listings/favorites — Foydalanuvchining saqlangan e'lonlari
const getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('favorites');
    const favoriteIds = user?.favorites || [];

    const listings = await Listing.find({
      _id: { $in: favoriteIds },
      status: 'approved',
    })
      .populate('seller', 'fullName phone region district role')
      .sort({ isVip: -1, createdAt: -1 });

    return res.json({
      ok: true,
      count: listings.length,
      listings,
      favoriteIds: favoriteIds.map((id) => id.toString()),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/listings/:id/view — Ko'rishlar sonini 1 taga oshirish
const incrementViews = async (req, res) => {
  try {
    const listing = await Listing.findOneAndUpdate(
      { _id: req.params.id, status: 'approved' },
      { $inc: { views: 1 } },
      { new: true, select: 'views' }
    );
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }
    return res.json({ ok: true, views: listing.views });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  createListing,
  getListings,
  getMyListings,
  deleteListing,
  toggleFavorite,
  getFavorites,
  incrementViews,
};
