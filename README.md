# Yaqinda — Agro Bozor

Fermerlar, pitomniklar va xaridorlar uchun agro bozor, ombor, moliya daftari va AI Agro-Maslahatchi.
Loyiha ikki qismdan iborat:

- `src/` — Backend (Node.js, Express, MongoDB)
- `frontend/` — Frontend (React, Vite, Tailwind, PWA)

## Talablar

- Node.js 18 yoki yuqori
- MongoDB (lokal yoki MongoDB Atlas)

## 1. Backend sozlash

```bash
npm install
cp .env.example .env
```

`.env` faylini to'ldiring:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/yaqinda
JWT_SECRET=uzun-maxfiy-kalit
JWT_EXPIRES_IN=7d

# CORS: ruxsat etilgan frontend domenlari (vergul bilan)
CLIENT_URLS=http://localhost:5173,https://yaqinda.uz
# CORS_ALLOW_ALL=true   # vaqtincha barcha domenlarga ruxsat

# Ixtiyoriy: AI javoblari uchun
# GROQ_API_KEY=...
# OPENAI_API_KEY=...
```

Backendni ishga tushirish:

```bash
npm run dev     # ishlab chiqish (nodemon)
npm start       # oddiy ishga tushirish
```

Server: `http://localhost:5000`

## 2. Frontend sozlash

```bash
cd frontend
npm install
cp .env.example .env
```

`frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Ishga tushirish:

```bash
npm run dev       # http://localhost:5173
npm run build     # production build -> frontend/dist
npm run preview   # buildni tekshirish
```

Productionda `VITE_API_URL` ga backend domenini yozing, masalan:
`VITE_API_URL=https://yaqinda-api.onrender.com/api`

Rasmlar manzili (`/uploads/...`) ham shu `VITE_API_URL` asosidan avtomatik olinadi.

## 3. Test

Avval backend server ishlab turishi kerak. Keyin loyiha ildizida:

```bash
npm test
```

Skript Auth, Ombor, Moliya, Bozor, Admin panel va AI Maslahatchi bo'limlarini tekshiradi.
Admin testi uchun `ADMIN_PHONE` va `ADMIN_PASSWORD` ishlatiladi (standart: `+998900000000` / `admin12345`).
Boshqa serverga qarshi tekshirish:

```bash
API_URL=https://yaqinda-api.onrender.com npm test
```

Eslatma: test `+9989...` raqamli sinov foydalanuvchisini yaratadi. Uni MongoDB dan keyin o'chirib tashlash mumkin.

## Super Admin panel

Server birinchi marta ishga tushganda bazada admin bo'lmasa, avtomatik Super Admin yaratiladi:

- Telefon: `+998900000000`
- Parol: `admin12345`

Bu ma'lumotlar server konsoliga chiqariladi. `.env` orqali `ADMIN_PHONE` va `ADMIN_PASSWORD` ni o'zgartirish mumkin (birinchi yaratishdan oldin).

Admin panel: saytda admin bilan kirgandan keyin «Admin Panel» bo'limi ochiladi. Yangi e'lonlar avtomatik `pending` (tekshiruvda) holatida saqlanadi va admin tasdiqlagach bozorda chiqadi. Har bir foydalanuvchi «Bozor» sahifasidagi «Mening e'lonlarim» bo'limida o'z e'lonining holatini ko'radi.

## 4. Deploy (internetga joylash)

### Backend (Render, Railway yoki VPS)

1. Kodni GitHub ga yuklang.
2. Render/Railway da yangi Web Service yarating:
   - Build: `npm install`
   - Start: `npm start`
3. Environment o'zgaruvchilari: `PORT`, `MONGODB_URI` (Atlas), `JWT_SECRET`, `CLIENT_URLS` (frontend domeni), kerak bo'lsa `GROQ_API_KEY` yoki `OPENAI_API_KEY`.
4. `uploads/` papkasi uchun doimiy disk (persistent disk) ulang, aks holda yuklangan rasmlar qayta ishga tushganda o'chib ketadi.
5. CORS uchun `CLIENT_URLS` ga frontendning yakuniy domenini yozing.

### Frontend (Vercel, Netlify yoki o'z serveringiz)

1. Loyiha ildizini `frontend/` qilib ko'rsating.
2. Build buyrug'i: `npm run build`, chiqish papkasi: `dist`.
3. Environment: `VITE_API_URL=https://<backend-domen>/api`.
4. Deploydan keyin saytni telefonda oching. Header'dagi «O'rnatish» tugmasi yoki brauzer menyusi orqali ilovani bosh ekranga o'rnatish mumkin.

Muhim: PWA service worker faqat HTTPS da ishlaydi (localhost bundan mustasno).
