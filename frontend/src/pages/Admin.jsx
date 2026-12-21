// ============================================================
// MASTER ADMIN PANEL — Razrabotchik boshqaruv markazi
// 6 bo'lim: Boshqaruv, Sayt sozlamalari, E'lonlar/VIP,
// Foydalanuvchilar, Kategoriyalar, Tizim jurnali.
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Settings as SettingsIcon,
  Store,
  Users,
  Tags,
  ScrollText,
  ExternalLink,
  RefreshCw,
  Trash2,
  Star,
  Pencil,
  CheckCircle2,
  XCircle,
  Phone,
  MapPin,
  CalendarDays,
  Sprout,
  TreeDeciduous,
  ShoppingBasket,
  Clock,
  Search,
  Ban,
  RotateCcw,
  KeyRound,
  Plus,
  Package,
  Save,
  Megaphone,
  Wrench,
  Eye,
  Newspaper,
} from 'lucide-react';
import api, { getApiError, getImageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { LISTING_CATEGORIES, UNITS, getLabel, getRoleLabel } from '../constants/options';
import { formatSum, formatDate, formatNumber } from '../utils/format';
import Modal from '../components/Modal';
import WeatherWidget from '../components/WeatherWidget';

const DEFAULT_IMAGE = '/default-kochat.jpg';

const SECTIONS = [
  { id: 'dashboard', label: 'Boshqaruv', icon: LayoutDashboard },
  { id: 'settings', label: 'Sayt Sozlamalari', icon: SettingsIcon },
  { id: 'listings', label: "E'lonlar va VIP", icon: Store },
  { id: 'users', label: 'Foydalanuvchilar', icon: Users },
  { id: 'categories', label: 'Kategoriyalar', icon: Tags },
  { id: 'logs', label: 'Tizim Jurnali', icon: ScrollText },
  { id: 'news', label: 'Yangiliklar Boshqaruvi', icon: Newspaper },
];

const ROLES = [
  { value: 'fermer', label: 'Fermer' },
  { value: 'pitomnik', label: 'Pitomnik' },
  { value: 'xaridor', label: 'Xaridor' },
  { value: 'admin', label: 'Admin' },
];

const LISTING_FILTERS = [
  { value: 'pending', label: 'Tekshiruvda' },
  { value: '', label: 'Barchasi' },
  { value: 'approved', label: 'Tasdiqlangan' },
  { value: 'rejected', label: 'Rad etilgan' },
  { value: 'vip', label: 'VIP / TOP' },
];

const STATUS_BADGES = {
  pending: { label: 'Tekshiruvda', className: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Tasdiqlangan', className: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Rad etilgan', className: 'bg-red-100 text-red-600' },
};

const ACTION_LABELS = {
  user_register: 'Yangi foydalanuvchi',
  listing_create: "Yangi e'lon",
  listing_update: "E'lon tahriri",
  listing_approve: "E'lon tasdiqlandi",
  listing_reject: "E'lon rad etildi",
  listing_vip: 'VIP / TOP',
  listing_delete: "E'lon o'chirildi",
  user_block: 'Blok / blokdan ochish',
  user_role: "Rol o'zgartirildi",
  user_reset_password: 'Parol yangilandi',
  user_delete: "Foydalanuvchi o'chirildi",
  settings_update: 'Sozlamalar yangilandi',
  admin_secret_login: 'Admin kirishi',
};

const formatDateTime = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Switch (yoqish/o'chirish) komponenti
function Switch({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition disabled:opacity-50 ${
        checked ? 'bg-emerald-600' : 'bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
          checked ? 'translate-x-7' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const { settings, refreshSettings } = useSite();
  const navigate = useNavigate();

  const [section, setSection] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [listings, setListings] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [news, setNews] = useState([]);
  const [newsForm, setNewsForm] = useState({ title: '', summary: '', content: '', category: 'Yangilik', image: '' });
  const [editingNews, setEditingNews] = useState(null);

  const [settingsForm, setSettingsForm] = useState(null);
  const [categories, setCategories] = useState(LISTING_CATEGORIES);
  const [newCat, setNewCat] = useState({ value: '', label: '' });

  const [listingFilter, setListingFilter] = useState('pending');
  const [userQuery, setUserQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [seedingDemo, setSeedingDemo] = useState(false);

  // E'lonni tahrirlash oynasi
  const [editListing, setEditListing] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editError, setEditError] = useState('');

  // Admin bo'lmagan foydalanuvchini bosh sahifaga qaytaramiz
  useEffect(() => {
    if (user && user.role !== 'admin') navigate('/', { replace: true });
  }, [user, navigate]);

  const showSuccess = (text) => {
    setSuccess(text);
    window.setTimeout(() => setSuccess(''), 3000);
  };

  const loadAll = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [statsRes, analyticsRes, settingsRes, listingsRes, usersRes, logsRes, newsRes] =
        await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/analytics'),
          api.get('/admin/settings'),
          api.get('/admin/listings'),
          api.get('/admin/users'),
          api.get('/admin/logs'),
          api.get('/admin/news'),
        ]);

      setStats(statsRes.data.stats);
      setAnalytics(analyticsRes.data.analytics);
      setSettingsForm(settingsRes.data.settings);
      setCategories(
        settingsRes.data.settings?.categories?.length
          ? settingsRes.data.settings.categories
          : LISTING_CATEGORIES
      );
      setListings(listingsRes.data.listings || []);
      setUsers(usersRes.data.users || []);
      setLogs(logsRes.data.logs || []);
      setNews(newsRes.data.news || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') loadAll();
  }, [user, loadAll]);

  // ---------- Sayt sozlamalari ----------
  const setSettingField = (name, value) =>
    setSettingsForm((prev) => ({ ...prev, [name]: value }));

  const saveSettings = async (e) => {
    e.preventDefault();
    if (!settingsForm) return;
    setError('');
    setSavingSettings(true);
    try {
      const { data } = await api.put('/admin/settings', {
        siteName: settingsForm.siteName,
        bannerTitle: settingsForm.bannerTitle,
        bannerSubtitle: settingsForm.bannerSubtitle,
        announcementText: settingsForm.announcementText,
        maintenanceMode: settingsForm.maintenanceMode,
        autoApproveListings: settingsForm.autoApproveListings,
      });
      setSettingsForm(data.settings);
      await refreshSettings();
      showSuccess('Sozlamalar saqlandi');
      loadAll();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSavingSettings(false);
    }
  };

  // ---------- Demo bazani to'ldirish ----------
  const seedDemo = async () => {
    if (seedingDemo) return;
    setError('');
    setSeedingDemo(true);
    try {
      const { data } = await api.post('/admin/seed-demo');
      showSuccess(data.message || 'Demo baza to\'ldirildi');
      await loadAll();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSeedingDemo(false);
    }
  };

  // ---------- Kategoriyalar ----------
  const saveCategories = async (nextCategories) => {
    setError('');
    try {
      const { data } = await api.put('/admin/settings', { categories: nextCategories });
      setCategories(data.settings.categories);
      await refreshSettings();
      showSuccess('Kategoriyalar saqlandi');
    } catch (err) {
      setError(getApiError(err));
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    const label = newCat.label.trim();
    const value = newCat.value.trim().toLowerCase().replace(/\s+/g, '-');
    if (!label || !value) {
      setError('Kategoriya nomi va kalitini kiriting');
      return;
    }
    if (categories.some((c) => c.value === value)) {
      setError('Bu kategoriya allaqachon mavjud');
      return;
    }
    setNewCat({ value: '', label: '' });
    await saveCategories([...categories, { value, label }]);
  };

  const removeCategory = async (value) => {
    if (categories.length <= 1) {
      setError("Kamida bitta kategoriya qolishi kerak");
      return;
    }
    if (!window.confirm('Bu kategoriya o\'chirilsinmi?')) return;
    await saveCategories(categories.filter((c) => c.value !== value));
  };

  // ---------- E'lonlar ----------
  const approveListing = async (listing) => {
    setError('');
    setBusyId(listing._id);
    try {
      const { data } = await api.patch(`/admin/listings/${listing._id}/approve`);
      setListings((prev) =>
        prev.map((item) => (item._id === listing._id ? { ...item, ...data.listing } : item))
      );
      showSuccess('E\'lon tasdiqlandi');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const rejectListing = async (listing) => {
    if (!window.confirm(`"${listing.title}" e'loni rad etilsinmi?`)) return;
    setError('');
    setBusyId(listing._id);
    try {
      const { data } = await api.patch(`/admin/listings/${listing._id}/reject`, {
        reason: 'Admin tomonidan rad etildi',
      });
      setListings((prev) =>
        prev.map((item) => (item._id === listing._id ? { ...item, ...data.listing } : item))
      );
      showSuccess('E\'lon rad etildi');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const toggleVip = async (listing) => {
    setError('');
    setBusyId(listing._id);
    try {
      const { data } = await api.patch(`/admin/listings/${listing._id}/vip`, {
        isVip: !listing.isVip,
      });
      setListings((prev) =>
        prev.map((item) => (item._id === listing._id ? { ...item, ...data.listing } : item))
      );
      showSuccess(data.message);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const deleteListing = async (listing) => {
    if (!window.confirm(`"${listing.title}" e'loni butunlay o'chirilsinmi?`)) return;
    setError('');
    setBusyId(listing._id);
    try {
      await api.delete(`/admin/listings/${listing._id}`);
      setListings((prev) => prev.filter((item) => item._id !== listing._id));
      showSuccess('E\'lon o\'chirildi');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const openEditListing = (listing) => {
    setEditError('');
    setEditListing(listing);
    setEditForm({
      title: listing.title || '',
      description: listing.description || '',
      category: listing.category || 'kochat',
      price: String(listing.price ?? ''),
      quantity: String(listing.quantity ?? ''),
      unit: listing.unit || 'dona',
      region: listing.region || '',
      district: listing.district || '',
      status: listing.status || 'pending',
      isVip: Boolean(listing.isVip),
    });
  };

  const saveEditListing = async (e) => {
    e.preventDefault();
    if (!editListing || !editForm) return;
    setEditError('');
    if (!editForm.title.trim()) return setEditError('Sarlavha kiritilishi shart');
    setBusyId(editListing._id);
    try {
      const { data } = await api.put(`/admin/listings/${editListing._id}`, {
        ...editForm,
        price: Number(editForm.price),
        quantity: Number(editForm.quantity),
      });
      setListings((prev) =>
        prev.map((item) =>
          item._id === editListing._id ? { ...item, ...data.listing, seller: item.seller } : item
        )
      );
      setEditListing(null);
      setEditForm(null);
      showSuccess('E\'lon yangilandi');
    } catch (err) {
      setEditError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  // ---------- Foydalanuvchilar ----------
  const toggleBlock = async (target) => {
    const action = target.isActive ? 'bloklansinmi' : 'blokdan chiqarilsinmi';
    if (!window.confirm(`${target.fullName || target.phone} ${action}?`)) return;
    setError('');
    setBusyId(target._id);
    try {
      const { data } = await api.patch(`/admin/users/${target._id}/block`, {
        isActive: !target.isActive,
      });
      setUsers((prev) =>
        prev.map((item) => (item._id === target._id ? { ...item, ...data.user } : item))
      );
      showSuccess(data.message);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = async (target, role) => {
    if (role === target.role) return;
    setError('');
    setBusyId(target._id);
    try {
      const { data } = await api.patch(`/admin/users/${target._id}/role`, { role });
      setUsers((prev) =>
        prev.map((item) => (item._id === target._id ? { ...item, ...data.user } : item))
      );
      showSuccess('Rol yangilandi');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const resetPassword = async (target) => {
    const newPassword = window.prompt(
      `${target.fullName || target.phone} uchun yangi parol (kamida 6 belgi):`
    );
    if (newPassword === null) return;
    if (newPassword.trim().length < 6) {
      setError("Yangi parol kamida 6 belgidan iborat bo'lishi kerak");
      return;
    }
    setError('');
    setBusyId(target._id);
    try {
      await api.patch(`/admin/users/${target._id}/reset-password`, {
        newPassword: newPassword.trim(),
      });
      showSuccess("Yangi parol o'rnatildi");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const deleteUser = async (target) => {
    if (
      !window.confirm(
        `${target.fullName || target.phone} o'chirilsinmi? Uning barcha e'lonlari ham o'chadi.`
      )
    ) {
      return;
    }
    setError('');
    setBusyId(target._id);
    try {
      await api.delete(`/admin/users/${target._id}`);
      setUsers((prev) => prev.filter((item) => item._id !== target._id));
      setListings((prev) =>
        prev.filter((l) => (l.seller?._id || l.seller) !== target._id)
      );
      showSuccess("Foydalanuvchi o'chirildi");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  // ---------- Yangiliklar ----------
  const resetNewsForm = () => {
    setNewsForm({ title: '', summary: '', content: '', category: 'Yangilik', image: '' });
    setEditingNews(null);
  };

  const saveNews = async (e) => {
    e.preventDefault();
    setError('');
    if (!newsForm.title.trim()) {
      setError('Sarlavha kiritilishi shart');
      return;
    }
    setBusyId('news');
    try {
      if (editingNews) {
        const { data } = await api.put(`/admin/news/${editingNews._id}`, newsForm);
        setNews((prev) => prev.map((n) => (n._id === editingNews._id ? data.news : n)));
        showSuccess('Yangilik yangilandi');
      } else {
        const { data } = await api.post('/admin/news', newsForm);
        setNews((prev) => [data.news, ...prev]);
        showSuccess("Yangilik qo'shildi");
      }
      resetNewsForm();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const editNewsItem = (item) => {
    setEditingNews(item);
    setNewsForm({
      title: item.title || '',
      summary: item.summary || '',
      content: item.content || '',
      category: item.category || 'Yangilik',
      image: item.image || '',
    });
  };

  const deleteNewsItem = async (item) => {
    if (!window.confirm(`"${item.title}" o'chirilsinmi?`)) return;
    setError('');
    setBusyId(item._id);
    try {
      await api.delete(`/admin/news/${item._id}`);
      setNews((prev) => prev.filter((n) => n._id !== item._id));
      showSuccess("Yangilik o'chirildi");
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const filteredListings = listings.filter((l) => {
    if (listingFilter === 'vip') return l.isVip;
    if (listingFilter) return l.status === listingFilter;
    return true;
  });

  const filteredUsers = users.filter((u) => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return true;
    return [u.fullName, u.phone, u.region, u.district, u.role]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q));
  });

  const pendingCount = listings.filter((l) => l.status === 'pending').length;

  const statCards = [
    { title: 'Jami foydalanuvchilar', value: stats?.users?.total ?? 0, icon: Users, tone: 'bg-emerald-600 text-white' },
    { title: "Jami e'lonlar", value: stats?.listings?.total ?? 0, icon: Store, tone: 'bg-white text-slate-900 border border-emerald-100' },
    { title: "Tekshiruvdagi e'lonlar", value: stats?.listings?.pending ?? 0, icon: Clock, tone: 'bg-amber-500 text-white' },
    { title: 'VIP / TOP e\'lonlar', value: stats?.listings?.vip ?? 0, icon: Star, tone: 'bg-white text-slate-900 border border-emerald-100' },
  ];

  const roleCards = [
    { title: 'Fermerlar', value: stats?.users?.farmers ?? 0, icon: Sprout },
    { title: 'Pitomniklar', value: stats?.users?.nurseries ?? 0, icon: TreeDeciduous },
    { title: 'Xaridorlar', value: stats?.users?.buyers ?? 0, icon: ShoppingBasket },
    { title: "Tasdiqlangan e'lonlar", value: stats?.listings?.approved ?? 0, icon: CheckCircle2 },
  ];

  const maxRegionUsers = Math.max(
    1,
    ...(analytics?.regions?.users || []).map((r) => r.count)
  );

  return (
    <div className="space-y-4">
      {/* Yuqori boshqaruv paneli */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-emerald-700 to-emerald-600 p-4 text-white shadow-lg shadow-emerald-700/20 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/20">
            <ShieldCheck size={24} />
          </span>
          <div>
            <h1 className="text-lg font-extrabold leading-tight sm:text-2xl">
              Master Admin Panel
            </h1>
            <p className="text-xs text-emerald-50 sm:text-sm">
              {settings.siteName || 'Yaqinda'} · Razrabotchik boshqaruv markazi
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/market"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl bg-white px-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50 active:scale-95"
          >
            <ExternalLink size={17} />
            Saytni ko'rish / Bozor
          </Link>
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            aria-label="Yangilash"
            className="grid h-11 w-11 place-items-center rounded-2xl bg-white/20 text-white transition hover:bg-white/30 disabled:opacity-50"
          >
            <RefreshCw size={19} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Xabarlar */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-medium text-emerald-800">
          {success}
        </div>
      )}
      {settingsForm?.maintenanceMode && (
        <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800">
          <Wrench size={18} />
          Texnik ishlar rejimi yoqilgan. Oddiy foydalanuvchilar saytga kira olmaydi.
        </div>
      )}

      <div className="flex flex-col gap-4 md:flex-row">
        {/* Sidebar (desktop) / gorizontal menyu (mobile) */}
        <aside className="md:w-56 md:shrink-0">
          <nav className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl px-3.5 text-sm font-bold transition md:w-full ${
                  section === s.id
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <s.icon size={19} className="shrink-0" />
                <span className="whitespace-nowrap">{s.label}</span>
                {s.id === 'listings' && pendingCount > 0 && (
                  <span
                    className={`ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] ${
                      section === s.id ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </aside>

        {/* Asosiy mazmun */}
        <div className="min-w-0 flex-1">
          {loading && !stats ? (
            <div className="card text-center text-base text-slate-500">Yuklanmoqda...</div>
          ) : (
            <>
              {/* 1. Boshqaruv va statistika */}
              {section === 'dashboard' && (
                <div className="space-y-4">
                  <WeatherWidget defaultRegion={user?.region || 'Toshkent'} />

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {statCards.map((card) => (
                      <div key={card.title} className={`rounded-3xl p-4 shadow-sm ${card.tone}`}>
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`text-xs font-semibold leading-snug ${
                              card.tone.includes('bg-white') ? 'text-slate-500' : 'text-white/85'
                            }`}
                          >
                            {card.title}
                          </p>
                          <card.icon size={20} className="shrink-0" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold">{formatNumber(card.value)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {roleCards.map((card) => (
                      <div
                        key={card.title}
                        className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm"
                      >
                        <div className="flex items-center gap-2 text-slate-500">
                          <card.icon size={18} />
                          <p className="text-xs font-semibold leading-snug">{card.title}</p>
                        </div>
                        <p className="mt-2 text-xl font-extrabold text-slate-900">
                          {formatNumber(card.value)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Ombor ko'chatlari */}
                  <div className="card flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                        <Package size={24} />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-500">
                          Ombordagi ko'chatlar
                        </p>
                        <p className="text-2xl font-extrabold text-slate-900">
                          {formatNumber(analytics?.inventory?.kochatStock ?? 0)} dona
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-500">
                        Turlar: {formatNumber(analytics?.inventory?.kochatCount ?? 0)} ta
                      </p>
                      <p className="text-sm font-bold text-emerald-700">
                        Qiymati: {formatSum(analytics?.inventory?.kochatValue ?? 0)}
                      </p>
                    </div>
                  </div>

                  {/* Viloyatlar bo'yicha tahlil */}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="card">
                      <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900">
                        <Users size={18} />
                        Foydalanuvchilar (viloyatlar)
                      </h2>
                      {(analytics?.regions?.users || []).length === 0 ? (
                        <p className="text-sm text-slate-500">Ma'lumot yo'q</p>
                      ) : (
                        <div className="space-y-2.5">
                          {analytics.regions.users.slice(0, 8).map((r) => (
                            <div key={r.region}>
                              <div className="mb-1 flex items-center justify-between text-sm">
                                <span className="font-semibold text-slate-700">{r.region}</span>
                                <span className="font-bold text-slate-900">{r.count}</span>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-emerald-50">
                                <div
                                  className="h-full rounded-full bg-emerald-500"
                                  style={{
                                    width: `${Math.max(6, Math.round((r.count / maxRegionUsers) * 100))}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="card">
                      <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900">
                        <Store size={18} />
                        E'lonlar (viloyatlar)
                      </h2>
                      {(analytics?.regions?.listings || []).length === 0 ? (
                        <p className="text-sm text-slate-500">Ma'lumot yo'q</p>
                      ) : (
                        <div className="space-y-2.5">
                          {analytics.regions.listings.slice(0, 8).map((r) => (
                            <div key={r.region}>
                              <div className="mb-1 flex items-center justify-between text-sm">
                                <span className="font-semibold text-slate-700">{r.region}</span>
                                <span className="font-bold text-slate-900">{r.count}</span>
                              </div>
                              <div className="h-2 overflow-hidden rounded-full bg-emerald-50">
                                <div
                                  className="h-full rounded-full bg-emerald-500"
                                  style={{
                                    width: `${Math.max(
                                      6,
                                      Math.round(
                                        (r.count /
                                          Math.max(
                                            1,
                                            ...analytics.regions.listings.map((x) => x.count)
                                          )) *
                                          100
                                      )
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Sayt sozlamalari */}
              {section === 'settings' && settingsForm && (
                <form onSubmit={saveSettings} className="space-y-4">
                  <div className="card space-y-4">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Asosiy ma'lumotlar
                    </h2>
                    <div>
                      <label className="label" htmlFor="siteName">
                        Sayt nomi
                      </label>
                      <input
                        id="siteName"
                        type="text"
                        className="input"
                        value={settingsForm.siteName}
                        onChange={(e) => setSettingField('siteName', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="bannerTitle">
                        Banner sarlavhasi
                      </label>
                      <input
                        id="bannerTitle"
                        type="text"
                        className="input"
                        value={settingsForm.bannerTitle}
                        onChange={(e) => setSettingField('bannerTitle', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="bannerSubtitle">
                        Banner matni
                      </label>
                      <textarea
                        id="bannerSubtitle"
                        rows={3}
                        className="input"
                        value={settingsForm.bannerSubtitle}
                        onChange={(e) => setSettingField('bannerSubtitle', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="announcementText">
                        <span className="inline-flex items-center gap-1.5">
                          <Megaphone size={17} />
                          Tepadagi ogohlantirish / e'lon matni
                        </span>
                      </label>
                      <textarea
                        id="announcementText"
                        rows={2}
                        className="input"
                        placeholder="Masalan: Ertaga bozor ishlamaydi. Yangi ko'chatlar keldi!"
                        value={settingsForm.announcementText}
                        onChange={(e) => setSettingField('announcementText', e.target.value)}
                      />
                      <p className="mt-1.5 text-sm text-slate-500">
                        Bo'sh qoldirsangiz, lenta sayt tepasida ko'rinmaydi.
                      </p>
                    </div>
                  </div>

                  <div className="card space-y-4">
                    <h2 className="text-lg font-extrabold text-slate-900">Rejimlar</h2>
                    <div className="flex items-center justify-between gap-4 rounded-2xl bg-amber-50 p-4">
                      <div>
                        <p className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                          <Wrench size={17} />
                          Texnik ishlar rejimi
                        </p>
                        <p className="mt-0.5 text-sm text-slate-600">
                          Yoqilsa, oddiy foydalanuvchilar saytga kira olmaydi. Faqat Admin kira oladi.
                        </p>
                      </div>
                      <Switch
                        checked={Boolean(settingsForm.maintenanceMode)}
                        onChange={(v) => setSettingField('maintenanceMode', v)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-2xl bg-emerald-50 p-4">
                      <div>
                        <p className="flex items-center gap-1.5 text-base font-bold text-slate-900">
                          <CheckCircle2 size={17} />
                          E'lonlarni avto-tasdiqlash
                        </p>
                        <p className="mt-0.5 text-sm text-slate-600">
                          Yoqilsa, yangi e'lonlar admin tekshiruvisiz darhol bozorga chiqadi.
                        </p>
                      </div>
                      <Switch
                        checked={Boolean(settingsForm.autoApproveListings)}
                        onChange={(v) => setSettingField('autoApproveListings', v)}
                      />
                    </div>
                  </div>

                  <div className="card space-y-3">
                    <h2 className="text-lg font-extrabold text-slate-900">Demo ma'lumotlar</h2>
                    <p className="text-sm text-slate-600">
                      14 ta viloyat bo'yicha real ko'rinishdagi fermer va pitomniklar, shuningdek
                      40+ ta e'lon bilan bazani to'ldiradi. Mavjud yozuvlar takrorlanmaydi.
                    </p>
                    <button
                      type="button"
                      className="btn-secondary w-full"
                      onClick={seedDemo}
                      disabled={seedingDemo}
                    >
                      <Sprout size={20} />
                      {seedingDemo
                        ? 'To\'ldirilmoqda...'
                        : '14 ta viloyat bo\'yicha Demo Bazani To\'ldirish'}
                    </button>
                  </div>

                  <button type="submit" className="btn-primary w-full" disabled={savingSettings}>
                    <Save size={20} />
                    {savingSettings ? 'Saqlanmoqda...' : 'Sozlamalarni saqlash'}
                  </button>
                </form>
              )}

              {/* 3. E'lonlar va VIP nazorati */}
              {section === 'listings' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {LISTING_FILTERS.map((f) => (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => setListingFilter(f.value)}
                        className={`min-h-11 rounded-full px-3.5 text-sm font-bold transition ${
                          listingFilter === f.value
                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                            : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {filteredListings.length === 0 ? (
                    <div className="card text-center text-base text-slate-500">
                      Bu bo'limda e'lonlar yo'q
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredListings.map((listing) => {
                        const badge = STATUS_BADGES[listing.status] || STATUS_BADGES.pending;
                        const rawImage = listing.image || listing.images?.[0] || '';
                        const seller = listing.seller || {};
                        const isBusy = busyId === listing._id;

                        return (
                          <div key={listing._id} className="card space-y-3 p-4">
                            <div className="flex gap-3">
                              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-emerald-50">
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
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                  <span className={`badge ${badge.className}`}>{badge.label}</span>
                                  {listing.isVip && (
                                    <span className="badge bg-amber-100 text-amber-700">
                                      ★ TOP/VIP
                                    </span>
                                  )}
                                  <span className="badge bg-slate-100 text-slate-600">
                                    {getLabel(categories, listing.category)}
                                  </span>
                                </div>
                                <h2 className="text-base font-extrabold text-slate-900 break-words">
                                  {listing.title}
                                </h2>
                                <p className="text-base font-extrabold text-emerald-700">
                                  {formatSum(listing.price)}
                                  <span className="text-sm font-semibold text-slate-500">
                                    {' '}
                                    / {listing.unit}
                                  </span>
                                </p>
                                <p className="text-sm text-slate-500">
                                  {formatNumber(listing.quantity)} {listing.unit} ·{' '}
                                  <span className="inline-flex items-center gap-1">
                                    <Eye size={13} /> {listing.views || 0}
                                  </span>
                                </p>
                              </div>
                            </div>

                            {listing.description && (
                              <p className="text-sm text-slate-600 break-words">
                                {listing.description}
                              </p>
                            )}

                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                              <span className="flex items-center gap-1.5">
                                <MapPin size={15} />
                                {listing.region}, {listing.district}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <CalendarDays size={15} />
                                {formatDate(listing.createdAt)}
                              </span>
                            </div>

                            <div className="rounded-2xl bg-emerald-50 px-3 py-2 text-sm text-slate-700">
                              <p className="font-bold text-slate-900">
                                Sotuvchi: {seller.fullName || "Noma'lum"}
                              </p>
                              <p className="flex items-center gap-1.5 text-slate-600">
                                <Phone size={14} />
                                {seller.phone || '—'}
                              </p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                              {listing.status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => approveListing(listing)}
                                  disabled={isBusy}
                                  className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-3 text-sm font-bold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
                                >
                                  <CheckCircle2 size={17} />
                                  Tasdiqlash
                                </button>
                              )}
                              {listing.status !== 'rejected' && (
                                <button
                                  type="button"
                                  onClick={() => rejectListing(listing)}
                                  disabled={isBusy}
                                  className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-amber-100 px-3 text-sm font-bold text-amber-800 transition hover:bg-amber-200 active:scale-[0.98] disabled:opacity-50"
                                >
                                  <XCircle size={17} />
                                  Rad etish
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleVip(listing)}
                                disabled={isBusy}
                                className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-bold transition active:scale-[0.98] disabled:opacity-50 ${
                                  listing.isVip
                                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                                    : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                }`}
                              >
                                <Star size={17} />
                                {listing.isVip ? 'VIP dan olish' : 'TOP qilish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditListing(listing)}
                                disabled={isBusy}
                                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-sky-50 px-3 text-sm font-bold text-sky-700 transition hover:bg-sky-100 active:scale-[0.98] disabled:opacity-50"
                              >
                                <Pencil size={17} />
                                Tahrirlash
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteListing(listing)}
                                disabled={isBusy}
                                className="col-span-2 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-red-50 px-3 text-sm font-bold text-red-600 transition hover:bg-red-100 active:scale-[0.98] disabled:opacity-50 sm:col-span-4"
                              >
                                <Trash2 size={17} />
                                Butunlay o'chirish
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* 4. Foydalanuvchilar bazasi */}
              {section === 'users' && (
                <div className="space-y-3">
                  <div className="relative">
                    <Search
                      size={20}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      className="input pl-11"
                      placeholder="Ism, telefon, viloyat yoki rol bo'yicha qidirish..."
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                    />
                  </div>
                  <p className="text-sm font-semibold text-slate-500">
                    Topildi: {filteredUsers.length} / {users.length} ta foydalanuvchi
                  </p>

                  {filteredUsers.length === 0 ? (
                    <div className="card text-center text-base text-slate-500">
                      Foydalanuvchilar topilmadi
                    </div>
                  ) : (
                    filteredUsers.map((item) => {
                      const isAdmin = item.role === 'admin';
                      const isBusy = busyId === item._id;

                      return (
                        <div key={item._id} className="card space-y-3 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`badge ${
                                    isAdmin
                                      ? 'bg-purple-100 text-purple-700'
                                      : 'bg-emerald-100 text-emerald-700'
                                  }`}
                                >
                                  {getRoleLabel(item.role)}
                                </span>
                                {!item.isActive && (
                                  <span className="badge bg-red-100 text-red-600">Bloklangan</span>
                                )}
                              </div>
                              <p className="text-base font-extrabold text-slate-900 break-words">
                                {item.fullName || 'Ismsiz foydalanuvchi'}
                              </p>
                              <p className="flex items-center gap-1.5 text-sm text-slate-600">
                                <Phone size={14} />
                                {item.phone}
                              </p>
                              <p className="flex items-center gap-1.5 text-sm text-slate-500">
                                <MapPin size={14} />
                                {[item.region, item.district].filter(Boolean).join(', ') || '—'}
                              </p>
                            </div>
                          </div>

                          {/* Rol tanlash */}
                          <div>
                            <label className="mb-1 block text-xs font-semibold text-slate-500">
                              Rol
                            </label>
                            <select
                              className="input min-h-12 py-2.5"
                              value={item.role}
                              disabled={isBusy}
                              onChange={(e) => changeRole(item, e.target.value)}
                            >
                              {ROLES.map((r) => (
                                <option key={r.value} value={r.value}>
                                  {r.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          {!isAdmin && (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                              <button
                                type="button"
                                onClick={() => resetPassword(item)}
                                disabled={isBusy}
                                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-sky-50 px-3 text-sm font-bold text-sky-700 transition hover:bg-sky-100 active:scale-[0.98] disabled:opacity-50"
                              >
                                <KeyRound size={17} />
                                Parolni yangilash
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleBlock(item)}
                                disabled={isBusy}
                                className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-bold transition active:scale-[0.98] disabled:opacity-50 ${
                                  item.isActive
                                    ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                    : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                }`}
                              >
                                {item.isActive ? <Ban size={17} /> : <RotateCcw size={17} />}
                                {item.isActive ? 'Bloklash' : 'Blokdan ochish'}
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteUser(item)}
                                disabled={isBusy}
                                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl bg-red-50 px-3 text-sm font-bold text-red-600 transition hover:bg-red-100 active:scale-[0.98] disabled:opacity-50"
                              >
                                <Trash2 size={17} />
                                O'chirish
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* 5. Kategoriyalar */}
              {section === 'categories' && (
                <div className="space-y-4">
                  <form onSubmit={addCategory} className="card space-y-3">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      Yangi kategoriya qo'shish
                    </h2>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="label" htmlFor="catLabel">
                          Nomi (ko'rinadigan)
                        </label>
                        <input
                          id="catLabel"
                          type="text"
                          className="input"
                          placeholder="Masalan: Gullar"
                          value={newCat.label}
                          onChange={(e) => setNewCat((p) => ({ ...p, label: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label className="label" htmlFor="catValue">
                          Kaliti (inglizcha, bo'sh joysiz)
                        </label>
                        <input
                          id="catValue"
                          type="text"
                          className="input"
                          placeholder="gullar"
                          value={newCat.value}
                          onChange={(e) => setNewCat((p) => ({ ...p, value: e.target.value }))}
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn-primary w-full sm:w-auto">
                      <Plus size={20} />
                      Kategoriya qo'shish
                    </button>
                  </form>

                  <div className="card space-y-2">
                    <h2 className="mb-2 text-lg font-extrabold text-slate-900">
                      Mavjud kategoriyalar ({categories.length})
                    </h2>
                    {categories.map((cat) => (
                      <div
                        key={cat.value}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-base font-bold text-slate-900">{cat.label}</p>
                          <p className="truncate text-xs text-slate-500">{cat.value}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCategory(cat.value)}
                          aria-label="O'chirish"
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6b. Yangiliklar boshqaruvi */}
              {section === 'news' && (
                <div className="space-y-4">
                  <form onSubmit={saveNews} className="card space-y-3">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {editingNews ? 'Yangilikni tahrirlash' : "Yangi yangilik qo'shish"}
                    </h2>
                    <div>
                      <label className="label">Sarlavha *</label>
                      <input
                        type="text"
                        className="input"
                        value={newsForm.title}
                        onChange={(e) => setNewsForm((p) => ({ ...p, title: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label className="label">Kategoriya</label>
                      <select
                        className="input"
                        value={newsForm.category}
                        onChange={(e) => setNewsForm((p) => ({ ...p, category: e.target.value }))}
                      >
                        {['Yangilik', 'Subsidiya', 'Yashil Makon', 'Eksport'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="label">Qisqa mazmun</label>
                      <textarea
                        rows={2}
                        className="input"
                        value={newsForm.summary}
                        onChange={(e) => setNewsForm((p) => ({ ...p, summary: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="label">To'liq matn</label>
                      <textarea
                        rows={5}
                        className="input"
                        value={newsForm.content}
                        onChange={(e) => setNewsForm((p) => ({ ...p, content: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="label">Rasm URL (ixtiyoriy)</label>
                      <input
                        type="text"
                        className="input"
                        value={newsForm.image}
                        onChange={(e) => setNewsForm((p) => ({ ...p, image: e.target.value }))}
                      />
                    </div>
                    <div className="flex gap-2">
                      {editingNews && (
                        <button type="button" onClick={resetNewsForm} className="btn-secondary flex-1">
                          Bekor qilish
                        </button>
                      )}
                      <button type="submit" className="btn-primary flex-1" disabled={busyId === 'news'}>
                        <Save size={18} />
                        {busyId === 'news'
                          ? 'Saqlanmoqda...'
                          : editingNews
                          ? 'Saqlash'
                          : "Qo'shish"}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {news.length === 0 ? (
                      <div className="card text-center text-slate-500">Yangiliklar yo'q</div>
                    ) : (
                      news.map((item) => (
                        <div key={item._id} className="card space-y-2 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <span className="badge bg-emerald-100 text-emerald-700">{item.category}</span>
                              <h3 className="mt-1 text-base font-extrabold text-slate-900 break-words">
                                {item.title}
                              </h3>
                              {item.summary && (
                                <p className="text-sm text-slate-600 break-words">{item.summary}</p>
                              )}
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <button
                                type="button"
                                onClick={() => editNewsItem(item)}
                                className="grid h-10 w-10 place-items-center rounded-xl bg-sky-50 text-sky-700 transition hover:bg-sky-100"
                              >
                                <Pencil size={17} />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteNewsItem(item)}
                                className="grid h-10 w-10 place-items-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100"
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 6. Tizim jurnali */}
              {section === 'logs' && (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-slate-500">
                    So'nggi {logs.length} ta harakat
                  </p>
                  {logs.length === 0 ? (
                    <div className="card text-center text-base text-slate-500">
                      Hozircha jurnal bo'sh
                    </div>
                  ) : (
                    logs.map((log) => (
                      <div key={log._id} className="card flex items-start gap-3 p-3.5">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                          <ScrollText size={19} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="badge bg-emerald-100 text-emerald-700">
                              {ACTION_LABELS[log.action] || log.action}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatDateTime(log.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-700 break-words">{log.details}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Bajaruvchi: {log.actor?.fullName || log.actorName || 'Tizim'}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* E'lonni tahrirlash oynasi */}
      <Modal
        open={Boolean(editListing)}
        onClose={() => {
          setEditListing(null);
          setEditForm(null);
        }}
        title="E'lonni tahrirlash"
      >
        {editError && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
            {editError}
          </div>
        )}
        {editForm && (
          <form onSubmit={saveEditListing} className="space-y-4">
            <div>
              <label className="label" htmlFor="editTitle">
                Sarlavha
              </label>
              <input
                id="editTitle"
                type="text"
                className="input"
                value={editForm.title}
                onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="editDesc">
                Tavsif
              </label>
              <textarea
                id="editDesc"
                rows={3}
                className="input"
                value={editForm.description}
                onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="editPrice">
                  Narx (so'm)
                </label>
                <input
                  id="editPrice"
                  type="number"
                  min="0"
                  step="any"
                  className="input"
                  value={editForm.price}
                  onChange={(e) => setEditForm((p) => ({ ...p, price: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="editQty">
                  Miqdor
                </label>
                <input
                  id="editQty"
                  type="number"
                  min="0"
                  step="any"
                  className="input"
                  value={editForm.quantity}
                  onChange={(e) => setEditForm((p) => ({ ...p, quantity: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="editCategory">
                  Kategoriya
                </label>
                <select
                  id="editCategory"
                  className="input"
                  value={editForm.category}
                  onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="editUnit">
                  Birlik
                </label>
                <select
                  id="editUnit"
                  className="input"
                  value={editForm.unit}
                  onChange={(e) => setEditForm((p) => ({ ...p, unit: e.target.value }))}
                >
                  {UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="editRegion">
                  Viloyat
                </label>
                <input
                  id="editRegion"
                  type="text"
                  className="input"
                  value={editForm.region}
                  onChange={(e) => setEditForm((p) => ({ ...p, region: e.target.value }))}
                />
              </div>
              <div>
                <label className="label" htmlFor="editDistrict">
                  Tuman
                </label>
                <input
                  id="editDistrict"
                  type="text"
                  className="input"
                  value={editForm.district}
                  onChange={(e) => setEditForm((p) => ({ ...p, district: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="editStatus">
                  Holat
                </label>
                <select
                  id="editStatus"
                  className="input"
                  value={editForm.status}
                  onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                >
                  <option value="pending">Tekshiruvda</option>
                  <option value="approved">Tasdiqlangan</option>
                  <option value="rejected">Rad etilgan</option>
                </select>
              </div>
              <div className="flex items-end">
                <label className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4">
                  <span className="flex items-center gap-1.5 text-sm font-bold text-amber-800">
                    <Star size={17} />
                    TOP / VIP
                  </span>
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-amber-500"
                    checked={editForm.isVip}
                    onChange={(e) => setEditForm((p) => ({ ...p, isVip: e.target.checked }))}
                  />
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary w-full"
              disabled={busyId === editListing?._id}
            >
              <Save size={20} />
              {busyId === editListing?._id ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
