// ============================================================
// SITE SETTINGS CONTROLLER — Sayt sozlamalari
// Ommaviy o'qish: GET /api/settings
// Admin: GET/PUT /api/admin/settings
// ============================================================
const { getSiteSettings } = require('../models/SiteSetting');
const handleError = require('../utils/handleError');
const logActivity = require('../utils/logActivity');
const { notifyAll } = require('../utils/notify');

// Faqat ommaga kerakli maydonlarni qaytaramiz
const toPublicSettings = (settings) => ({
  siteName: settings.siteName,
  bannerTitle: settings.bannerTitle,
  bannerSubtitle: settings.bannerSubtitle,
  announcementText: settings.announcementText,
  maintenanceMode: settings.maintenanceMode,
  autoApproveListings: settings.autoApproveListings,
  categories: settings.categories,
});

// GET /api/settings — Ommaga ochiq sozlamalar
const getPublicSettings = async (req, res) => {
  try {
    const settings = await getSiteSettings();
    return res.json({ ok: true, settings: toPublicSettings(settings) });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/admin/settings — Admin uchun to'liq sozlamalar
const getSettings = async (req, res) => {
  try {
    const settings = await getSiteSettings();
    return res.json({ ok: true, settings: settings.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

// PUT /api/admin/settings — Sozlamalarni yangilash
const updateSettings = async (req, res) => {
  try {
    const settings = await getSiteSettings();
    const body = req.body || {};
    const oldAnnouncement = settings.announcementText;

    const stringFields = ['siteName', 'bannerTitle', 'bannerSubtitle', 'announcementText'];
    for (const field of stringFields) {
      if (typeof body[field] === 'string') {
        settings[field] = body[field].trim();
      }
    }

    if (typeof body.maintenanceMode === 'boolean') {
      settings.maintenanceMode = body.maintenanceMode;
    }
    if (typeof body.autoApproveListings === 'boolean') {
      settings.autoApproveListings = body.autoApproveListings;
    }

    if (body.siteName !== undefined && !settings.siteName) {
      return res.status(400).json({ ok: false, message: 'Sayt nomi bo\'sh bo\'lmasligi kerak' });
    }

    // Kategoriyalar: [{ value, label }]
    if (Array.isArray(body.categories)) {
      const cleaned = [];
      const seen = new Set();
      for (const cat of body.categories) {
        const value =
          typeof cat === 'string'
            ? cat.trim().toLowerCase().replace(/\s+/g, '-')
            : typeof cat?.value === 'string'
              ? cat.value.trim().toLowerCase().replace(/\s+/g, '-')
              : '';
        const label = typeof cat?.label === 'string' ? cat.label.trim() : value;
        if (!value || !label || seen.has(value)) continue;
        seen.add(value);
        cleaned.push({ value, label });
      }
      if (cleaned.length === 0) {
        return res.status(400).json({
          ok: false,
          message: "Kamida bitta kategoriya bo'lishi kerak",
        });
      }
      settings.categories = cleaned;
    }

    await settings.save();

    // Global e'lon o'zgargan bo'lsa barcha foydalanuvchilarga bildirishnoma
    try {
      const newAnnouncement = settings.announcementText;
      if (
        typeof body.announcementText === 'string' &&
        newAnnouncement &&
        newAnnouncement !== oldAnnouncement
      ) {
        await notifyAll({
          title: "Global e'lon",
          message: newAnnouncement,
          link: '/',
        });
      }
    } catch (e) {
      console.error('Announcement notification xatosi:', e.message);
    }

    await logActivity(
      'settings_update',
      `Sayt sozlamalari yangilandi${settings.maintenanceMode ? ' (texnik ishlar yoqildi)' : ''}`,
      req.user
    );

    return res.json({
      ok: true,
      message: 'Sozlamalar saqlandi',
      settings: settings.toObject(),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = { getPublicSettings, getSettings, updateSettings };
