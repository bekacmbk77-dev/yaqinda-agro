// ============================================================
// O'ZBEKISTON DEMO SEED — 14 ta hudud bo'yicha real ko'rinishdagi
// fermerlar, pitomniklar va e'lonlarni bazaga avtomatik qo'shadi.
// ============================================================
const User = require('../models/User');
const Listing = require('../models/Listing');

const DEMO_PASSWORD = '123456';

// Ishonchli (tekshirilgan) Unsplash rasm havolalari
const IMG = {
  olma: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=800&q=80&auto=format&fit=crop',
  olma2: 'https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?w=800&q=80&auto=format&fit=crop',
  kochat: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=800&q=80&auto=format&fit=crop',
  kochat2: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80&auto=format&fit=crop',
  kochat3: 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?w=800&q=80&auto=format&fit=crop',
  kochat4: 'https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?w=800&q=80&auto=format&fit=crop',
  kochat5: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?w=800&q=80&auto=format&fit=crop',
  plant: 'https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=800&q=80&auto=format&fit=crop',
  plant2: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&q=80&auto=format&fit=crop',
  daraxt: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=800&q=80&auto=format&fit=crop',
  archa: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80&auto=format&fit=crop',
  omonqora: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80&auto=format&fit=crop',
  omonqora2: 'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?w=800&q=80&auto=format&fit=crop',
  uzum: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=800&q=80&auto=format&fit=crop',
  uzum2: 'https://images.unsplash.com/photo-1563114773-84221bd62daa?w=800&q=80&auto=format&fit=crop',
  pomidor: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=800&q=80&auto=format&fit=crop',
  pomidor2: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&q=80&auto=format&fit=crop',
  poliz: 'https://images.unsplash.com/photo-1571575173700-afb9492e6a50?w=800&q=80&auto=format&fit=crop',
  dala: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80&auto=format&fit=crop',
  dala2: 'https://images.unsplash.com/photo-1444858291040-58f756a3bdd6?w=800&q=80&auto=format&fit=crop',
  bugdoy: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800&q=80&auto=format&fit=crop',
  ferma: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=800&q=80&auto=format&fit=crop',
  ferma2: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=800&q=80&auto=format&fit=crop',
  ferma3: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800&q=80&auto=format&fit=crop',
  traktor: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=800&q=80&auto=format&fit=crop',
  traktor2: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&q=80&auto=format&fit=crop',
  traktor3: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=800&q=80&auto=format&fit=crop',
  issiqxona: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=800&q=80&auto=format&fit=crop',
  issiqxona2: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=800&q=80&auto=format&fit=crop',
  tuproq: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&q=80&auto=format&fit=crop',
  gullar: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800&q=80&auto=format&fit=crop',
  barg: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=800&q=80&auto=format&fit=crop',
  ormon: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=800&q=80&auto=format&fit=crop',
  ormon2: 'https://images.unsplash.com/photo-1511497584788-876760111969?w=800&q=80&auto=format&fit=crop',
  ormon3: 'https://images.unsplash.com/photo-1440342359743-84fcb8c21f21?w=800&q=80&auto=format&fit=crop',
};

