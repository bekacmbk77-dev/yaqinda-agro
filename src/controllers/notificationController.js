// ============================================================
// NOTIFICATION CONTROLLER
// ============================================================
const Notification = require('../models/Notification');
const handleError = require('../utils/handleError');

// GET /api/notifications — foydalanuvchining oxirgi 20 ta xabari va o'qilmaganlar soni
const getNotifications = async (req, res) => {
  try {
    const [items, unreadCount] = await Promise.all([
      Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(20),
      Notification.countDocuments({ userId: req.user._id, isRead: false }),
    ]);

    return res.json({ ok: true, notifications: items, unreadCount });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/notifications/read-all — hammasini o'qilgan deb belgilash
const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    return res.json({ ok: true, message: "Barcha bildirishnomalar o'qildi" });
  } catch (error) {
    return handleError(res, error);
  }
};

// PATCH /api/notifications/:id/read — bitta xabarni o'qilgan deb belgilash
const markRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { isRead: true } },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ ok: false, message: 'Bildirishnoma topilmadi' });
    }
    return res.json({ ok: true, notification });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = { getNotifications, markAllRead, markRead };