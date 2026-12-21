// ============================================================
// YANGI MODULLAR DEMO MA'LUMOTLARI
// Yangiliklar, eksportchilar, ustalar va sertifikatlangan pitomniklar
// ============================================================

const NEWS_SEED = [
  {
    title: "O'zbekistonda bahorgi ko'chat ekish mavsumi boshlandi",
    summary: "Mart oyidan boshlab barcha viloyatlarda ko'chat ekish ishlari jadallashmoqda. Davlat subsidiyalari ham e'lon qilindi.",
    content:
      "O'zbekistonda bahorgi ko'chat ekish mavsumi rasman boshlandi. Barcha viloyat va tumanlarda fermerlar meva daraxtlari, manzarali va himoya daraxtlarini ekish ishlarini boshladilar. Ekologiya vazirligi tomonidan 'Yashil Makon' loyihasi doirasida 200 million dona ko'chat ekish rejalashtirilgan. Fermerlar imtiyozli kredit va subsidiyalar orqali ko'chat xarid qilishlari mumkin. Pitomniklar esa sifatli, sertifikatlangan ko'chatlar bilan ta'minlashga tayyor.",
    category: 'Yangilik',
    image: '',
  },
  {
    title: "Yashil Makon loyihasi: 2026 yilda 200 million ko'chat ekiladi",
    summary: "Ekologiya vazirligi 2026 yil uchun Yashil Makon dasturini e'lon qildi. Har bir viloyatga ko'chat kvotalari ajratildi.",
    content:
      "'Yashil Makon' umummilliy loyihasi doirasida 2026 yilda 200 million dona daraxt va buta ko'chatlari ekish rejalashtirilmoqda. Dasturda barcha viloyatlar, tumanlar va mahallalar ishtirok etadi. Har bir ekilgan daraxt hisobga olinadi va 'Yaqinda' platformasida raqamli pasport bilan qayd etiladi. Loyiha doirasida sug'orish tizimlari, tomchilatib sug'orish va mulchalash ishlari ham amalga oshiriladi.",
    category: 'Yashil Makon',
    image: '',
  },
  {
    title: "Fermerlarga yangi subsidiya: ko'chat xaridi 30% qoplanadi",
    summary: "Qishloq xo'jaligi vazirligi ko'chat xaridi xarajatlarining 30 foizini qoplash dasturini ishga tushirdi.",
    content:
      "Qishloq xo'jaligi vazirligi fermerlar uchun yangi subsidiya dasturini e'lon qildi. Dastur doirasida meva va manzarali daraxt ko'chatlari xaridi xarajatlarining 30 foizi davlat tomonidan qoplanadi. Ariza topshirish uchun fermer ko'chat xarid cheki, yer hujjati va ekish rejasi bilan ariza berishi kerak. Dastur 1-martdan 1-maygacha amal qiladi. Batafsil ma'lumot 'Kredit va Subsidiyalar' bo'limida.",
    category: 'Subsidiya',
    image: '',
  },
  {
    title: "O'zbek mevalari eksporti 2025 yilda 1.2 mlrd dollarga yetdi",
    summary: "O'tgan yilda O'zbekiston qishloq xo'jaligi mahsulotlari eksporti 1.2 milliard dollarni tashkil etdi. Asosiy xaridorlar Rossiya, Xitoy va Yevropa.",
    content:
      "2025 yilda O'zbekiston qishloq xo'jaligi va oziq-ovqat mahsulotlari eksporti 1.2 milliard AQSh dollariga yetdi. Asosiy eksport mahsulotlari: uzum, anor, o'rik, olma, bodom va quruq mevalar. Asosiy xaridor davlatlar: Rossiya, Xitoy, Qozog'iston, Turkiya va Yevropa Ittifoqi. 'Yaqinda' platformasida eksportchilar va ulgurji xaridorlar tarmog'i orqali fermerlar to'g'ridan-to'g'ri eksport buyurtmalari olishlari mumkin.",
    category: 'Eksport',
    image: '',
  },
  {
    title: "Tomchilatib sug'orish tizimlari uchun imtiyozli kredit",
    summary: "Sug'orish tizimlarini o'rnatish uchun 14% yillik foiz stavkasi bilan uzoq muddatli kredit ajratiladi.",
    content:
      "Fermerlar va pitomniklar uchun tomchilatib sug'orish tizimlarini o'rnatish xarajatlarini qoplash uchun imtiyozli kredit dasturi ishga tushirildi. Kredit 14% yillik foiz stavkasi, 84 oy muddat va 12 oy imtiyozli davr bilan beriladi. Ariza topshirish uchun yer hujjati, texnik loyiha va kafolat kerak. Batafsil 'Kredit va Subsidiyalar' bo'limida.",
    category: 'Subsidiya',
    image: '',
  },
  {
    title: "Pitomniklar sertifikatlash tizimi joriy etildi",
    summary: "Endi pitomniklar ko'karish foizi va nav kafolati bo'yicha sertifikatlanadi. Sertifikatlangan pitomniklar 'Yaqinda' reytingida ko'rsatiladi.",
    content:
      "Qishloq xo'jaligi vazirligi pitomniklarni sertifikatlash tizimini joriy etdi. Sertifikatlash ko'karish foizi (kamida 90%), nav kafolati va mijozlar bahosi asosida amalga oshiriladi. Sertifikatlangan pitomniklar 'Yaqinda' platformasida 'Sertifikatlangan Pitomniklar Reytingi' bo'limida ko'rsatiladi. Fermerlar va xaridorlar faqat sertifikatlangan pitomniklardan ko'chat sotib olishlari tavsiya etiladi.",
    category: 'Yashil Makon',
    image: '',
  },
];

