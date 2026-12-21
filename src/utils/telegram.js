// ============================================================
// TELEGRAM YORDAMCHI — Bot orqali xabar yuborish
// Token yoki chat ID bo'lmasa, xatolik bermasdan jim ishlaydi.
// ============================================================

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const ADMIN_ID = process.env.ADMIN_TELEGRAM_ID;

// Bitta chatga xabar yuborish (HTML format)
const sendTelegramMessage = async (chatId, text) => {
  if (!BOT_TOKEN || !chatId) return false;
  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      console.error('Telegram sendMessage xatosi:', response.status, body);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Telegram xatosi:', error.message);
    return false;
  }
};

// Super Admin (@baxron_exe) ga xabar yuborish
const notifyAdmin = async (text) => {
  if (!ADMIN_ID) return false;
  return sendTelegramMessage(ADMIN_ID, text);
};

module.exports = { sendTelegramMessage, notifyAdmin };