// ============================================================
// FORMATLASH YORDAMCHI FUNKSIYALARI
// ============================================================

// Raqamni chiroyli ko'rinishda yozish: 500000 -> "500 000"
const numberFormatter = new Intl.NumberFormat('ru-RU');

export const formatNumber = (value) => numberFormatter.format(Number(value || 0));

// Pul summasi: "500 000 so'm"
export const formatSum = (value) => `${formatNumber(value)} so'm`;

// Sanani dd.mm.yyyy ko'rinishida chiqarish
export const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${d.getFullYear()}`;
};

// Telefon raqamni +998XXXXXXXXX ko'rinishiga keltirish
export const normalizePhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  return digits ? `+${digits}` : '';
};

// Telefon maydonidan faqat 9 ta milliy raqamni ajratib olish
export const extractPhoneDigits = (value) => {
  let digits = String(value || '').replace(/\D/g, '');
  // Nusxa qo'yilganda (+998...) prefiksni olib tashlaymiz
  if (digits.startsWith('998') && digits.length > 9) digits = digits.slice(3);
  return digits.slice(0, 9);
};

// 9 ta raqamni "(90) 123-45-67" ko'rinishida chiqarish
export const formatPhoneDisplay = (digits) => {
  const d = String(digits || '').slice(0, 9);
  if (!d) return '';
  let out = `(${d.slice(0, 2)}`;
  if (d.length >= 2) out += ')';
  if (d.length > 2) out += ` ${d.slice(2, 5)}`;
  if (d.length > 5) out += `-${d.slice(5, 7)}`;
  if (d.length > 7) out += `-${d.slice(7, 9)}`;
  return out;
};

// Bugungi sana (input[type="date"] uchun): yyyy-mm-dd
export const todayInput = () => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
};
