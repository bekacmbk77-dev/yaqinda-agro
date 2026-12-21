// ============================================================
// ADMIN CONTROLLER — Master Admin paneli uchun to'liq boshqaruv:
// statistika, e'lonlar (VIP/tahrir), foydalanuvchilar (rol/parol),
// tizim jurnali va analitika.
// ============================================================
const User = require('../models/User');
const Listing = require('../models/Listing');
const Inventory = require('../models/Inventory');
const ActivityLog = require('../models/ActivityLog');
const handleError = require('../utils/handleError');
const deleteUploadedFile = require('../utils/deleteUploadedFile');
const logActivity = require('../utils/logActivity');
const seedUzbekistan = require('../seed/seedUzbekistan');
const { notifyUser } = require('../utils/notify');

const ROLES = ['fermer', 'pitomnik', 'xaridor', 'admin'];

// GET /api/admin/stats — Umumiy statistika
const getStats = async (req, res) => {
  try {
    const [
      totalUsers,
      farmers,
      nurseries,
      buyers,
      admins,
      totalListings,
      pendingListings,
      approvedListings,
      rejectedListings,
      vipListings,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'fermer' }),
      User.countDocuments({ role: 'pitomnik' }),
      User.countDocuments({ role: 'xaridor' }),
      User.countDocuments({ role: 'admin' }),
      Listing.countDocuments(),
      Listing.countDocuments({ status: 'pending' }),
      Listing.countDocuments({ status: 'approved' }),
      Listing.countDocuments({ status: 'rejected' }),
      Listing.countDocuments({ isVip: true }),
    ]);

    return res.json({
      ok: true,
      stats: {
        users: { total: totalUsers, farmers, nurseries, buyers, admins },
        listings: {
          total: totalListings,
          pending: pendingListings,
          approved: approvedListings,
          rejected: rejectedListings,
          vip: vipListings,
        },
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/admin/analytics — Kengaytirilgan tahlil (ombor, viloyatlar)
const getAnalytics = async (req, res) => {
  try {
    const [
      usersByRegion,
      listingsByRegion,
      kochatAgg,
      inventoryTotals,
    ] = await Promise.all([
      User.aggregate([
        { $match: { role: { $ne: 'admin' } } },
        { $group: { _id: '$region', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Listing.aggregate([
        { $group: { _id: '$region', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Inventory.aggregate([
        { $match: { type: 'kochat' } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            stock: { $sum: '$stock' },
            value: { $sum: { $multiply: ['$stock', '$price'] } },
          },
        },
      ]),
      Inventory.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 }, stock: { $sum: '$stock' } } },
      ]),
    ]);

    const kochat = kochatAgg[0] || { count: 0, stock: 0, value: 0 };

    return res.json({
      ok: true,
      analytics: {
        regions: {
          users: usersByRegion.map((r) => ({ region: r._id || 'Noma\'lum', count: r.count })),
          listings: listingsByRegion.map((r) => ({
            region: r._id || 'Noma\'lum',
            count: r.count,
          })),
        },
        inventory: {
          kochatCount: kochat.count,
          kochatStock: kochat.stock,
          kochatValue: kochat.value,
          byType: inventoryTotals.map((i) => ({
            type: i._id,
            count: i.count,
            stock: i.stock,
          })),
        },
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/admin/listings — Barcha e'lonlar (ixtiyoriy ?status=pending)
const getListings = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      filter.status = status;
    }

    const listings = await Listing.find(filter)
      .populate('seller', 'fullName phone region district role')
      .sort({ isVip: -1, createdAt: -1 });

    return res.json({ ok: true, count: listings.length, listings });
  } catch (error) {
    return handleError(res, error);
  }
};

// PUT /api/admin/listings/:id — E'lonni tahrirlash
const updateListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }

    const oldStatus = listing.status;
    const body = req.body || {};
    const textFields = ['title', 'description', 'category', 'unit', 'region', 'district'];
    for (const field of textFields) {
      if (typeof body[field] === 'string') {
        listing[field] = body[field].trim();
      }
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return res.status(400).json({ ok: false, message: "Narx noto'g'ri" });
      }
      listing.price = price;
    }
    if (body.quantity !== undefined) {
      const quantity = Number(body.quantity);
      if (Number.isNaN(quantity) || quantity < 0) {
        return res.status(400).json({ ok: false, message: "Miqdor noto'g'ri" });
      }
      listing.quantity = quantity;
    }
    if (typeof body.isVip === 'boolean') listing.isVip = body.isVip;
    if (['pending', 'approved', 'rejected'].includes(body.status)) {
      listing.status = body.status;
    }
    if (typeof body.rejectReason === 'string') listing.rejectReason = body.rejectReason.trim();

    if (!listing.title) {
      return res.status(400).json({ ok: false, message: "Sarlavha bo'sh bo'lmasligi kerak" });
    }

    await listing.save();

    await logActivity('listing_update', `E'lon tahrirlandi: "${listing.title}"`, req.user);

    // Status o'zgargan bo'lsa e'lon egasiga bildirishnoma
    try {
      if (listing.seller && body.status && body.status !== oldStatus && ['approved', 'rejected'].includes(body.status)) {
        await notifyUser(listing.seller, {
          title: body.status === 'approved' ? "E'loningiz tasdiqlandi" : "E'loningiz rad etildi",
          message:
            body.status === 'approved'
              ? `"${listing.title}" e'loningiz tasdiqlandi va bozorga chiqarildi.`
              : `"${listing.title}" e'loningiz rad etildi${listing.rejectReason ? `: ${listing.rejectReason}` : ''}.`,
          link: '/market',
        });
      }
    } catch (e) {
      console.error('Update listing notification xatosi:', e.message);
    }

    return res.json({ ok: true, message: "E'lon yangilandi", listing });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/admin/listings/:id/approve — E'lonni tasdiqlash
const approveListing = async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', rejectReason: '' },
      { new: true }
    );
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }

    await logActivity('listing_approve', `E'lon tasdiqlandi: "${listing.title}"`, req.user);

    // E'lon egasiga bildirishnoma
    try {
      if (listing.seller) {
        await notifyUser(listing.seller, {
          title: "E'loningiz tasdiqlandi",
          message: `"${listing.title}" e'loningiz admin tomonidan tasdiqlandi va bozorga chiqarildi.`,
          link: '/market',
        });
      }
    } catch (e) {
      console.error('Approve notification xatosi:', e.message);
    }

    return res.json({
      ok: true,
      message: "E'lon tasdiqlandi va bozorga chiqarildi",
      listing,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/admin/listings/:id/reject — E'lonni rad etish
const rejectListing = async (req, res) => {
  try {
    const rejectReason =
      typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 300) : '';

    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', rejectReason },
      { new: true }
    );
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }

    await logActivity('listing_reject', `E'lon rad etildi: "${listing.title}"`, req.user);

    // E'lon egasiga bildirishnoma
    try {
      if (listing.seller) {
        await notifyUser(listing.seller, {
          title: "E'loningiz rad etildi",
          message: `"${listing.title}" e'loningiz rad etildi${rejectReason ? `: ${rejectReason}` : ''}.`,
          link: '/market',
        });
      }
    } catch (e) {
      console.error('Reject notification xatosi:', e.message);
    }

    return res.json({ ok: true, message: "E'lon rad etildi", listing });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/admin/listings/:id/vip — VIP/TOP holatini almashtirish
const toggleVipListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }

    listing.isVip = typeof req.body?.isVip === 'boolean' ? req.body.isVip : !listing.isVip;
    await listing.save();

    await logActivity(
      'listing_vip',
      `"${listing.title}" ${listing.isVip ? 'TOP/VIP qilindi' : 'VIP dan olindi'}`,
      req.user
    );

    return res.json({
      ok: true,
      message: listing.isVip ? "E'lon TOP/VIP qilindi" : "E'lon VIP holatidan olindi",
      listing,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /api/admin/listings/:id — E'lonni butunlay o'chirish
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ ok: false, message: "E'lon topilmadi" });
    }

    deleteUploadedFile(listing.image);
    await listing.deleteOne();

    await logActivity('listing_delete', `E'lon o'chirildi: "${listing.title}"`, req.user);

    return res.json({ ok: true, message: "E'lon butunlay o'chirildi" });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/admin/users — Barcha foydalanuvchilar ro'yxati
const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json({ ok: true, count: users.length, users });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/admin/users/:id/block — Bloklash yoki blokdan chiqarish
const toggleUserBlock = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ ok: false, message: 'Foydalanuvchi topilmadi' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ ok: false, message: "Admin akkauntini bloklab bo'lmaydi" });
    }

    user.isActive = typeof req.body?.isActive === 'boolean' ? req.body.isActive : !user.isActive;
    await user.save();

    await logActivity(
      'user_block',
      `${user.fullName || user.phone} ${user.isActive ? 'blokdan chiqarildi' : 'bloklandi'}`,
      req.user
    );

    return res.json({
      ok: true,
      message: user.isActive ? 'Foydalanuvchi blokdan chiqarildi' : 'Foydalanuvchi bloklandi',
      user: user.toJSON(),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/admin/users/:id/role — Rolni o'zgartirish
const changeUserRole = async (req, res) => {
  try {
    const role = req.body?.role;
    if (!ROLES.includes(role)) {
      return res.status(400).json({
        ok: false,
        message: "Rol faqat fermer, pitomnik, xaridor yoki admin bo'lishi mumkin",
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ ok: false, message: 'Foydalanuvchi topilmadi' });
    }

    // Oxirgi adminning rolini olib tashlab bo'lmaydi
    if (user.role === 'admin' && role !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount <= 1) {
        return res.status(400).json({
          ok: false,
          message: "Kamida bitta admin qolishi kerak",
        });
      }
    }

    const oldRole = user.role;
    user.role = role;
    await user.save();

    await logActivity(
      'user_role',
      `${user.fullName || user.phone} roli: ${oldRole} -> ${role}`,
      req.user
    );

    return res.json({
      ok: true,
      message: "Foydalanuvchi roli yangilandi",
      user: user.toJSON(),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/admin/users/:id/reset-password — Admin tomonidan yangi parol o'rnatish
const resetUserPassword = async (req, res) => {
  try {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (newPassword.length < 6) {
      return res.status(400).json({
        ok: false,
        message: "Yangi parol kamida 6 belgidan iborat bo'lishi kerak",
      });
    }

    const user = await User.findById(req.params.id).select('+password');
    if (!user) {
      return res.status(404).json({ ok: false, message: 'Foydalanuvchi topilmadi' });
    }

    user.password = newPassword;
    await user.save();

    await logActivity(
      'user_reset_password',
      `${user.fullName || user.phone} uchun yangi parol o'rnatildi`,
      req.user
    );

    return res.json({
      ok: true,
      message: "Yangi parol o'rnatildi",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE /api/admin/users/:id — Foydalanuvchini o'chirish
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ ok: false, message: 'Foydalanuvchi topilmadi' });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ ok: false, message: "Admin akkauntini o'chirib bo'lmaydi" });
    }

    const listings = await Listing.find({ seller: user._id });
    for (const listing of listings) {
      deleteUploadedFile(listing.image);
    }
    await Listing.deleteMany({ seller: user._id });

    const name = user.fullName || user.phone;
    await user.deleteOne();

    await logActivity('user_delete', `Foydalanuvchi o'chirildi: ${name}`, req.user);

    return res.json({ ok: true, message: "Foydalanuvchi o'chirildi" });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/admin/logs — Tizim jurnali (eng yangi birinchi)
const getLogs = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 100, 300);
    const logs = await ActivityLog.find()
      .populate('actor', 'fullName phone role')
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.json({ ok: true, count: logs.length, logs });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/admin/seed-demo — 14 ta viloyat bo'yicha demo bazani to'ldirish
const seedDemo = async (req, res) => {
  try {
    const result = await seedUzbekistan({ verbose: false });

    await logActivity(
      'seed_demo',
      `Demo baza to'ldirildi: +${result.usersCreated} akkaunt, +${result.listingsCreated} e'lon`,
      req.user
    );

    return res.json({
      ok: true,
      message: `Demo baza to'ldirildi: ${result.usersCreated} ta akkaunt va ${result.listingsCreated} ta e'lon qo'shildi`,
      result,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  seedDemo,
  getStats,
  getAnalytics,
  getListings,
  updateListing,
  approveListing,
  rejectListing,
  toggleVipListing,
  deleteListing,
  getUsers,
  toggleUserBlock,
  changeUserRole,
  resetUserPassword,
  deleteUser,
  getLogs,
};
