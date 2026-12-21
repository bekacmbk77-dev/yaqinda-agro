// ============================================================
// LAYOUT — Yuqori sarlavha, chap yon menyu (sidebar) va mobil pastki menyu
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
  User,
  Newspaper,
  Globe,
  Wrench,
  Truck,
  CalendarDays,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../constants/options';
import InstallAppButton from './InstallAppButton';
import GlobalSearch from './GlobalSearch';
import ThemeToggle from './ThemeToggle';
import { useSite } from '../context/SiteContext';
import api from '../api/client';
import AdminContactButton from './AdminContactButton';

// Chap yon menyu guruhlari
const SIDEBAR_GROUPS = [
  {
    title: 'Asosiy',
    items: [
      { to: '/market', label: 'Bozor', icon: Store },
      { to: '/', label: 'Boshqaruv paneli', icon: LayoutDashboard, roles: ['fermer', 'pitomnik', 'xaridor'] },
      { to: '/inventory', label: 'Ombor', icon: Package, roles: ['fermer', 'pitomnik'] },
      { to: '/finance', label: 'Kirim-chiqim daftari', icon: Wallet, roles: ['fermer', 'pitomnik', 'xaridor'] },
      { to: '/admin', label: 'Admin Panel', icon: ShieldCheck, roles: ['admin'] },
    ],
  },
  {
    title: 'Savdo va Xizmatlar',
    items: [
      { to: '/exporters', label: 'Eksportchilar', icon: Globe },
      { to: '/specialists', label: 'Ustalar katalogi', icon: Wrench },
      { to: '/verified-nurseries', label: 'Pitomniklar reytingi', icon: ShieldCheck },
      { to: '/auctions', label: 'Onlayn Auksion', icon: Gavel },
      { to: '/market', label: 'Tenderlar', icon: Gavel },
      { to: '/cold-storage', label: 'Muzlatkich omborlar', icon: Snowflake },
      { to: '/market', label: 'Logistika', icon: Truck },
      { to: '/escrow', label: 'Xavfsiz Savdo (Escrow)', icon: ShieldCheck },
    ],
  },
  {
    title: 'Aqlli Vositalar',
    items: [
      { to: '/ai', label: 'AI Maslahatchi', icon: Sparkles, roles: ['fermer', 'pitomnik', 'xaridor'] },
      { to: '/ai', label: 'AI Barg Doktori', icon: Sparkles, roles: ['fermer', 'pitomnik', 'xaridor'] },
      { to: '/field-mapper', label: "Dala Maydoni O'lchagich (Xarita)", icon: Map },
      { to: '/passport', label: "Ko'chat Pasporti (QR)", icon: QrCode },
      { to: '/finance', label: 'Biznes-Reja Kalkulyatori', icon: Calculator, roles: ['fermer', 'pitomnik', 'xaridor'] },
      { to: '/soil-guide', label: 'Tuproq Tahlilchisi', icon: Sprout },
      { to: '/agro-tools', label: 'Agro-Vositalar (Kalendar)', icon: CalendarDays, roles: ['fermer', 'pitomnik', 'xaridor'] },
    ],
  },
  {
    title: "Ma'lumot va Ta'lim",
    items: [
      { to: '/news', label: 'Agro-Yangiliklar', icon: Newspaper },
      { to: '/subsidies', label: 'Kredit va Subsidiyalar', icon: Landmark },
      { to: '/academy', label: 'Agro-Akademiya', icon: GraduationCap },
      { to: '/diseases', label: 'Kasalliklar Ensiklopediyasi', icon: Bug },
      { to: '/green', label: 'Ekologiya Reytingi', icon: TreePine },
      { to: '/community', label: 'Fermerlar Forumi', icon: MessagesSquare },
    ],
  },
];

