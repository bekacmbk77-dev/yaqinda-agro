// ============================================================
// AXIOS MIJOZI — Backend API ga ulanish
// Har bir so'rovga JWT token avtomatik qo'shiladi.
// API manzili .env dagi VITE_API_URL dan olinadi (bo'lmasa localhost).
// ============================================================
import axios from 'axios';

export const TOKEN_KEY = 'yaqinda_token';
export const USER_KEY = 'yaqinda_user';

// API manzili: muhit o'zgaruvchisidan yoki lokal serverdan
// Misol: "https://yaqinda-api.onrender.com" yoki "https://api.yaqinda.uz/api"
const RAW_API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').trim();

// Oxiridagi "/" ni olib tashlaymiz va "/api" qo'shamiz (agar yo'q bo'lsa)
const trimSlash = RAW_API_URL.replace(/\/+$/, '');
export const API_BASE_URL = /\/api$/i.test(trimSlash) ? trimSlash : `${trimSlash}/api`;

// Server manzili (rasm va boshqa statik fayllar uchun): ".../api" qismini olib tashlaymiz
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/i, '');

// Yuklangan rasm manzilini to'liq URL ga aylantirish:
// "/uploads/a.jpg" -> "https://server/uploads/a.jpg"
export const getImageUrl = (path) => {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_ORIGIN}${normalized}`;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// So'rovdan oldin tokenni sarlavhaga qo'shamiz
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token eskirgan bo'lsa (401), foydalanuvchini tizimdan chiqaramiz
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    // Login/register so'rovlaridagi 401 ni bu yerda ushlamaymiz
    const isAuthRequest = url.startsWith('/auth/');

    if (status === 401 && !isAuthRequest) {
      window.dispatchEvent(new Event('yaqinda:logout'));
    }
    return Promise.reject(error);
  }
);

// Xato javobidan foydalanuvchiga ko'rsatiladigan o'zbekcha xabarni olish
export const getApiError = (error) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  return "Server bilan aloqa bo'lmadi. Internetni tekshirib, qayta urinib ko'ring";
};

export default api;