const EXPORTERS_SEED = [
  {
    companyName: "O'zbekiston Meva Eksport Markazi",
    country: "O'zbekiston",
    region: 'Toshkent',
    products: ['Anor', 'Uzum', 'O\'rik', 'Olma'],
    minVolume: '10 tonna / oy',
    priceRange: '8 000 – 25 000 so\'m/kg',
    phone: '+998901234560',
    email: 'export@meva.uz',
    description: "Yirik ulgurji xaridor. Meva va sabzavotlarni Rossiya va Xitoyga eksport qiladi.",
    isVerified: true,
    status: 'approved',
  },
  {
    companyName: 'Central Asia Agro Trade',
    country: "Qozog'iston",
    region: "Qozog'iston",
    products: ['Bodom', 'Pista', 'Yong\'oq'],
    minVolume: '5 tonna / oy',
    priceRange: '15 000 – 60 000 so\'m/kg',
    phone: '+77012345678',
    email: 'trade@caagro.kz',
    description: "Qozog'iston bozoriga quruq mevalar va yong'oq yetkazib beruvchi ulgurji xaridor.",
    isVerified: true,
    status: 'approved',
  },
  {
    companyName: 'Xinjiang Fruit Import Co.',
    country: 'Xitoy',
    region: 'Xitoy',
    products: ['Anor', 'Uzum', 'Qovun'],
    minVolume: '20 tonna / oy',
    priceRange: '10 000 – 30 000 so\'m/kg',
    phone: '+8613800138000',
    email: 'import@xinjiangfruit.cn',
    description: "Xitoy bozoriga O'zbekiston mevalarini import qiluvchi yirik kompaniya.",
    isVerified: true,
    status: 'approved',
  },
  {
    companyName: 'Moskva Agro Bozor OOO',
    country: 'Rossiya',
    region: 'Rossiya',
    products: ['Olma', 'Nok', 'Olcha'],
    minVolume: '15 tonna / oy',
    priceRange: '6 000 – 18 000 so\'m/kg',
    phone: '+74951234567',
    email: 'info@moskvaagro.ru',
    description: "Moskva va Markaziy Rossiya bozorlariga meva yetkazib beruvchi ulgurji xaridor.",
    isVerified: true,
    status: 'approved',
  },
  {
    companyName: 'Samarkand Food Processing Plant',
    country: "O'zbekiston",
    region: 'Samarqand',
    products: ['Olma', 'O\'rik', 'Shaftoli'],
    minVolume: '30 tonna / oy',
    priceRange: '4 000 – 12 000 so\'m/kg',
    phone: '+998901234561',
    email: 'plant@samfood.uz',
    description: "Qayta ishlash zavodi. Mevalarni qayta ishlash va konserva ishlab chiqarish uchun xom ashyo sotib oladi.",
    isVerified: true,
    status: 'approved',
  },
  {
    companyName: 'Fergana Valley Dried Fruits',
    country: "O'zbekiston",
    region: "Farg'ona",
    products: ['Uzum', 'O\'rik', 'Anjir'],
    minVolume: '8 tonna / oy',
    priceRange: '12 000 – 40 000 so\'m/kg',
    phone: '+998901234562',
    email: 'dried@ferganafruits.uz',
    description: "Quruq mevalar ishlab chiqaruvchi. Xom ashyo sifatida uzum, o'rik va anjir sotib oladi.",
    isVerified: true,
    status: 'approved',
  },
  {
    companyName: 'Ankara Agro Import',
    country: 'Turkiya',
    region: 'Turkiya',
    products: ['Anor', 'Bodom', 'Pista'],
    minVolume: '12 tonna / oy',
    priceRange: '10 000 – 55 000 so\'m/kg',
    phone: '+903121234567',
    email: 'import@ankaraagro.tr',
    description: "Turkiya bozoriga anor, bodom va pista import qiluvchi ulgurji xaridor.",
    isVerified: true,
    status: 'approved',
  },
  {
    companyName: 'Bukhara Cotton & Agro',
    country: "O'zbekiston",
    region: 'Buxoro',
    products: ['Paxta', 'Bug\'doy', 'Sabzi'],
    minVolume: '50 tonna / oy',
    priceRange: '3 000 – 9 000 so\'m/kg',
    phone: '+998901234563',
    email: 'info@bukharaagro.uz',
    description: "Buxoro viloyatida paxta va don mahsulotlarini ulgurji sotib oluvchi kompaniya.",
    isVerified: true,
    status: 'approved',
  },
];