// 14 ta hudud bo'yicha demo akkauntlar (barchasining paroli: 123456)
const ACCOUNTS = [
  // Andijon
  { fullName: 'Alisher Karimov', phone: '+998901110001', role: 'fermer', region: 'Andijon', district: 'Asaka' },
  { fullName: 'Zulfiya Toshpulatova', phone: '+998901110002', role: 'pitomnik', region: 'Andijon', district: 'Shahrixon' },
  // Buxoro
  { fullName: 'Rustam Yusupov', phone: '+998901110003', role: 'fermer', region: 'Buxoro', district: "G'ijduvon" },
  { fullName: 'Dilnoza Hamidova', phone: '+998901110004', role: 'pitomnik', region: 'Buxoro', district: 'Kogon' },
  // Farg'ona
  { fullName: 'Jasur Tursunov', phone: '+998901110005', role: 'fermer', region: "Farg'ona", district: "Marg'ilon" },
  { fullName: 'Munira Qodirova', phone: '+998901110006', role: 'pitomnik', region: "Farg'ona", district: 'Quva' },
  { fullName: 'Sherzod Abdullayev', phone: '+998901110007', role: 'fermer', region: "Farg'ona", district: "Farg'ona" },
  // Jizzax
  { fullName: 'Bahodir Eshmatov', phone: '+998901110008', role: 'fermer', region: 'Jizzax', district: "G'allaorol" },
  { fullName: 'Nargiza Sattorova', phone: '+998901110009', role: 'pitomnik', region: 'Jizzax', district: 'Zomin' },
  // Xorazm
  { fullName: 'Otabek Matkarimov', phone: '+998901110010', role: 'fermer', region: 'Xorazm', district: 'Urganch' },
  { fullName: 'Gavhar Rahimova', phone: '+998901110011', role: 'pitomnik', region: 'Xorazm', district: 'Xiva' },
  // Namangan
  { fullName: 'Ilhomjon Sobirov', phone: '+998901110012', role: 'fermer', region: 'Namangan', district: 'Chust' },
  { fullName: 'Shahnoza Mirzayeva', phone: '+998901110013', role: 'pitomnik', region: 'Namangan', district: 'Pop' },
  // Navoiy
  { fullName: 'Farrux Norqulov', phone: '+998901110014', role: 'fermer', region: 'Navoiy', district: 'Karmana' },
  { fullName: 'Malika Ergasheva', phone: '+998901110015', role: 'pitomnik', region: 'Navoiy', district: 'Nurota' },
  // Qashqadaryo
  { fullName: 'Eldor Ruzmetov', phone: '+998901110016', role: 'fermer', region: 'Qashqadaryo', district: 'Qarshi' },
  { fullName: 'Kamola Xolmatova', phone: '+998901110017', role: 'pitomnik', region: 'Qashqadaryo', district: 'Kitob' },
  { fullName: 'Anvar Tojiyev', phone: '+998901110018', role: 'fermer', region: 'Qashqadaryo', district: 'Shahrisabz' },
  // Qoraqalpog'iston
  { fullName: 'Daulet Jumaniyazov', phone: '+998901110019', role: 'fermer', region: "Qoraqalpog'iston Respublikasi", district: 'Nukus' },
  { fullName: 'Aygul Bekbergenova', phone: '+998901110020', role: 'pitomnik', region: "Qoraqalpog'iston Respublikasi", district: "Xo'jayli" },
  // Samarqand
  { fullName: "Akmal Jo'rayev", phone: '+998901110021', role: 'fermer', region: 'Samarqand', district: 'Samarqand' },
  { fullName: 'Gulnora Islomova', phone: '+998901110022', role: 'pitomnik', region: 'Samarqand', district: "Kattaqo'rg'on" },
  { fullName: 'Sanjar Mahmudov', phone: '+998901110023', role: 'fermer', region: 'Samarqand', district: 'Urgut' },
  // Sirdaryo
  { fullName: 'Ulugbek Nazarov', phone: '+998901110024', role: 'fermer', region: 'Sirdaryo', district: 'Guliston' },
  { fullName: 'Fotima Bekmuradova', phone: '+998901110025', role: 'pitomnik', region: 'Sirdaryo', district: 'Yangiyer' },
  // Surxondaryo
  { fullName: 'Zafar Xudoyberdiyev', phone: '+998901110026', role: 'fermer', region: 'Surxondaryo', district: 'Termiz' },
  { fullName: 'Dilbar Qurbonova', phone: '+998901110027', role: 'pitomnik', region: 'Surxondaryo', district: 'Denov' },
  // Toshkent viloyati (bazada "Toshkent" nomi bilan)
  { fullName: 'Behzod Qosimov', phone: '+998901110028', role: 'fermer', region: 'Toshkent', district: "Bo'ka" },
  { fullName: 'Ozoda Saidova', phone: '+998901110029', role: 'pitomnik', region: 'Toshkent', district: 'Parkent' },
  { fullName: 'Muzaffar Aliyev', phone: '+998901110030', role: 'fermer', region: 'Toshkent', district: 'Zangiota' },
  // Toshkent shahri
  { fullName: 'Nodirbek Yoldoshev', phone: '+998901110031', role: 'fermer', region: 'Toshkent shahri', district: 'Yakkasaroy' },
  { fullName: 'Laziza Umarova', phone: '+998901110032', role: 'pitomnik', region: 'Toshkent shahri', district: 'Mirzo Ulug\'bek' },
];