const MOBILE_COLS = ['grid-cols-1', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5', 'grid-cols-6'];

export default function Layout() {
  const { user, logout } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
    setSidebarOpen(false);
  }, [location.pathname]);

  // Foydalanuvchi roliga mos menyu bandlari
  const navItems = user
    ? SIDEBAR_GROUPS.flatMap((g) => g.items).filter((item) =>
        item.roles ? item.roles.includes(user.role) : true
      )
    : SIDEBAR_GROUPS.flatMap((g) => g.items).filter((item) => !item.roles);

  // Mobil pastki menyu: 5 ta asosiy band + "Ko'proq"
  const mobileBase = user
    ? navItems.filter((item) => ['/', '/inventory', '/finance', '/market'].includes(item.to)).slice(0, 5)
    : [
        { to: '/market', label: 'Bozor', icon: Store, end: false },
        { to: '/prices', label: 'Narxlar', icon: BarChart3, end: false },
      ];
  const mobileItems = [
    ...mobileBase.map((i) => ({ ...i, end: i.to === '/' })),
    { to: '/more', label: "Ko'proq", icon: LayoutGrid, end: false },
  ];

  const handleLogout = () => {
    logout();
    navigate('/market');
  };

  const canSee = (item) => {
    if (!item.roles) return true;
    if (!user) return false;
    return item.roles.includes(user.role);
  };

  return (
    <div className="flex min-h-screen">
      {/* Chap yon menyu (desktop: doimiy, mobil: drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-green-100 bg-white transition-transform duration-200 dark:border-green-900 dark:bg-slate-950 md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-green-100 px-4 py-3 dark:border-green-900">
            <NavLink to="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-2xl bg-green-600 text-white shadow-md shadow-green-600/25">
                <Leaf size={20} />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-green-700 dark:text-green-300">
                {settings.siteName || 'Yashil Makon'}
              </span>
            </NavLink>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-xl bg-green-50 text-green-700 md:hidden dark:bg-green-900/40"
              aria-label="Menyuni yopish"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-3">
            {SIDEBAR_GROUPS.map((group) => {
              const visibleItems = group.items.filter(canSee);
              if (visibleItems.length === 0) return null;
              return (
                <div key={group.title} className="mb-4">
                  <p className="mb-1.5 px-2 text-[11px] font-extrabold uppercase tracking-wide text-green-700 dark:text-green-400">
                    {group.title}
                  </p>
                  <nav className="space-y-1">
                    {visibleItems.map((item) => (
                      <NavLink
                        key={item.to + item.label}
                        to={item.to}
                        end={item.to === '/'}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold transition ${
                            isActive
                              ? 'bg-green-600 text-white shadow-md shadow-green-600/20'
                              : 'text-slate-700 hover:bg-green-50 hover:text-green-700 dark:text-slate-300 dark:hover:bg-green-900/40'
                          }`
                        }
                      >
                        <item.icon size={18} />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    ))}
                  </nav>
                </div>
              );
            })}
          </div>

          {user && (
            <div className="border-t border-green-100 p-3 dark:border-green-900">
              <div className="rounded-2xl bg-green-50 px-3 py-2 dark:bg-green-900/40">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  {user.fullName || user.phone}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {getRoleLabel(user.role)} · {user.district}
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobil overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Asosiy ustun */}
      <div className="flex min-h-screen flex-1 flex-col md:ml-64">
        {/* Sayt tepasidagi tezkor e'lon / ogohlantirish lentasi */}
        {settings.announcementText && (
          <div className="bg-amber-400 px-4 py-2 text-center text-sm font-bold text-amber-950">
            {settings.announcementText}
          </div>
        )}

        {/* Yuqori sarlavha */}
        <header className="sticky top-0 z-20 border-b border-green-100 bg-white/90 backdrop-blur dark:border-green-900 dark:bg-slate-950/90">
          <div className="flex w-full items-center justify-between gap-2 px-4 py-3">
            {/* Chap: mobil menyu tugmasi + Logo */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="grid h-11 w-11 place-items-center rounded-2xl bg-green-50 text-green-700 transition hover:bg-green-100 active:scale-95 md:hidden dark:bg-green-900/40 dark:text-green-300"
                aria-label="Menyuni ochish"
              >
                <Menu size={20} />
              </button>
              <NavLink to="/" className="flex shrink-0 items-center gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-green-600 text-white shadow-md shadow-green-600/25">
                  <Leaf size={22} />
                </span>
                <span className="hidden text-xl font-extrabold tracking-tight text-green-700 sm:inline dark:text-green-300">
                  {settings.siteName || 'Yashil Makon'}
                </span>
              </NavLink>
            </div>

            {/* O'ng: Qidiruv, mavzu, o'rnatish, profil/chiqish */}
            <div className="flex shrink-0 items-center gap-1.5">
              <GlobalSearch />
              <ThemeToggle />
              <InstallAppButton />
              {user ? (
                <div className="flex items-center gap-2">
                  <Link
                    to="/profile"
                    className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-green-50 px-3 text-sm font-bold text-green-700 transition hover:bg-green-100 dark:bg-green-900/40 dark:text-green-300"
                    aria-label="Profil"
                  >
                    <User size={18} />
                    <span className="hidden sm:inline">Profil</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-green-50 px-3 text-sm font-bold text-green-700 transition hover:bg-green-100 dark:bg-green-900/40 dark:text-green-300"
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

        {/* Jonli Agro-Birja Narxlari — ticker */}
        <div className="w-full overflow-hidden border-b border-green-100 bg-green-50/80 py-2 dark:border-green-900 dark:bg-green-900/30">
          <div className="flex w-max animate-marquee gap-8 whitespace-nowrap px-4 text-sm font-bold text-green-700 dark:text-green-300">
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

        {/* Sahifa mazmuni */}
        <main
          key={location.pathname}
          className="page-enter mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-5 md:pb-10"
        >
          <Outlet />
        </main>

        {/* Mobil pastki menyu */}
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-green-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(22,163,74,0.08)] md:hidden dark:border-green-900 dark:bg-slate-950">
          <div
            className={`mx-auto grid max-w-lg gap-0.5 px-1.5 py-1.5 ${
              MOBILE_COLS[Math.min(mobileItems.length, 6)]
            }`}
          >
            {mobileItems.map((item) => (
              <NavLink
                key={item.to + item.label}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center text-[10px] font-bold leading-tight transition sm:text-xs ${
                    isActive
                      ? 'bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                      : 'text-slate-500 hover:bg-green-50 hover:text-green-700 dark:text-slate-400'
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
        <footer className="mt-auto border-t border-green-100 bg-white/80 pb-24 pt-6 md:pb-6 dark:border-green-900 dark:bg-slate-950/80">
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
    </div>
  );
}