const SPECIALISTS_SEED = [
  { fullName: 'Aziz Karimov', specialty: 'Payvandchi usta', region: 'Toshkent', district: 'Qibray', experienceYears: 12, price: '15 000 – 25 000 so\'m / ko\'chat', rating: 4.9, reviewsCount: 87, phone: '+998901111001', description: "Olma, nok va o'rik payvandlash bo'yicha tajribali usta. 12 yil tajriba.", isVerified: true },
  { fullName: 'Bekzod Toshmatov', specialty: 'Payvandchi usta', region: 'Samarqand', district: 'Urgut', experienceYears: 8, price: '12 000 – 20 000 so\'m / ko\'chat', rating: 4.7, reviewsCount: 54, phone: '+998901111002', description: "Bodom va pistashka payvandlash bo'yicha mutaxassis.", isVerified: true },
  { fullName: 'Dilshod Rahimov', specialty: "Daraxt butovchi", region: 'Farg\'ona', district: "Qo'qon", experienceYears: 15, price: '50 000 – 120 000 so\'m / daraxt', rating: 4.8, reviewsCount: 120, phone: '+998901111003', description: "Katta mevali daraxtlarni shakllantirish va budash bo'yicha 15 yillik tajriba.", isVerified: true },
  { fullName: 'Eldor Yusupov', specialty: "Daraxt butovchi", region: 'Andijon', district: 'Andijon', experienceYears: 10, price: '40 000 – 90 000 so\'m / daraxt', rating: 4.6, reviewsCount: 63, phone: '+998901111004', description: "Olma va nok bog'larini budash va shakllantirish.", isVerified: true },
  { fullName: 'Farrux Nazarov', specialty: 'Agronom', region: 'Toshkent', district: 'Zangiota', experienceYears: 18, price: '200 000 – 500 000 so\'m / konsultatsiya', rating: 4.9, reviewsCount: 210, phone: '+998901111005', description: "Tuproq tahlili, o'g'itlash va kasalliklarni davolash bo'yicha agronom-maslahatchi.", isVerified: true },
  { fullName: 'Gulnoza Abdullayeva', specialty: 'Agronom', region: 'Samarqand', district: 'Samarqand', experienceYears: 14, price: '150 000 – 400 000 so\'m / konsultatsiya', rating: 4.8, reviewsCount: 95, phone: '+998901111006', description: "Bog'dorchilik va sabzavotchilik bo'yicha agronom. Kasalliklarni aniqlash va davolash.", isVerified: true },
  { fullName: 'Hamid Qodirov', specialty: "Tomchilatib sug'orish ustasi", region: 'Xorazm', district: 'Urganch', experienceYears: 9, price: '500 000 – 2 000 000 so\'m / tizim', rating: 4.7, reviewsCount: 48, phone: '+998901111007', description: "Tomchilatib sug'orish tizimlarini loyihalash va o'rnatish.", isVerified: true },
  { fullName: 'Islom Tursunov', specialty: "Tomchilatib sug'orish ustasi", region: 'Buxoro', district: 'Buxoro', experienceYears: 7, price: '400 000 – 1 500 000 so\'m / tizim', rating: 4.5, reviewsCount: 37, phone: '+998901111008', description: "Quruq iqlim uchun tomchilatib sug'orish tizimlari o'rnatish.", isVerified: true },
  { fullName: 'Jasur Ergashev', specialty: 'Payvandchi usta', region: 'Namangan', district: 'Namangan', experienceYears: 11, price: '13 000 – 22 000 so\'m / ko\'chat', rating: 4.8, reviewsCount: 72, phone: '+998901111009', description: "Shaftoli va o'rik payvandlash bo'yicha mutaxassis.", isVerified: true },
  { fullName: 'Kamola Saidova', specialty: 'Agronom', region: 'Qashqadaryo', district: 'Shahrisabz', experienceYears: 16, price: '180 000 – 450 000 so\'m / konsultatsiya', rating: 4.9, reviewsCount: 134, phone: '+998901111010', description: "Shahrisabz va Kitob bog'dorchiligi bo'yicha agronom-maslahatchi.", isVerified: true },
];