// 40+ ta real narxlardagi e'lonlar (sellerPhone bo'yicha egasi topiladi)
const LISTINGS = [
  // --- Samarqand ---
  {
    sellerPhone: '+998901110022', title: 'Samarqand Payvandlangan Olma ko\'chatlari',
    description: '2 yillik, payvandlangan "Golden Delicious" va "Jonatan" navlari. Ildizlari sog\'lom, kasalliksiz. O\'zingiz tanlab olasiz.',
    category: 'kochat', price: 25000, unit: 'dona', quantity: 1200, region: 'Samarqand', district: "Kattaqo'rg'on",
    image: IMG.olma, isVip: true, views: 342,
  },
  {
    sellerPhone: '+998901110021', title: 'Samarqanddan uzum ko\'chatlari (Husayni, Rizamat)',
    description: 'Yuqori hosildor uzum navlari. Har bir ko\'chat 2 yillik, payvandlangan. Ulgurji xaridorlarga chegirma bor.',
    category: 'kochat', price: 18000, unit: 'dona', quantity: 800, region: 'Samarqand', district: 'Samarqand',
    image: IMG.uzum, views: 189,
  },
  {
    sellerPhone: '+998901110023', title: 'Samarqand o\'rik va olxo\'ri ko\'chatlari',
    description: 'Urgutning mashhur o\'rik navlari. Ertapishar va kechpishar turlari mavjud. Tashishga qulay.',
    category: 'kochat', price: 20000, unit: 'dona', quantity: 650, region: 'Samarqand', district: 'Urgut',
    image: IMG.kochat, views: 97,
  },
  // --- Farg'ona ---
  {
    sellerPhone: '+998901110007', title: 'Farg\'ona Gilos ko\'chatlari',
    description: 'Mashhur Farg\'ona gilosi navlari. 2 yillik payvandlangan ko\'chatlar, yuqori hosildor. 100 tadan boshlab.',
    category: 'kochat', price: 30000, unit: 'dona', quantity: 900, region: "Farg'ona", district: "Farg'ona",
    image: IMG.kochat2, isVip: true, views: 415,
  },
  {
    sellerPhone: '+998901110005', title: 'Farg\'ona olma ko\'chatlari (Semerenko, Aidared)',
    description: 'Qishki saqlanadigan olma navlari. Ko\'chatlar 1.5-2 metr balandlikda, payvandlangan.',
    category: 'kochat', price: 22000, unit: 'dona', quantity: 1100, region: "Farg'ona", district: "Marg'ilon",
    image: IMG.olma2, views: 162,
  },
  {
    sellerPhone: '+998901110006', title: 'Farg\'ona Tezpishar Anor ko\'chatlari',
    description: 'Quva anorlari. Ko\'chatlar ildizli, ekishga to\'liq tayyor. Har bir daraxt 3 yildan keyin hosil beradi.',
    category: 'kochat', price: 28000, unit: 'dona', quantity: 500, region: "Farg'ona", district: 'Quva',
    image: IMG.plant, views: 124,
  },
  {
    sellerPhone: '+998901110005', title: 'Farg\'ona issiqxona pomidor urug\'lari',
    description: 'F1 gibrid, yuqori hosildor pomidor urug\'lari. Issiqxona va ochiq maydon uchun mos. 10 grammlik paketlar.',
    category: 'urug', price: 85000, unit: 'dona', quantity: 300, region: "Farg'ona", district: "Marg'ilon",
    image: IMG.pomidor, views: 88,
  },
  // --- Toshkent viloyati ---
  {
    sellerPhone: '+998901110029', title: 'Toshkent Pavloniya va Archa ko\'chatlari',
    description: 'Tez o\'suvchi Pavloniya daraxtlari va manzarali Archa ko\'chatlari. Bog\', hovli va ko\'cha bezatish uchun.',
    category: 'kochat', price: 45000, unit: 'dona', quantity: 700, region: 'Toshkent', district: 'Parkent',
    image: IMG.archa, isVip: true, views: 520,
  },
  {
    sellerPhone: '+998901110028', title: 'Bo\'ka chaqiruvchi olma ko\'chatlari',
    description: 'Bo\'ka tumanidagi mashhur bog\'dan payvandlangan olma ko\'chatlari. 2 yillik, kafolatli.',
    category: 'kochat', price: 24000, unit: 'dona', quantity: 1500, region: 'Toshkent', district: "Bo'ka",
    image: IMG.olma, views: 203,
  },
  {
    sellerPhone: '+998901110030', title: 'Toshkent Zangiota issiqxona bodring urug\'lari',
    description: 'Issiqxona uchun F1 bodring urug\'lari. Kasalliklarga chidamli, tez hosil beradi.',
    category: 'urug', price: 72000, unit: 'dona', quantity: 400, region: 'Toshkent', district: 'Zangiota',
    image: IMG.issiqxona, views: 76,
  },
  {
    sellerPhone: '+998901110030', title: 'Traktor MTZ-80 ijarasi',
    description: 'MTZ-80 traktori haydovchi bilan ijaraga beriladi. Yer haydash, ekish, tashish ishlari. Toshkent viloyati bo\'ylab.',
    category: 'agro-mahsulot', price: 250000, unit: 'dona', quantity: 5, region: 'Toshkent', district: 'Zangiota',
    image: IMG.traktor, isVip: true, views: 610,
  },
  {
    sellerPhone: '+998901110028', title: 'Tomchilatib sug\'orish shlanglari',
    description: 'Tomchilatib sug\'orish uchun 16mm shlanglar, tomizgichlar va filtrlar. 100 metrlik rulolar.',
    category: 'agro-mahsulot', price: 120000, unit: 'dona', quantity: 150, region: 'Toshkent', district: "Bo'ka",
    image: IMG.issiqxona2, views: 148,
  },
  // --- Toshkent shahri ---
  {
    sellerPhone: '+998901110032', title: 'Toshkent manzarali gullar va ko\'p yillik o\'simliklar',
    description: 'Toshkent shahridagi pitomnikdan manzarali gullar, atirgul va ko\'p yillik o\'simliklar. Shahar bo\'ylab yetkazib beramiz.',
    category: 'kochat', price: 15000, unit: 'dona', quantity: 1000, region: 'Toshkent shahri', district: "Mirzo Ulug'bek",
    image: IMG.gullar, views: 267,
  },
  {
    sellerPhone: '+998901110031', title: 'Toshkent xona o\'simliklari uchun tuproq va o\'g\'it',
    description: 'Tayyor tuproq aralashmasi va organik o\'g\'it. Xona o\'simliklari va issiqxona uchun.',
    category: 'ogit', price: 35000, unit: 'qop', quantity: 200, region: 'Toshkent shahri', district: 'Yakkasaroy',
    image: IMG.tuproq, views: 59,
  },
  {
    sellerPhone: '+998901110031', title: 'Toshkent limon daraxti ko\'chatlari',
    description: 'Uyda yetishtirish uchun limon daraxti ko\'chatlari. Meva beradigan, 2 yillik.',
    category: 'kochat', price: 55000, unit: 'dona', quantity: 120, region: 'Toshkent shahri', district: 'Yakkasaroy',
    image: IMG.kochat3, views: 143,
  },
  // --- Andijon ---
  {
    sellerPhone: '+998901110002', title: 'Andijon olma va nok ko\'chatlari',
    description: 'Andijon viloyatida yetishtirilgan payvandlangan olma va nok ko\'chatlari. Sotuvga tayyor.',
    category: 'kochat', price: 21000, unit: 'dona', quantity: 950, region: 'Andijon', district: 'Shahrixon',
    image: IMG.kochat2, views: 112,
  },
  {
    sellerPhone: '+998901110001', title: 'Andijon Asaka gilos ko\'chatlari',
    description: 'Asaka tumani gilos navlari. Ko\'chatlar sog\'lom va payvandlangan. Ulgurji narxlar mavjud.',
    category: 'kochat', price: 27000, unit: 'dona', quantity: 600, region: 'Andijon', district: 'Asaka',
    image: IMG.plant2, views: 94,
  },
  {
    sellerPhone: '+998901110001', title: 'Andijon poliz urug\'lari (qovun, tarvuz)',
    description: 'Mahalliy qovun va tarvuz urug\'lari. Yuqori hosildor, shirin navlar.',
    category: 'urug', price: 45000, unit: 'kg', quantity: 80, region: 'Andijon', district: 'Asaka',
    image: IMG.poliz, views: 71,
  },
  // --- Buxoro ---
  {
    sellerPhone: '+998901110004', title: 'Buxoro anor ko\'chatlari (Sharqiy navlar)',
    description: 'Buxoro iqlimiga mos anor ko\'chatlari. Qurg\'oqchilikka chidamli, yuqori hosildor.',
    category: 'kochat', price: 26000, unit: 'dona', quantity: 700, region: 'Buxoro', district: 'Kogon',
    image: IMG.plant, views: 105,
  },
  {
    sellerPhone: '+998901110003', title: 'Buxoro G\'ijduvon uzum ko\'chatlari',
    description: 'G\'ijduvon uzum navlari. Payvandlangan ko\'chatlar, tez hosilga kiradi.',
    category: 'kochat', price: 17000, unit: 'dona', quantity: 650, region: 'Buxoro', district: "G'ijduvon",
    image: IMG.uzum2, views: 138,
  },
  {
    sellerPhone: '+998901110003', title: 'Buxoro qishloq xo\'jaligi uchun kaliy o\'g\'iti',
    description: 'Kaliy o\'g\'iti, 50 kg lik qoplarda. Paxta, uzum va meva daraxtlari uchun.',
    category: 'ogit', price: 135000, unit: 'qop', quantity: 300, region: 'Buxoro', district: "G'ijduvon",
    image: IMG.tuproq, views: 47,
  },
  // --- Qashqadaryo ---
  {
    sellerPhone: '+998901110016', title: 'Qashqadaryo Karbamid va Selitra o\'g\'itlari',
    description: 'Karbamid (urea) va ammoniy selitra o\'g\'itlari. 50 kg qoplarda, omborning o\'zidan olish mumkin.',
    category: 'ogit', price: 240000, unit: 'qop', quantity: 500, region: 'Qashqadaryo', district: 'Qarshi',
    image: IMG.bugdoy, isVip: true, views: 384,
  },
  {
    sellerPhone: '+998901110017', title: 'Qashqadaryo Kitob gilos va o\'rik ko\'chatlari',
    description: 'Kitob tumani mashhur gilos va o\'rik ko\'chatlari. Payvandlangan, kasalliksiz.',
    category: 'kochat', price: 29000, unit: 'dona', quantity: 850, region: 'Qashqadaryo', district: 'Kitob',
    image: IMG.kochat4, views: 176,
  },
  {
    sellerPhone: '+998901110018', title: 'Shahrisabz yong\'oq ko\'chatlari',
    description: 'Shahrisabz yong\'oq ko\'chatlari. Tez o\'sadigan, yuqori sifatli meva beradi.',
    category: 'kochat', price: 35000, unit: 'dona', quantity: 400, region: 'Qashqadaryo', district: 'Shahrisabz',
    image: IMG.daraxt, views: 82,
  },
  {
    sellerPhone: '+998901110016', title: 'Qarshi davolovchi dorilar va o\'simlik vositalari',
    description: 'Bog\' va ekinlar uchun zararkunandalarga qarshi vositalar. Original mahsulotlar.',
    category: 'dori', price: 65000, unit: 'litr', quantity: 120, region: 'Qashqadaryo', district: 'Qarshi',
    image: IMG.barg, views: 63,
  },
  // --- Surxondaryo ---
  {
    sellerPhone: '+998901110027', title: 'Surxondaryo limon va sitrus ko\'chatlari',
    description: 'Surxondaryo issiq iqlimida yetishtirilgan limon ko\'chatlari. Issiqxonada yaxshi o\'sadi.',
    category: 'kochat', price: 40000, unit: 'dona', quantity: 350, region: 'Surxondaryo', district: 'Denov',
    image: IMG.plant2, views: 131,
  },
  {
    sellerPhone: '+998901110026', title: 'Termiz qovun va tarvuz urug\'lari',
    description: 'Surxondaryo uchun tezpishar qovun va tarvuz urug\'lari. Issiq iqlimga mos.',
    category: 'urug', price: 50000, unit: 'kg', quantity: 60, region: 'Surxondaryo', district: 'Termiz',
    image: IMG.poliz, views: 58,
  },
  {
    sellerPhone: '+998901110026', title: 'Surxondaryo anor ko\'chatlari',
    description: 'Termiz anor navlari. Ko\'chatlar 2 yillik, ildizlari kuchli.',
    category: 'kochat', price: 23000, unit: 'dona', quantity: 700, region: 'Surxondaryo', district: 'Termiz',
    image: IMG.kochat5, views: 110,
  },
  // --- Jizzax ---
  {
    sellerPhone: '+998901110008', title: 'Jizzax G\'allaorol bug\'doy urug\'lari',
    description: 'Yuqori hosildor kuzgi bug\'doy urug\'lari. Sertifikatlangan, 50 kg qoplarda.',
    category: 'urug', price: 320000, unit: 'qop', quantity: 200, region: 'Jizzax', district: "G'allaorol",
    image: IMG.bugdoy, views: 156,
  },
  {
    sellerPhone: '+998901110009', title: 'Jizzax Zomin archa ko\'chatlari',
    description: 'Zomin tog\'laridan keltirilgan archa ko\'chatlari. Manzarali va chidamli.',
    category: 'kochat', price: 38000, unit: 'dona', quantity: 500, region: 'Jizzax', district: 'Zomin',
    image: IMG.ormon, views: 98,
  },
  {
    sellerPhone: '+998901110008', title: 'Jizzax olma ko\'chatlari (payvandlangan)',
    description: 'Jizzax iqlimiga mos olma ko\'chatlari. Payvandlangan, 2 yillik.',
    category: 'kochat', price: 20000, unit: 'dona', quantity: 900, region: 'Jizzax', district: "G'allaorol",
    image: IMG.olma2, views: 87,
  },
  // --- Sirdaryo ---
  {
    sellerPhone: '+998901110024', title: 'Sirdaryo Guliston paxta urug\'lari',
    description: 'Sertifikatlangan paxta urug\'lari. Yuqori hosildor, mahalliy iqlimga mos.',
    category: 'urug', price: 480000, unit: 'qop', quantity: 150, region: 'Sirdaryo', district: 'Guliston',
    image: IMG.dala, views: 134,
  },
  {
    sellerPhone: '+998901110025', title: 'Sirdaryo pomidor ko\'chatlari',
    description: 'Issiqxona va ochiq maydon uchun tayyor pomidor ko\'chatlari.',
    category: 'kochat', price: 5000, unit: 'dona', quantity: 2000, region: 'Sirdaryo', district: 'Yangiyer',
    image: IMG.pomidor2, views: 92,
  },
  {
    sellerPhone: '+998901110025', title: 'Sirdaryo stallik ko\'chatlari',
    description: 'Tayyor pomidor ko\'chatlari, 20 kunlik. Kasalliksiz, sog\'lom.',
    category: 'kochat', price: 4500, unit: 'dona', quantity: 3000, region: 'Sirdaryo', district: 'Yangiyer',
    image: IMG.issiqxona, views: 67,
  },
  // --- Navoiy ---
  {
    sellerPhone: '+998901110014', title: 'Navoiy Karmana o\'rik ko\'chatlari',
    description: 'Navoiy iqlimiga mos o\'rik navlari. Ertapishar va shirin.',
    category: 'kochat', price: 19000, unit: 'dona', quantity: 800, region: 'Navoiy', district: 'Karmana',
    image: IMG.plant, views: 77,
  },
  {
    sellerPhone: '+998901110015', title: 'Navoiy Nurota tog\' o\'rmon ko\'chatlari',
    description: 'Tog\'li hududlar uchun chidamli daraxt ko\'chatlari: qayrag\'och, terak, archa.',
    category: 'kochat', price: 15000, unit: 'dona', quantity: 1200, region: 'Navoiy', district: 'Nurota',
    image: IMG.ormon2, views: 64,
  },
  {
    sellerPhone: '+998901110014', title: 'Navoiy fermer xo\'jaligi uchun selektra',
    description: 'Ammoniy selitra o\'g\'iti, 50 kg qoplarda. Katta miqdorda chegirma.',
    category: 'ogit', price: 210000, unit: 'qop', quantity: 400, region: 'Navoiy', district: 'Karmana',
    image: IMG.dala2, views: 52,
  },
  // --- Namangan ---
  {
    sellerPhone: '+998901110012', title: 'Namangan Chust olxo\'ri va olcha ko\'chatlari',
    description: 'Chust tumani mashhur olxo\'ri va olcha navlari. Payvandlangan ko\'chatlar.',
    category: 'kochat', price: 24000, unit: 'dona', quantity: 750, region: 'Namangan', district: 'Chust',
    image: IMG.kochat, views: 118,
  },
  {
    sellerPhone: '+998901110013', title: 'Namangan Pop anor ko\'chatlari',
    description: 'Pop anorlari. Shirin va yirik mevalar. Ko\'chatlar 2 yillik.',
    category: 'kochat', price: 25000, unit: 'dona', quantity: 550, region: 'Namangan', district: 'Pop',
    image: IMG.plant2, views: 86,
  },
  {
    sellerPhone: '+998901110012', title: 'Namangan marza o\'g\'itlari',
    description: 'Organik o\'g\'it (go\'ng) va kompost. Yer unumdorligini oshiradi.',
    category: 'ogit', price: 95000, unit: 'tonna', quantity: 30, region: 'Namangan', district: 'Chust',
    image: IMG.ferma, views: 43,
  },
  // --- Xorazm ---
  {
    sellerPhone: '+998901110010', title: 'Xorazm Urganch poliz urug\'lari',
    description: 'Xorazm qovunlari urug\'lari. Mashhur "Gulobi" va "Ichonqala" navlari.',
    category: 'urug', price: 40000, unit: 'kg', quantity: 90, region: 'Xorazm', district: 'Urganch',
    image: IMG.poliz, views: 102,
  },
  {
    sellerPhone: '+998901110011', title: 'Xorazm Xiva manzarali gullar ko\'chatlari',
    description: 'Xiva pitomnikidan atirgul, o\'simlik va manzarali gullar ko\'chatlari.',
    category: 'kochat', price: 12000, unit: 'dona', quantity: 1500, region: 'Xorazm', district: 'Xiva',
    image: IMG.gullar, views: 127,
  },
  {
    sellerPhone: '+998901110010', title: 'Xorazm guruch urug\'lari',
    description: 'Xorazm guruchi uchun yuqori sifatli urug\'lar. Hosildor navlar.',
    category: 'urug', price: 18000, unit: 'kg', quantity: 150, region: 'Xorazm', district: 'Urganch',
    image: IMG.ferma2, views: 61,
  },
  // --- Qoraqalpog'iston ---
  {
    sellerPhone: '+998901110019', title: 'Nukus qurg\'oqchilikka chidamli ko\'chatlar',
    description: 'Qoraqalpog\'iston iqlimiga mos terak, qayrag\'och va saksovul ko\'chatlari.',
    category: 'kochat', price: 14000, unit: 'dona', quantity: 1000, region: "Qoraqalpog'iston Respublikasi", district: 'Nukus',
    image: IMG.ormon3, views: 73,
  },
  {
    sellerPhone: '+998901110020', title: 'Xo\'jayli sabzavot urug\'lari',
    description: 'Qurg\'oqchilikka chidamli sabzavot urug\'lari: sabzi, piyoz, turp.',
    category: 'urug', price: 30000, unit: 'kg', quantity: 70, region: "Qoraqalpog'iston Respublikasi", district: "Xo'jayli",
    image: IMG.ferma3, views: 49,
  },
  {
    sellerPhone: '+998901110019', title: 'Nukus traktor xizmatlari',
    description: 'Traktor bilan yer haydash va tashish xizmatlari. Qoraqalpog\'iston bo\'ylab.',
    category: 'agro-mahsulot', price: 220000, unit: 'dona', quantity: 10, region: "Qoraqalpog'iston Respublikasi", district: 'Nukus',
    image: IMG.traktor2, views: 85,
  },
  // --- Qo'shimcha e'lonlar ---
  {
    sellerPhone: '+998901110029', title: 'Toshkent issiqxona qurish uchun polikarbonat',
    description: 'Issiqxona uchun polikarbonat va karkas materiallari. O\'rnatish xizmati bilan.',
    category: 'agro-mahsulot', price: 180000, unit: 'dona', quantity: 60, region: 'Toshkent', district: 'Parkent',
    image: IMG.issiqxona2, views: 96,
  },
  {
    sellerPhone: '+998901110007', title: 'Farg\'ona olma va shirin mevalar',
    description: 'Farg\'ona bog\'laridan yangi uzilgan olma. Ulgurji va chakana sotiladi.',
    category: 'agro-mahsulot', price: 12000, unit: 'kg', quantity: 5000, region: "Farg'ona", district: "Farg'ona",
    image: IMG.olma, views: 211,
  },
  {
    sellerPhone: '+998901110021', title: 'Samarqand uzum ko\'chatlari (ulgurji)',
    description: 'Uzum ko\'chatlari ulgurji narxlarda. 500 tadan boshlab yetkazib beriladi.',
    category: 'kochat', price: 15000, unit: 'dona', quantity: 1200, region: 'Samarqand', district: 'Samarqand',
    image: IMG.uzum, views: 109,
  },
  {
    sellerPhone: '+998901110032', title: 'Toshkent daraxt va buta ko\'chatlari',
    description: 'Manzarali daraxt va buta ko\'chatlari. Shahar hovlilari va bog\'lar uchun.',
    category: 'kochat', price: 28000, unit: 'dona', quantity: 400, region: 'Toshkent shahri', district: "Mirzo Ulug'bek",
    image: IMG.daraxt, views: 154,
  },
];

