// ============================================================
// USER CONTROLLER — Foydalanuvchi profili (Telegram bildirishnomalar)
// ============================================================
const User = require('../models/User');
const handleError = require('../utils/handleError');
const { sendTelegramMessage } = require('../utils/telegram');

// PUT /api/users/me/telegram — Telegram ID ni saqlash
const updateTelegram = async (req, res) => {
  try {
    const telegramId = String(req.body?.telegramId || '').trim();
    if (telegramId && !/^-?\d+$/.test(telegramId)) {
      return res.status(400).json({
        ok: false,
        message: "Telegram ID faqat raqamlardan iborat bo'lishi kerak",
      });
    }

    req.user.telegramId = telegramId;
    await req.user.save();

    return res.json({
      ok: true,
      message: telegramId
        ? 'Telegram ID saqlandi'
        : "Telegram bildirishnomalar o'chirildi",
      user: req.user.toJSON(),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/users/me/telegram/test — Test xabar yuborish
const testTelegram = async (req, res) => {
  try {
    const telegramId = String(req.body?.telegramId || '').trim();
    if (telegramId) {
      if (!/^-?\d+$/.test(telegramId)) {
        return res.status(400).json({
          ok: false,
          message: "Telegram ID faqat raqamlardan iborat bo'lishi kerak",
        });
      }
      req.user.telegramId = telegramId;
      await req.user.save();
    }

    const chatId = req.user.telegramId;
    if (!chatId) {
      return res.status(400).json({
        ok: false,
        message: "Avval Telegram ID kiriting",
      });
    }

    const ok = await sendTelegramMessage(
      chatId,
      `✅ <b>Yaqinda test xabari</b>\n\nTelegram bildirishnomalari muvaffaqiyatli ulandi. Endi yangi e'lonlar va auksionlar haqida xabar olasiz.`
    );

    if (!ok) {
      return res.status(500).json({
        ok: false,
        message: "Test xabar yuborilmadi. Telegram ID to'g'riligini tekshiring",
      });
    }

    return res.json({ ok: true, message: 'Test xabar yuborildi' });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = { updateTelegram, testTelegram };
