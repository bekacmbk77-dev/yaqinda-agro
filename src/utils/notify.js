// ============================================================
// BILDIRISHNOMA YARATISH YORDAMCHISI
// Asosiy amalni buzmaslik uchun xatolarni yutamiz.
// ============================================================
const User = require('../models/User');
const Notification = require('../models/Notification');

const notifyUser = async (userId, { title, message, link = '' }) => {
  try {
    if (!userId) return null;
    return await Notification.create({ userId, title, message, link });
  } catch (error) {
    console.error('Bildirishnoma yaratish xatosi:', error.message);
    return null;
  }
};

const notifyAll = async ({ title, message, link = '' }) => {
  try {
    const users = await User.find({ isActive: { $ne: false } }).select('_id');
    if (!users.length) return;
    const docs = users.map((u) => ({ userId: u._id, title, message, link }));
    await Notification.insertMany(docs);
  } catch (error) {
    console.error('Global bildirishnoma xatosi:', error.message);
  }
};

module.exports = { notifyUser, notifyAll };