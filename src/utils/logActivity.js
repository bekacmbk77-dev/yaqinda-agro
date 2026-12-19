// ============================================================
// ACTIVITY LOG YOZISH YORDAMCHISI
// Log yozishdagi xato asosiy amalni buzmasligi uchun xatoni yutamiz.
// ============================================================
const ActivityLog = require('../models/ActivityLog');

const logActivity = async (action, details = '', actor = null) => {
  try {
    await ActivityLog.create({
      action,
      details,
      actor: actor?._id || null,
      actorName: actor?.fullName || actor?.phone || 'Tizim',
    });
  } catch (error) {
    console.error('ActivityLog xatosi:', error.message);
  }
};

module.exports = logActivity;
