// ============================================================
// LAYOUT — Yuqori sarlavha, desktop menyu va mobil pastki menyu
// ============================================================
import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Wallet,
  Store,
  LogOut,
  Leaf,
  LogIn,
  Sparkles,
  ShieldCheck,
  Calculator,
  BarChart3,
  TreePine,
  Tractor,
  Bug,
  MessagesSquare,
  LayoutGrid,
  QrCode,
  Map,
  Landmark,
  Gavel,
  Snowflake,
  Sprout,
  GraduationCap,
  ChevronDown,
  User,
  Newspaper,
  Globe,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../constants/options';
import InstallAppButton from './InstallAppButton';
import GlobalSearch from './GlobalSearch';
import ThemeToggle from './ThemeToggle';
import { useSite } from '../context/SiteContext';
import api from '../api/client';
import AdminContactButton from './AdminContactButton';

// Menyu bandlari (mobile: mobil pastki menyuda ko'rinadigan asosiy bandlar)
const NAV_ITEMS = [
  { to: '/', label: 'Boshqaruv', icon: LayoutDashboard, end: true, roles: ['fermer', 'pitomnik', 'xaridor'], mobile: true },
  { to: '/inventory', label: 'Ombor', icon: Package, roles: ['fermer', 'pitomnik'], mobile: true },
  { to: '/finance', label: 'Daftar', icon: Wallet, roles: ['fermer', 'pitomnik', 'xaridor'], mobile: true },
  { to: '/market', label: 'Bozor', icon: Store, roles: ['fermer', 'pitomnik', 'xaridor'], mobile: true },
  { to: '/agro-tools', label: 'Agro-Yordamchi', icon: Calculator, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/ai', label: 'AI Maslahatchi', icon: Sparkles, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/prices', label: 'Narxlar', icon: BarChart3, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/green', label: 'Yashil Makon', icon: TreePine, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/services', label: 'Xizmatlar', icon: Tractor, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/diseases', label: 'Kasalliklar', icon: Bug, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/community', label: 'Maslahatxona', icon: MessagesSquare, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/admin', label: 'Admin Panel', icon: ShieldCheck, roles: ['admin'], mobile: true },
];

const MOBILE_COLS = ['grid-cols-1', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5', 'grid-cols-6'];

const QUICK_NAV = [
  { to: '/market', label: 'Bozor', icon: Store },
  { to: '/news', label: 'Yangiliklar', icon: Newspaper },
  { to: '/exporters', label: 'Eksportchilar', icon: Globe },
  { to: '/specialists', label: 'Ustalar', icon: Wrench },
  { to: '/verified-nurseries', label: 'Pitomniklar', icon: ShieldCheck },
  { to: '/auctions', label: 'Auksion', icon: Gavel },
  { to: '/field-mapper', label: 'Xarita', icon: Map },
  { to: '/passport', label: 'Pasport', icon: QrCode },
  { to: '/ai', label: 'AI Doktor', icon: Sparkles },
  { to: '/subsidies', label: 'Kredit', icon: Landmark },
  { to: '/academy', label: 'Akademiya', icon: GraduationCap },
  { to: '/prices', label: 'Narxlar', icon: BarChart3 },
  { to: '/cold-storage', label: 'Omborlar', icon: Snowflake },
  { to: '/soil-guide', label: 'Tuproq', icon: Sprout },
  { to: '/escrow', label: 'Xavfsiz Savdo', icon: ShieldCheck },
];

// "Ekotizim" mega-menyu bandlari
const ECOSYSTEM_ITEMS = [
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
];

export default function Layout() {
  const { user, logout } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [ecoOpen, setEcoOpen] = useState(false);
  const ecoRef = useRef(null);
  const [prices, setPrices] = useState([]);

  useEffect(() => {
    let mounted = true;
    api
      .get('/prices')
      .then(({ data }) => {
        if (mounted) setPrices(data?.prices || []);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setEcoOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!ecoOpen) return undefined;
    const handler = (event) => {
      if (ecoRef.current && !ecoRef.current.contains(event.target)) {
        setEcoOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ecoOpen]);

  // Foydalanuvchi roliga mos menyu bandlari
  const navItems = user
    ? NAV_ITEMS.filter((item) => item.roles.includes(user.role))
    : [];

  // Mobil pastki menyu: 5 ta asosiy band + "Ko'proq"
  const mobileBase = user
    ? navItems.filter((item) => item.mobile).slice(0, 5)
    : [
        { to: '/market', label: 'Bozor', icon: Store, end: false },
        { to: '/prices', label: 'Narxlar', icon: BarChart3, end: false },
      ];
  const mobileItems = [
    ...mobileBase,
    { to: '/more', label: "Ko'proq", icon: LayoutGrid, end: false },
  ];

  const handleLogout = () => {
    logout();
    navigate('/market');
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Sayt tepasidagi tezkor e'lon / ogohlantirish lentasi */}
      {settings.announcementText && (
        <div className="bg-amber-400 px-4 py-2 text-center text-sm font-bold text-amber-950">
          {settings.announcementText}
        </div>
      )}

      {/* Yuqori sarlavha */}
      <header className="sticky top-0 z-30 border-b border-green-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 py-3">
          {/* Logotip */}
          <NavLink to="/" className="flex shrink-0 items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-green-600 text-white shadow-md shadow-green-600/25">
              <Leaf size={22} />
            </span>
            <span className="hidden text-xl font-extrabold tracking-tight text-green-700 sm:inline">
              {settings.siteName || 'Yaqinda'}
            </span>
          </NavLink>


          {/* Qidiruv, mavzu, o'rnatish va foydalanuvchi */}
          <div className="flex shrink-0 items-center gap-1.5">
            {/* Ekotizim mega-menyu */}
            <div ref={ecoRef} className="relative">
              <button
                type="button"
                onClick={() => setEcoOpen((v) => !v)}
                aria-expanded={ecoOpen}
                aria-haspopup="true"
                className="hidden h-11 items-center gap-1.5 rounded-2xl bg-green-50 px-3 text-sm font-bold text-green-700 transition hover:bg-green-100 active:scale-95 md:inline-flex"
              >
                <LayoutGrid size={18} />
                <span>Ekotizim</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform ${ecoOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <Link
                to="/more"
                className="grid h-11 w-11 place-items-center rounded-2xl bg-green-50 text-green-700 transition hover:bg-green-100 active:scale-95 md:hidden"
                aria-label="Barcha xizmatlar"
              >
                <LayoutGrid size={20} />
              </Link>

              {ecoOpen && (
                <div className="absolute right-0 top-full z-40 mt-2 w-[460px] max-w-[calc(100vw-2rem)] rounded-3xl border border-green-100 bg-white p-3 shadow-2xl animate-fade-up dark:border-green-900 dark:bg-slate-950">
                  <p className="px-2 pb-2 text-xs font-extrabold uppercase tracking-wide text-green-700">
                    Ekotizim modullari
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ECOSYSTEM_ITEMS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setEcoOpen(false)}
                        className="flex items-start gap-2.5 rounded-2xl p-2.5 transition hover:bg-green-50 dark:hover:bg-green-900/40"
                      >
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${item.tone}`}
                        >
                          <item.icon size={20} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-extrabold text-slate-900">
                            {item.title}
                          </span>
                          <span className="block text-[11px] font-medium leading-snug text-slate-500">
                            {item.desc}
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <GlobalSearch />
            <ThemeToggle />
            <InstallAppButton />
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-green-50 px-3 text-sm font-bold text-green-700 transition hover:bg-green-100"
                  aria-label="Profil"
                >
                  <User size={18} />
                  <span className="hidden sm:inline">Profil</span>
                </Link>
                <div className="hidden text-right lg:block">
                  <p className="text-sm font-bold leading-tight text-slate-900">
                    {user.fullName || user.phone}
                  </p>
                  <p className="text-xs text-slate-500">
                    {getRoleLabel(user.role)} · {user.district}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-green-50 px-3 text-sm font-bold text-green-700 transition hover:bg-green-100"
                >
                  <LogOut size={18} />
                  <span className="hidden sm:inline">Chiqish</span>
                </button>
              </div>
            ) : (
              <NavLink
                to="/auth"
                className="btn-primary min-h-11 shrink-0 px-3 py-2 text-xs leading-tight sm:px-4 sm:text-sm"
              >
                <LogIn size={18} className="shrink-0" />
                <span className="whitespace-nowrap">Kirish</span>
              </NavLink>
            )}
          </div>
        </div>
      </header>

      {/* Jonli Agro-Birja Narxlari — to'liq ekran kengligidagi silliq yuruvchi lenta (Ticker) */}
      <div className="w-full overflow-hidden border-b border-green-100 bg-green-50/80 py-2">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap px-4 text-sm font-bold text-green-700">
          <span className="shrink-0">Jonli Agro-Birja Narxlari</span>
          {(prices.length ? prices : [{ name: 'Narxlar', avgPrice: 0, unit: '' }]).map((p, i) => (
            <span key={p.id || i} className="shrink-0">
              {p.name}: {p.avgPrice ? `${p.avgPrice.toLocaleString('uz-UZ')} so'm` : ''} {p.unit || ''}
            </span>
          ))}
          <span className="shrink-0">Jonli Agro-Birja Narxlari</span>
          {(prices.length ? prices : [{ name: 'Narxlar', avgPrice: 0, unit: '' }]).map((p, i) => (
            <span key={`dup-${p.id || i}`} className="shrink-0">
              {p.name}: {p.avgPrice ? `${p.avgPrice.toLocaleString('uz-UZ')} so'm` : ''} {p.unit || ''}
            </span>
          ))}
        </div>
      </div>

      {/* Ochiq gorizontal navigatsiya qatori (birja lentasi ostida) */}
      <div className="w-full border-b border-green-100 bg-white/90 dark:border-green-900 dark:bg-slate-950/90">
        <div className="mx-auto max-w-5xl px-4 py-2">
          <div className="flex flex-wrap justify-center gap-2">
            {QUICK_NAV.map((n) => (
              <NavLink
                key={n.to + n.label}
                to={n.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    isActive ? 'bg-green-600 text-white shadow-md shadow-green-600/20' : 'bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/40 dark:text-green-300 dark:hover:bg-green-900/60'
                  }`
                }
              >
                <n.icon size={16} />
                {n.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      {/* Sahifa mazmuni — har bir marshrut almashganda fade-in bo'ladi */}
      <main
        key={location.pathname}
        className="page-enter mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-5 md:pb-10"
      >
        <Outlet />
      </main>

      {/* Mobil pastki menyu */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-green-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(22,163,74,0.08)] md:hidden">
        <div
          className={`mx-auto grid max-w-lg gap-0.5 px-1.5 py-1.5 ${
            MOBILE_COLS[Math.min(mobileItems.length, 6)]
          }`}
        >
          {mobileItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center text-[10px] font-bold leading-tight transition sm:text-xs ${
                  isActive
                    ? 'bg-green-50 text-green-700'
                    : 'text-slate-500 hover:bg-green-50 hover:text-green-700'
                }`
              }
            >
              <item.icon size={24} />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Sayt pastki qismi (Footer) */}
      <footer className="mt-auto border-t border-green-100 bg-white/80 pb-24 pt-6 md:pb-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-3 px-4 text-center">
          <p className="text-sm font-medium text-slate-500">
            {settings.siteName || 'Yaqinda'} — fermerlar, pitomniklar va xaridorlar uchun agro bozor
          </p>
          <AdminContactButton size="sm" />
          <p className="text-xs text-slate-400">
            Super Admin · Texnik yordam va VIP/TOP e'lonlar uchun bog'laning
          </p>
        </div>
      </footer>
    </div>
  );
}