// Seed funksiyasi: mavjud yozuvlarni dublikatsiya qilmaydi
const seedUzbekistan = async ({ verbose = true } = {}) => {
  const phoneToUser = new Map();
  let usersCreated = 0;
  let listingsCreated = 0;

  // 1. Akkauntlarni yaratish
  for (const acc of ACCOUNTS) {
    let user = await User.findOne({ phone: acc.phone });
    if (!user) {
      user = await User.create({
        fullName: acc.fullName,
        phone: acc.phone,
        password: DEMO_PASSWORD,
        role: acc.role,
        region: acc.region,
        district: acc.district,
        isActive: true,
      });
      usersCreated += 1;
    }
    phoneToUser.set(acc.phone, user);
  }

  // 2. E'lonlarni yaratish (bir xil sarlavha mavjud bo'lsa o'tkazib yuboramiz)
  for (const item of LISTINGS) {
    const existing = await Listing.findOne({ title: item.title });
    if (existing) continue;

    const seller = phoneToUser.get(item.sellerPhone);
    if (!seller) continue;

    await Listing.create({
      seller: seller._id,
      title: item.title,
      description: item.description,
      category: item.category,
      price: item.price,
      unit: item.unit,
      quantity: item.quantity,
      region: item.region,
      district: item.district,
      image: item.image,
      images: [item.image],
      status: 'approved',
      isVip: Boolean(item.isVip),
      views: item.views || 0,
    });
    listingsCreated += 1;
  }

  const result = { usersCreated, listingsCreated };
  if (verbose) {
    console.log(
      `Demo seed tugadi: ${usersCreated} ta akkaunt, ${listingsCreated} ta e'lon qo'shildi (parol: ${DEMO_PASSWORD})`
    );
  }
  return result;
};

module.exports = seedUzbekistan;
module.exports.seedUzbekistan = seedUzbekistan;
module.exports.DEMO_PASSWORD = DEMO_PASSWORD;
