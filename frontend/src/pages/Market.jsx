// ============================================================
// BOZOR SAHIFASI — Ko'chatlar va mahsulotlar e'lonlari
// Viloyat, tuman va kategoriya bo'yicha qidirish hamda yangi e'lon.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Plus,
  MapPin,
  Phone,
  Trash2,
  Store,
  Search,
  Leaf,
  ArrowRight,
  ImagePlus,
  X,
  User as UserIcon,
  Loader,
  Eye,
  Heart,
  Send,
  ArrowLeft,
  Scale,
  Check,
  ShieldCheck,
  QrCode,
  Map,
  Landmark,
  Gavel,
  Snowflake,
  Sprout,
  GraduationCap,
  Newspaper,
  Globe,
  Wrench,
  Sparkles,
  Truck,
  Wallet,
} from 'lucide-react';
import api, { getApiError, getImageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import Modal from '../components/Modal';
import AdminContactButton from '../components/AdminContactButton';
import EscrowModal from '../components/EscrowModal';
import WeatherWidget from '../components/WeatherWidget';
import {
  REGIONS,
  LISTING_CATEGORIES,
  UNITS,
  getLabel,
} from '../constants/options';
import {
  formatNumber,
  formatSum,
  formatDate,
  normalizePhone,
} from '../utils/format';

// Rasm yuklanmasa ko'rsatiladigan standart ko'chat rasmi
const DEFAULT_IMAGE = '/default-kochat.jpg';

// Kategoriya yorlig'ining rangi
const CATEGORY_COLORS = {
  kochat: 'bg-green-100 text-green-700',
  urug: 'bg-lime-100 text-lime-700',
  ogit: 'bg-amber-100 text-amber-700',
  dori: 'bg-sky-100 text-sky-700',
  'agro-mahsulot': 'bg-emerald-100 text-emerald-700',
};

// Rasm hajmi chegarasi (backend bilan bir xil)
const MAX_IMAGE_MB = 5;

// Bosh sahifadagi "AgroTech Ekotizim" vitrinasi modullari
const ECOSYSTEM_MODULES = [
  { to: '/passport', title: "Ko'chat Pasporti", desc: 'QR-kodli raqamli sertifikat', icon: QrCode, tone: 'bg-green-100 text-green-700' },
  { to: '/field-mapper', title: 'Dala Maydoni O\'lchagich', desc: 'Yer maydoni va ko\'chat soni', icon: Map, tone: 'bg-emerald-100 text-emerald-700' },
  { to: '/subsidies', title: 'Kredit va Subsidiyalar', desc: 'Imtiyozli dasturlar va kalkulyator', icon: Landmark, tone: 'bg-sky-100 text-sky-700' },
  { to: '/auctions', title: 'Onlayn Auksion', desc: 'Jonli savdo va taymer', icon: Gavel, tone: 'bg-amber-100 text-amber-700' },
  { to: '/cold-storage', title: 'Muzlatkichli Omborlar', desc: 'Sovutkich ijarasi katalogi', icon: Snowflake, tone: 'bg-cyan-100 text-cyan-700' },
  { to: '/soil-guide', title: 'Tuproq Tahlilchisi', desc: 'Hudud va 95%+ mos daraxtlar', icon: Sprout, tone: 'bg-lime-100 text-lime-700' },
  { to: '/academy', title: 'Agro-Akademiya', desc: 'Qo\'llanmalar, video va sertifikat', icon: GraduationCap, tone: 'bg-purple-100 text-purple-700' },
  { to: '/escrow', title: 'Xavfsiz Savdo', desc: 'Escrow kafolat tizimi', icon: ShieldCheck, tone: 'bg-rose-100 text-rose-700' },
  { to: '/news', title: 'Agro-Yangiliklar', desc: 'Yangiliklar va subsidiyalar', icon: Newspaper, tone: 'bg-sky-100 text-sky-700' },
  { to: '/exporters', title: 'Eksportchilar Tarmog\'i', desc: 'Ulgurji xaridorlar va eksport', icon: Globe, tone: 'bg-indigo-100 text-indigo-700' },
  { to: '/specialists', title: 'Ustalar Katalogi', desc: 'Payvandchi va agronom ustalar', icon: Wrench, tone: 'bg-amber-100 text-amber-700' },
  { to: '/verified-nurseries', title: 'Sertifikatlangan Pitomniklar', desc: 'Top reyting va kafolat', icon: ShieldCheck, tone: 'bg-green-100 text-green-700' },
  { to: '/ai', title: 'AI Barg Doktori', desc: 'Barg kasalliklarini AI tahlili', icon: Sparkles, tone: 'bg-violet-100 text-violet-700' },
  { to: '/finance', title: 'Biznes-Reja', desc: 'Moliya va biznes hisob-kitobi', icon: Wallet, tone: 'bg-blue-100 text-blue-700' },
  { to: '/market', title: 'Tenderlar', desc: 'Davlat va xususiy tenderlar', icon: Gavel, tone: 'bg-amber-100 text-amber-700' },
  { to: '/market', title: 'Logistika', desc: "Yuk tashish va yetkazib berish", icon: Truck, tone: 'bg-orange-100 text-orange-700' },
];

const emptyForm = (user) => ({
  title: '',
  category: 'kochat',
  description: '',
  price: '',
  unit: 'dona',
  quantity: '',
  region: user?.region || 'Toshkent',
  district: user?.district || '',
});

export default function Market() {
  const { user } = useAuth();
  const { settings } = useSite();
  const categories =
    settings.categories?.length > 0 ? settings.categories : LISTING_CATEGORIES;
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Saqlanganlar (sevimlilar), ko'rishlar va batafsil oynasi
  const [viewTab, setViewTab] = useState('all');
  const [favorites, setFavorites] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [favBusyId, setFavBusyId] = useState(null);
  const [selectedListing, setSelectedListing] = useState(null);
  const [escrowListing, setEscrowListing] = useState(null);

  // Filtrlar
  const [region, setRegion] = useState('');
  const [district, setDistrict] = useState('');
  const [category, setCategory] = useState('');

  // E'lon qo'shish oynasi
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(() => emptyForm(user));
  // O'z e'lonlarim (holati bilan) va xabar
  const [myListings, setMyListings] = useState([]);
  const [notice, setNotice] = useState('');
  // Ombor bilan bog'lash uchun tanlangan mahsulot id si
  const [inventoryItemId, setInventoryItemId] = useState(null);
  // Tanlangan rasm fayli va ko'rib chiqish havolasi
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Taqqoslash (compare) uchun tanlangan e'lonlar (2-3 ta)
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const compareListings = compareIds
    .map((id) => listings.find((l) => l._id === id) || favorites.find((l) => l._id === id))
    .filter(Boolean);

  // E'lonlarni yuklash (filtrlar o'zgarganda qayta yuklanadi)
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    // Tuman yozilayotganda har harfda so'rov yubormaslik uchun kichik kechikish
    const timer = setTimeout(async () => {
      try {
        const params = {};
        if (region) params.region = region;
        if (district.trim()) params.district = district.trim();
        if (category) params.category = category;

        const { data } = await api.get('/listings', { params });
        if (active) setListings(data.listings || []);
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [region, district, category]);

  // Foydalanuvchining o'z e'lonlarini holati bilan yuklash
  const loadMyListings = async () => {
    if (!user) {
      setMyListings([]);
      return;
    }
    try {
      const { data } = await api.get('/listings/my');
      setMyListings(data.listings || []);
    } catch {
      // Kichik yordamchi ro'yxat — xato bo'lsa asosiy sahifani buzmaymiz
    }
  };

  // Saqlangan (sevimli) e'lonlarni yuklash
  const loadFavorites = async () => {
    if (!user) {
      setFavorites([]);
      setFavoriteIds([]);
      return;
    }
    try {
      const { data } = await api.get('/listings/favorites');
      setFavorites(data.listings || []);
      setFavoriteIds(data.favoriteIds || []);
    } catch {
      // Saqlanganlar xatosi asosiy sahifani buzmaydi
    }
  };

  useEffect(() => {
    loadMyListings();
    loadFavorites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  // "Ombordan Bozorga chiqarish" dan kelgan ma'lumotlar bilan formani ochish
  useEffect(() => {
    const prefill = location.state?.prefill;
    if (!prefill) return;

    if (!user) {
      navigate('/auth');
      return;
    }

    const base = emptyForm(user);
    const toStr = (v) => (v === undefined || v === null ? '' : String(v));

    setForm({
      ...base,
      title: prefill.title || base.title,
      category: prefill.category || base.category,
      description: prefill.description || '',
      price: toStr(prefill.price),
      unit: prefill.unit || base.unit,
      quantity: toStr(prefill.quantity),
      region: user.region || base.region,
      district: user.district || base.district,
    });
    setInventoryItemId(prefill.inventoryItem || null);
    setImageFile(null);
    setImagePreview('');
    setFormError('');
    setModalOpen(true);

    // Sahifa yangilanganda modal qayta ochilmasligi uchun state ni tozalaymiz
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate, user]);

  // Forma maydonini yangilash
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  // Rasm ko'rib chiqish havolasini tozalash
  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Rasm tanlash
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');

    if (!file.type.startsWith('image/')) {
      setFormError('Faqat rasm faylini tanlang (jpg, png, webp)');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setFormError(`Rasm hajmi ${MAX_IMAGE_MB} MB dan oshmasligi kerak`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Modal yopilganda tozalash
  const closeModal = () => {
    setModalOpen(false);
    setInventoryItemId(null);
    setFormError('');
    clearImage();
  };

  // "Yangi e'lon" tugmasi
  const openCreate = () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setForm(emptyForm(user));
    setInventoryItemId(null);
    setFormError('');
    clearImage();
    setModalOpen(true);
  };

  // E'lonni saqlash
  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim()) return setFormError('Sarlavha kiritilishi shart');
    if (form.price === '' || Number(form.price) < 0) return setFormError('Narx kiritilishi shart');
    if (form.quantity === '' || Number(form.quantity) <= 0) {
      return setFormError("Miqdor noldan katta bo'lishi kerak");
    }
    if (!form.region || !form.district.trim()) {
      return setFormError('Viloyat va tuman kiritilishi shart');
    }

    setSaving(true);
    try {
      // Rasm bilan birga yuborish uchun FormData ishlatamiz
      const payload = new FormData();
      payload.append('title', form.title.trim());
      payload.append('category', form.category);
      payload.append('description', form.description.trim());
      payload.append('price', String(Number(form.price)));
      payload.append('unit', form.unit);
      payload.append('quantity', String(Number(form.quantity)));
      payload.append('region', form.region);
      payload.append('district', form.district.trim());
      if (inventoryItemId) payload.append('inventoryItem', inventoryItemId);
      if (imageFile) payload.append('image', imageFile);

      const { data: created } = await api.post('/listings', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      closeModal();
      setNotice(
        created?.message || "E'loningiz tekshiruvga yuborildi. Admin tasdiqlagach bozorda chiqadi"
      );
      // Ro'yxatni joriy filtrlar bilan yangilaymiz
      const params = {};
      if (region) params.region = region;
      if (district.trim()) params.district = district.trim();
      if (category) params.category = category;
      const { data } = await api.get('/listings', { params });
      setListings(data.listings || []);
      loadMyListings();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  // O'z e'lonini o'chirish
  const removeListing = async (listing) => {
    if (!window.confirm(`"${listing.title}" e'loni o'chirilsinmi?`)) return;
    setError('');
    setDeletingId(listing._id);
    try {
      await api.delete(`/listings/${listing._id}`);
      setListings((prev) => prev.filter((item) => item._id !== listing._id));
      setMyListings((prev) => prev.filter((item) => item._id !== listing._id));
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setDeletingId(null);
    }
  };

  // Saqlanganlarga qo'shish yoki olib tashlash
  const toggleFavorite = async (listing) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setFavBusyId(listing._id);
    try {
      await api.post(`/listings/${listing._id}/favorite`);
      await loadFavorites();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setFavBusyId(null);
    }
  };

  // E'lonni ochish: ko'rishlar soni +1 va batafsil oynasi
  const openDetail = async (listing) => {
    setSelectedListing(listing);
    try {
      const { data } = await api.post(`/listings/${listing._id}/view`);
      const nextViews = data?.views;
      setSelectedListing((prev) =>
        prev && prev._id === listing._id ? { ...prev, views: nextViews } : prev
      );
      setListings((prev) =>
        prev.map((item) => (item._id === listing._id ? { ...item, views: nextViews } : item))
      );
      setFavorites((prev) =>
        prev.map((item) => (item._id === listing._id ? { ...item, views: nextViews } : item))
      );
    } catch {
      // Ko'rishlar hisobidagi xato ochishni to'xtatmaydi
    }
  };

  // Telegramda ulashish havolasi
  const shareToTelegram = (listing) => {
    const url = `${window.location.origin}/market?listing=${listing._id}`;
    const text = `${listing.title} — ${settings.siteName || 'Yaqinda'} bozori`;
    window.open(
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const displayedListings = viewTab === 'favorites' ? favorites : listings;

  return (
    <div className="space-y-5">
      {/* Tizimga kirmagan foydalanuvchilar uchun "Yashil makon" banneri */}
      {!user && (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 p-6 text-white shadow-lg shadow-green-700/20 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-14 -left-8 h-44 w-44 rounded-full bg-white/10" />
          <Leaf
            size={150}
            className="pointer-events-none absolute -bottom-6 right-4 text-white/10"
          />
          <div className="relative">
            <span className="badge bg-white/20 text-white">Yashil makon</span>
            <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">
              {settings.bannerTitle || "Ko'chatlar bozori — yashil makon sari birinchi qadam"}
            </h1>
            <p className="mt-2 max-w-xl text-base text-green-50 sm:text-lg">
              {settings.bannerSubtitle ||
                "Fermerlar, pitomniklar va xaridorlar uchun bitta joy. Ko'chat, urug', o'g'it va agro-mahsulotlarni toping."}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/auth"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-white px-5 text-base font-bold text-green-700 shadow-md transition hover:bg-green-50 active:scale-[0.98]"
              >
                Tizimga kirish / Ro'yxatdan o'tish
                <ArrowRight size={20} />
              </Link>
              <a
                href="#listings"
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl border-2 border-white/60 px-5 text-base font-bold text-white transition hover:bg-white/10 active:scale-[0.98]"
              >
                E'lonlarni ko'rish
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Sarlavha va qo'shish tugmasi */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {user ? "Ko'chatlar bozori" : "So'nggi e'lonlar"}
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Ko'chat, urug', o'g'it va agro-mahsulotlar e'lonlari
          </p>
        </div>
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={openCreate}>
          <Plus size={22} />
          Yangi e'lon qo'shish
        </button>
      </div>

      {/* Jonli ob-havo va agro-ogohlantirish */}
      <WeatherWidget defaultRegion={user?.region || region || 'Toshkent'} />

      {/* AgroTech Ekotizim — Barcha Xizmatlar vitrinasi */}
      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            AgroTech Ekotizim — Barcha Xizmatlar
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Barcha imkoniyatlar bir joyda — bir bosishda oching
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ECOSYSTEM_MODULES.map((m) => (
            <Link
              key={m.title + m.to}
              to={m.to}
              className="card flex flex-col gap-2 p-3 transition hover:shadow-md"
            >
              <span className={`grid h-11 w-11 place-items-center rounded-xl ${m.tone}`}>
                <m.icon size={22} />
              </span>
              <span className="text-sm font-extrabold text-slate-900">{m.title}</span>
              <span className="text-xs text-slate-500 line-clamp-2">{m.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Barcha e'lonlar / Saqlanganlar tanlovi */}
      {user && (
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setViewTab('all')}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition sm:text-base ${
              viewTab === 'all'
                ? 'bg-green-600 text-white shadow-md shadow-green-600/20'
                : 'text-slate-600 hover:bg-green-50'
            }`}
          >
            <Store size={20} />
            Barcha e'lonlar
          </button>
          <button
            type="button"
            onClick={() => setViewTab('favorites')}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition sm:text-base ${
              viewTab === 'favorites'
                ? 'bg-green-600 text-white shadow-md shadow-green-600/20'
                : 'text-slate-600 hover:bg-green-50'
            }`}
          >
            <Heart size={20} className={viewTab === 'favorites' ? 'fill-current' : ''} />
            Saqlanganlar ({favorites.length})
          </button>
        </div>
      )}

      {/* Filtrlar */}
      <div
        id="listings"
        className={`card scroll-mt-20 space-y-3 p-4 ${viewTab === 'favorites' ? 'hidden' : ''}`}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="filterRegion">
              Viloyat
            </label>
            <select
              id="filterRegion"
              className="input"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              <option value="">Barcha viloyatlar</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="filterCategory">
              Kategoriya
            </label>
            <select
              id="filterCategory"
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Barcha kategoriyalar</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="filterDistrict">
            Tuman bo'yicha qidirish
          </label>
          <div className="relative">
            <Search
              size={20}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="filterDistrict"
              type="text"
              className="input pl-11"
              placeholder="Masalan: Bo'ka"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Xato xabari */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Muvaffaqiyat xabari */}
      {notice && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-base font-medium text-green-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="shrink-0 text-sm font-bold text-green-700 underline"
          >
            Yopish
          </button>
        </div>
      )}

      {/* Mening e'lonlarim va ularning holati */}
      {user && myListings.length > 0 && (
        <div className="card space-y-3 p-4">
          <h2 className="text-lg font-extrabold text-slate-900">Mening e'lonlarim</h2>
          <div className="space-y-2">
            {myListings.map((item) => {
              const statusInfo =
                item.status === 'approved'
                  ? { label: 'Tasdiqlangan', cls: 'bg-green-100 text-green-700' }
                  : item.status === 'rejected'
                    ? { label: 'Rad etilgan', cls: 'bg-red-100 text-red-600' }
                    : { label: 'Tekshiruvda', cls: 'bg-amber-100 text-amber-700' };
              return (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-green-50/60 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{item.title}</p>
                    <span className={`badge mt-1 ${statusInfo.cls}`}>{statusInfo.label}</span>
                    {item.status === 'rejected' && item.rejectReason && (
                      <p className="mt-1 text-xs text-slate-500">{item.rejectReason}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeListing(item)}
                    disabled={deletingId === item._id}
                    aria-label="O'chirish"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* E'lonlar ro'yxati */}
      {(viewTab === 'all' && loading) ? (
        <div className="card text-center text-base text-slate-500">Yuklanmoqda...</div>
      ) : displayedListings.length === 0 ? (
        <div className="card text-center">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-green-50 text-green-700">
            {viewTab === 'favorites' ? <Heart size={28} /> : <Store size={28} />}
          </span>
          <p className="text-base font-semibold text-slate-700">
            {viewTab === 'favorites'
              ? "Hozircha saqlangan e'lonlar yo'q"
              : "Hozircha e'lonlar topilmadi"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {viewTab === 'favorites'
              ? "Yoqqan e'loningizdagi ❤️ belgisini bosing — shu yerda saqlanadi."
              : "Filtrlarni o'zgartirib ko'ring yoki birinchi e'lonni siz joylang."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {displayedListings.map((listing) => {
            const sellerId = listing.seller?._id || listing.seller;
            const isOwner = user && sellerId === user._id;
            const rawImage = listing.image || listing.images?.[0] || '';
            const seller = listing.seller || {};
            const callNumber = normalizePhone(seller.phone);

            return (
              <div
                key={listing._id}
                className={`flex flex-col gap-3 overflow-hidden ${
                  listing.isVip ? 'vip-card' : 'card'
                }`}
              >
                {/* Rasm yoki standart ko'chat rasmi */}
                <button
                  type="button"
                  onClick={() => openDetail(listing)}
                  className="relative h-44 w-full overflow-hidden rounded-2xl bg-green-50"
                  aria-label={listing.title}
                >
                  <img
                    src={rawImage ? getImageUrl(rawImage) : DEFAULT_IMAGE}
                    alt={listing.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(DEFAULT_IMAGE)) {
                        e.currentTarget.src = DEFAULT_IMAGE;
                      }
                    }}
                  />
                  {listing.isVip && (
                    <span className="absolute left-2 top-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-3 py-1 text-xs font-extrabold text-amber-950 shadow-md">
                      ⭐ TOP E'LON
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-bold text-white">
                    <Eye size={14} /> {listing.views || 0}
                  </span>
                </button>

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`badge ${
                          CATEGORY_COLORS[listing.category] || 'bg-green-100 text-green-700'
                        }`}
                      >
                        {getLabel(categories, listing.category)}
                      </span>
                      {listing.isVip && (
                        <span className="badge bg-amber-100 text-amber-800">⭐ TOP E'LON</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openDetail(listing)}
                      className="text-left text-lg font-extrabold text-slate-900 break-words hover:text-green-700"
                    >
                      {listing.title}
                    </button>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(listing)}
                      disabled={favBusyId === listing._id}
                      aria-label={favoriteIds.includes(listing._id) ? "Saqlanganlardan olish" : "Saqlash"}
                      aria-pressed={favoriteIds.includes(listing._id)}
                      className={`grid h-11 w-11 place-items-center rounded-2xl transition active:scale-95 disabled:opacity-50 ${
                        favoriteIds.includes(listing._id)
                          ? 'bg-red-500 text-white shadow-md shadow-red-500/20'
                          : 'bg-red-50 text-red-500 hover:bg-red-100'
                      }`}
                    >
                      <Heart
                        size={20}
                        className={favoriteIds.includes(listing._id) ? 'fill-current' : ''}
                      />
                    </button>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => removeListing(listing)}
                        disabled={deletingId === listing._id}
                        aria-label="O'chirish"
                        className="grid h-11 w-11 place-items-center rounded-2xl bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Taqqoslash uchun tanlash */}
                <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-600">
                  <input
                    type="checkbox"
                    checked={compareIds.includes(listing._id)}
                    onChange={() => toggleCompare(listing._id)}
                    className="h-5 w-5 accent-green-600"
                  />
                  Taqqoslash uchun tanlash
                </label>

                {listing.description && (
                  <p className="text-base text-slate-600 break-words">{listing.description}</p>
                )}

                <div className="flex flex-wrap items-end justify-between gap-2">
                  <p className="text-xl font-extrabold text-green-700">
                    {formatSum(listing.price)}
                    <span className="text-sm font-semibold text-slate-500"> / {listing.unit}</span>
                  </p>
                  <span className="badge bg-green-50 text-green-700">
                    {formatNumber(listing.quantity)} {listing.unit} mavjud
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={16} />
                    {listing.region}, {listing.district}
                  </span>
                  <span>Sana: {formatDate(listing.createdAt)}</span>
                </div>

                {/* Sotuvchi ma'lumoti va to'g'ridan-to'g'ri qo'ng'iroq tugmasi */}
                <div className="mt-auto space-y-3 rounded-2xl bg-green-50 p-3">
                  <div className="flex items-start gap-2.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-green-700 shadow-sm">
                      <UserIcon size={20} />
                    </span>
                    <div className="min-w-0">
                      <Link
                        to={`/seller/${sellerId}`}
                        className="block truncate text-base font-bold text-slate-900 hover:text-green-700 hover:underline"
                      >
                        {seller.fullName || 'Sotuvchi'}
                      </Link>
                      <p className="flex items-center gap-1 text-sm text-slate-600">
                        <MapPin size={14} className="shrink-0" />
                        <span className="truncate">
                          {[listing.region, listing.district].filter(Boolean).join(', ')}
                        </span>
                      </p>
                    </div>
                  </div>

                  {callNumber ? (
                    <a
                      href={`tel:${callNumber}`}
                      className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-green-600 px-4 text-base font-bold text-white shadow-md shadow-green-600/25 transition hover:bg-green-700 active:scale-[0.98]"
                    >
                      <Phone size={22} />
                      Qo'ng'iroq qilish
                      <span className="hidden text-green-100 sm:inline">· {callNumber}</span>
                    </a>
                  ) : (
                    <p className="rounded-2xl bg-white/70 px-4 py-3 text-center text-sm font-medium text-slate-500">
                      Sotuvchining telefon raqami ko'rsatilmagan
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openDetail(listing)}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-white px-3 text-sm font-bold text-green-700 shadow-sm transition hover:bg-green-100"
                    >
                      <Eye size={17} />
                      Batafsil · {listing.views || 0}
                    </button>
                    <button
                      type="button"
                      onClick={() => shareToTelegram(listing)}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-sky-500 px-3 text-sm font-bold text-white shadow-sm transition hover:bg-sky-600"
                    >
                      <Send size={16} />
                      Telegram
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Taqqoslash paneli */}
      {compareIds.length > 0 && (
        <div className="no-print fixed inset-x-0 bottom-20 z-20 mx-auto flex max-w-lg items-center justify-between gap-3 rounded-2xl border border-green-200 bg-white px-4 py-3 shadow-xl md:bottom-6">
          <span className="text-sm font-bold text-slate-700">
            Tanlandi: {compareIds.length} / 3
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600"
            >
              Tozalash
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              disabled={compareIds.length < 2}
              className="inline-flex items-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              <Scale size={16} /> Taqqoslash
            </button>
          </div>
        </div>
      )}

      {/* Taqqoslash oynasi */}
      <Modal open={compareOpen} onClose={() => setCompareOpen(false)} title="E'lonlarni taqqoslash">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-green-100">
                <th className="p-2 text-slate-500">Xususiyat</th>
                {compareListings.map((l) => (
                  <th key={l._id} className="p-2 align-top text-slate-900">
                    <div className="mb-1.5 h-16 w-full overflow-hidden rounded-xl bg-green-50">
                      <img
                        src={l.image ? getImageUrl(l.image) : DEFAULT_IMAGE}
                        alt={l.title}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          if (!e.currentTarget.src.endsWith(DEFAULT_IMAGE)) e.currentTarget.src = DEFAULT_IMAGE;
                        }}
                      />
                    </div>
                    <span className="line-clamp-2 text-xs font-extrabold">{l.title}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-green-100/70">
                <td className="p-2 font-semibold text-slate-500">Narx</td>
                {compareListings.map((l) => (
                  <td key={l._id} className="p-2 font-extrabold text-green-700">
                    {formatSum(l.price)} / {l.unit}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-green-100/70">
                <td className="p-2 font-semibold text-slate-500">Miqdor</td>
                {compareListings.map((l) => (
                  <td key={l._id} className="p-2 text-slate-700">
                    {formatNumber(l.quantity)} {l.unit}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-green-100/70">
                <td className="p-2 font-semibold text-slate-500">Hudud</td>
                {compareListings.map((l) => (
                  <td key={l._id} className="p-2 text-slate-700">
                    {l.region}, {l.district}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-green-100/70">
                <td className="p-2 font-semibold text-slate-500">Sotuvchi</td>
                {compareListings.map((l) => (
                  <td key={l._id} className="p-2 text-slate-700">
                    {l.seller?.fullName || 'Sotuvchi'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-2 font-semibold text-slate-500">Holat</td>
                {compareListings.map((l) => (
                  <td key={l._id} className="p-2">
                    {l.isVip ? (
                      <span className="badge bg-amber-100 text-amber-800">TOP</span>
                    ) : (
                      <span className="badge bg-green-100 text-green-700">Oddiy</span>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>

      {/* E'lon batafsil oynasi */}
      <Modal
        open={Boolean(selectedListing)}
        onClose={() => setSelectedListing(null)}
        title="E'lon haqida"
      >
        {selectedListing && (() => {
          const rawImage = selectedListing.image || selectedListing.images?.[0] || '';
          const seller = selectedListing.seller || {};
          const callNumber = normalizePhone(seller.phone);
          const isFav = favoriteIds.includes(selectedListing._id);
          return (
            <div className="space-y-4">
              <div className="relative h-52 w-full overflow-hidden rounded-2xl bg-green-50">
                <img
                  src={rawImage ? getImageUrl(rawImage) : DEFAULT_IMAGE}
                  alt={selectedListing.title}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith(DEFAULT_IMAGE)) {
                      e.currentTarget.src = DEFAULT_IMAGE;
                    }
                  }}
                />
                {selectedListing.isVip && (
                  <span className="absolute left-2 top-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-3 py-1 text-xs font-extrabold text-amber-950 shadow-md">
                    ⭐ TOP E'LON
                  </span>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`badge ${
                      CATEGORY_COLORS[selectedListing.category] || 'bg-green-100 text-green-700'
                    }`}
                  >
                    {getLabel(categories, selectedListing.category)}
                  </span>
                  <span className="badge bg-slate-100 text-slate-600">
                    <Eye size={13} className="mr-1" /> {selectedListing.views || 0} ko'rish
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 break-words">
                  {selectedListing.title}
                </h2>
              </div>

              {selectedListing.description && (
                <p className="text-base text-slate-600 break-words">
                  {selectedListing.description}
                </p>
              )}

              <div className="flex flex-wrap items-end justify-between gap-2 rounded-2xl bg-green-50 p-3">
                <p className="text-2xl font-extrabold text-green-700">
                  {formatSum(selectedListing.price)}
                  <span className="text-sm font-semibold text-slate-500">
                    {' '}
                    / {selectedListing.unit}
                  </span>
                </p>
                <span className="badge bg-white text-green-700">
                  {formatNumber(selectedListing.quantity)} {selectedListing.unit} mavjud
                </span>
              </div>

              <div className="space-y-1 text-sm text-slate-600">
                <p className="flex items-center gap-1.5">
                  <MapPin size={15} />
                  {selectedListing.region}, {selectedListing.district}
                </p>
                <p>Sana: {formatDate(selectedListing.createdAt)}</p>
                <p>
                  Sotuvchi:{' '}
                  <Link
                    to={`/seller/${selectedListing.seller?._id || selectedListing.seller}`}
                    className="font-bold text-green-700 hover:underline"
                  >
                    {seller.fullName || 'Sotuvchi'}
                  </Link>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(selectedListing)}
                  disabled={favBusyId === selectedListing._id}
                  className={`inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-bold transition active:scale-[0.98] disabled:opacity-50 ${
                    isFav
                      ? 'bg-red-500 text-white shadow-md shadow-red-500/20'
                      : 'bg-red-50 text-red-600 hover:bg-red-100'
                  }`}
                >
                  <Heart size={19} className={isFav ? 'fill-current' : ''} />
                  {isFav ? 'Saqlangan' : 'Saqlash'}
                </button>
                <button
                  type="button"
                  onClick={() => shareToTelegram(selectedListing)}
                  className="inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-sky-500 px-3 text-sm font-bold text-white shadow-md shadow-sky-500/20 transition hover:bg-sky-600 active:scale-[0.98]"
                >
                  <Send size={18} />
                  Telegramda ulashish
                </button>
              </div>

              {callNumber ? (
                <a
                  href={`tel:${callNumber}`}
                  className="btn-primary w-full"
                >
                  <Phone size={20} />
                  Qo'ng'iroq qilish · {callNumber}
                </a>
              ) : (
                <p className="rounded-2xl bg-slate-50 px-4 py-3 text-center text-sm font-medium text-slate-500">
                  Sotuvchining telefon raqami ko'rsatilmagan
                </p>
              )}

              {user &&
                (selectedListing.seller?._id || selectedListing.seller) !== user._id && (
                  <button
                    type="button"
                    onClick={() => {
                      setEscrowListing(selectedListing);
                      setSelectedListing(null);
                    }}
                    className="btn-secondary w-full"
                  >
                    <ShieldCheck size={19} /> Xavfsiz bitim orqali sotib olish
                  </button>
                )}

              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center">
                <p className="mb-2 text-xs font-medium text-slate-500">
                  E'lonni TOP/VIP qilish yoki texnik yordam uchun:
                </p>
                <AdminContactButton size="sm" />
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Xavfsiz bitim oynasi */}
      <EscrowModal
        listing={escrowListing}
        open={Boolean(escrowListing)}
        onClose={() => setEscrowListing(null)}
      />

      {/* Yangi e'lon qo'shish oynasi */}
      <Modal open={modalOpen} onClose={closeModal} title="Yangi e'lon qo'shish">
        {formError && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
            {formError}
          </div>
        )}
        <form onSubmit={handleCreate} className="space-y-4">
          {/* Rasm yuklash */}
          <div>
            <span className="label">Rasm (ixtiyoriy)</span>
            <input
              ref={fileInputRef}
              id="listingImageFile"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            {imagePreview ? (
              <div className="relative overflow-hidden rounded-2xl border-2 border-green-100">
                <img
                  src={imagePreview}
                  alt="Tanlangan rasm"
                  className="h-44 w-full object-cover"
                />
                <div className="absolute right-2 top-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-xl bg-white/90 px-3 py-2 text-sm font-bold text-green-700 shadow-md transition hover:bg-white"
                  >
                    Almashtirish
                  </button>
                  <button
                    type="button"
                    onClick={clearImage}
                    aria-label="Rasmni olib tashlash"
                    className="grid h-11 w-11 place-items-center rounded-xl bg-white/90 text-red-600 shadow-md transition hover:bg-white"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-green-200 bg-green-50/60 px-4 py-6 text-green-700 transition hover:border-green-400 hover:bg-green-50 active:scale-[0.99]"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-sm">
                  <ImagePlus size={26} />
                </span>
                <span className="text-base font-bold">Rasm tanlash</span>
                <span className="text-sm text-slate-500">
                  Telefon yoki kompyuterdan rasm yuklang (maks. {MAX_IMAGE_MB} MB)
                </span>
              </button>
            )}
          </div>

          <div>
            <label className="label" htmlFor="listingTitle">
              Sarlavha
            </label>
            <input
              id="listingTitle"
              type="text"
              className="input"
              placeholder="Masalan: Olma ko'chati — Golden Delicious"
              value={form.title}
              onChange={(e) => setField('title', e.target.value)}
              required
            />
          </div>

          <div>
            <span className="label">Kategoriya</span>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setField('category', cat.value)}
                  className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                    form.category === cat.value
                      ? 'bg-green-600 text-white shadow-md shadow-green-600/20'
                      : 'border border-green-100 bg-white text-slate-600 hover:bg-green-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="listingPrice">
                Narx (so'm)
              </label>
              <input
                id="listingPrice"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                className="input"
                placeholder="5000"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="listingUnit">
                Birlik
              </label>
              <select
                id="listingUnit"
                className="input"
                value={form.unit}
                onChange={(e) => setField('unit', e.target.value)}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="listingQuantity">
              Miqdor
            </label>
            <input
              id="listingQuantity"
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              className="input"
              placeholder="Masalan: 50"
              value={form.quantity}
              onChange={(e) => setField('quantity', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="listingRegion">
                Viloyat
              </label>
              <select
                id="listingRegion"
                className="input"
                value={form.region}
                onChange={(e) => setField('region', e.target.value)}
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="listingDistrict">
                Tuman
              </label>
              <input
                id="listingDistrict"
                type="text"
                className="input"
                placeholder="Masalan: Bo'ka"
                value={form.district}
                onChange={(e) => setField('district', e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="listingDesc">
              Tavsif (ixtiyoriy)
            </label>
            <textarea
              id="listingDesc"
              rows={2}
              className="input"
              placeholder="Mahsulot haqida qisqacha ma'lumot"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? (
              <>
                <Loader size={20} className="animate-spin" />
                E'lon qilinmoqda...
              </>
            ) : (
              "E'lon qilish"
            )}
          </button>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-center">
            <p className="mb-2 text-xs font-medium text-slate-500">
              E'lonni TOP/VIP qilish yoki texnik yordam uchun:
            </p>
            <AdminContactButton size="sm" />
          </div>
        </form>
      </Modal>
    </div>
  );
}
