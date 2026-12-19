// ============================================================
// DOIMIY RO'YXATLAR — Viloyatlar, rollar, kategoriyalar
// ============================================================

// O'zbekiston viloyatlari
export const REGIONS = [
  'Andijon',
  'Buxoro',
  "Farg'ona",
  'Jizzax',
  'Xorazm',
  'Namangan',
  'Navoiy',
  'Qashqadaryo',
  "Qoraqalpog'iston Respublikasi",
  'Samarqand',
  'Sirdaryo',
  'Surxondaryo',
  'Toshkent',
  'Toshkent shahri',
];

// Foydalanuvchi rollari
export const ROLES = [
  { value: 'fermer', label: 'Fermer', desc: "Dehqonchilik bilan shug'ullanaman" },
  { value: 'pitomnik', label: 'Pitomnik', desc: "Ko'chat yetishtiraman" },
  { value: 'xaridor', label: 'Xaridor', desc: "Ko'chat va mahsulot sotib olaman" },
];

// Ombor mahsulot turlari
export const INVENTORY_TYPES = [
  { value: 'kochat', label: "Ko'chat" },
  { value: 'urug', label: "Urug'" },
  { value: 'ogit', label: "O'g'it" },
  { value: 'dori', label: 'Dori' },
];

// O'lchov birliklari
export const UNITS = ['dona', 'kg', 'litr', 'qop', 'tonna'];

// Bozor kategoriyalari (ombor turlari + agro-mahsulot)
export const LISTING_CATEGORIES = [
  ...INVENTORY_TYPES,
  { value: 'agro-mahsulot', label: 'Agro-mahsulot' },
];

// Moliya daftari kategoriyalari
export const FINANCE_CATEGORIES = [
  { value: 'ishchi kuchi', label: 'Ishchi kuchi' },
  { value: "yoqilg'i", label: "Yoqilg'i" },
  { value: "o'g'it", label: "O'g'it" },
  { value: 'dori', label: 'Dori' },
  { value: "ko'chat", label: "Ko'chat" },
  { value: "urug'", label: "Urug'" },
  { value: 'sotuv', label: 'Sotuv' },
  { value: 'boshqa', label: 'Boshqa' },
];

// To'lov turlari
export const PAYMENT_TYPES = [
  { value: 'naqd', label: 'Naqd' },
  { value: 'karta', label: 'Karta' },
  { value: 'nasiya', label: 'Nasiya' },
];

// Qiymat bo'yicha o'zbekcha nomni topish
export const getLabel = (list, value) =>
  list.find((item) => item.value === value)?.label || value;

// Rolning o'zbekcha nomi
export const getRoleLabel = (value) => {
  if (value === 'admin') return 'Admin';
  return ROLES.find((role) => role.value === value)?.label || value;
};