const VERIFIED_NURSERIES_SEED = [
  { name: "Toshkent Agro Pitomnigi", region: 'Toshkent', district: 'Qibray', survivalRate: 97, varietyGuarantee: true, rating: 4.9, reviewsCount: 320, seedlingsCount: 15000, phone: '+998901222001', description: "Sertifikatlangan meva ko'chatlari. 97% ko'karish kafolati.", isVerified: true },
  { name: "Samarqand Bog'dorchilik Markazi", region: 'Samarqand', district: 'Urgut', survivalRate: 96, varietyGuarantee: true, rating: 4.8, reviewsCount: 245, seedlingsCount: 12000, phone: '+998901222002', description: "Olma, nok, o'rik navlari. Nav kafolati bilan.", isVerified: true },
  { name: "Farg'ona Vodiysi Pitomnigi", region: "Farg'ona", district: "Qo'qon", survivalRate: 95, varietyGuarantee: true, rating: 4.7, reviewsCount: 198, seedlingsCount: 10000, phone: '+998901222003', description: "Bodom va pistashka ko'chatlari. Qurg'oqchilikka chidamli navlar.", isVerified: true },
  { name: "Andijon Ko'chat Markazi", region: 'Andijon', district: 'Andijon', survivalRate: 96, varietyGuarantee: true, rating: 4.8, reviewsCount: 176, seedlingsCount: 9000, phone: '+998901222004', description: "Anor va uzum ko'chatlari. Yuqori ko'karish foizi.", isVerified: true },
  { name: "Xorazm Agro Pitomnigi", region: 'Xorazm', district: 'Urganch', survivalRate: 94, varietyGuarantee: true, rating: 4.6, reviewsCount: 142, seedlingsCount: 7000, phone: '+998901222005', description: "Anor va tut ko'chatlari. Sho'rga chidamli navlar.", isVerified: true },
  { name: "Buxoro Quruq Iqlim Pitomnigi", region: 'Buxoro', district: 'Buxoro', survivalRate: 93, varietyGuarantee: true, rating: 4.5, reviewsCount: 118, seedlingsCount: 6000, phone: '+998901222006', description: "Bodom va pistashka. Quruq iqlim uchun mos navlar.", isVerified: true },
  { name: "Namangan Bog'dorchilik Pitomnigi", region: 'Namangan', district: 'Namangan', survivalRate: 96, varietyGuarantee: true, rating: 4.7, reviewsCount: 160, seedlingsCount: 8500, phone: '+998901222007', description: "Shaftoli va o'rik ko'chatlari. Nav kafolati.", isVerified: true },
  { name: "Qashqadaryo Agro Pitomnigi", region: 'Qashqadaryo', district: 'Shahrisabz', survivalRate: 95, varietyGuarantee: true, rating: 4.6, reviewsCount: 132, seedlingsCount: 7500, phone: '+998901222008', description: "Olcha va olma ko'chatlari. Tog' oldi tuproqlariga mos.", isVerified: true },
  { name: "Jizzax Bog'dorchilik Markazi", region: 'Jizzax', district: 'Baxmal', survivalRate: 94, varietyGuarantee: true, rating: 4.5, reviewsCount: 98, seedlingsCount: 5000, phone: '+998901222009', description: "Yong'oq va olma ko'chatlari. Tog' oldi hududlari uchun.", isVerified: true },
  { name: "Navoiy Agro Pitomnigi", region: 'Navoiy', district: 'Navoiy', survivalRate: 92, varietyGuarantee: true, rating: 4.4, reviewsCount: 85, seedlingsCount: 4500, phone: '+998901222010', description: "Qurg'oqchilikka chidamli daraxt ko'chatlari.", isVerified: true },
];

module.exports = { NEWS_SEED, EXPORTERS_SEED, SPECIALISTS_SEED, VERIFIED_NURSERIES_SEED };