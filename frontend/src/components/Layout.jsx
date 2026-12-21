// ============================================================
// LAYOUT — Toza Flexbox tuzilma (overflow-x yo'q)
// ============================================================
import { useState, useEffect } from 'react';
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
  TreePine,
  Bug,
  MessagesSquare,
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
  CalendarDays,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../constants/options';
import InstallAppButton from './InstallAppButton';
import GlobalSearch from './GlobalSearch';
import ThemeToggle from './ThemeToggle';
import NotificationBell from './NotificationBell';
import { useSite } from '../context/SiteContext';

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
      { to: '/cold-storage', label: 'Muzlatkich omborlar', icon: Snowflake },
      { to: '/escrow', label: 'Xavfsiz Savdo (Escrow)', icon: ShieldCheck },
    ],
  },
  {
    title: 'Aqlli Vositalar',
    items: [
      { to: '/ai', label: 'AI Maslahatchi', icon: Sparkles, roles: ['fermer', 'pitomnik', 'xaridor'] },
      { to: '/field-mapper', label: "Dala Maydoni O'lchagich", icon: Map },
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

export default function Layout() {
  const { user, logout } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const navItems = user
    ? SIDEBAR_GROUPS.flatMap((g) => g.items).filter((item) =>
        item.roles ? item.roles.includes(user.role) : true
      )
    : SIDEBAR_GROUPS.flatMap((g) => g.items).filter((item) => !item.roles);

  const canSee = (item) => {
    if (!item.roles) return true;
    if (!user) return false;
    return item.roles.includes(user.role);
  };

  const currentPageLabel =
    SIDEBAR_GROUPS.flatMap((g) => g.items).find((i) => i.to === location.pathname)?.label ||
    'Bosh sahifa';

  const handleLogout = () => {
    logout();
    navigate('/market');
  };

  return (
    <div className="flex h-screen w-full overflow-hidden overflow-x-hidden bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 transform border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 md:static md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 px-4 dark:border-slate-800">
            <NavLink to="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
                <Leaf size={20} />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {settings.siteName || 'Yashil Makon'}
              </span>
            </NavLink>
          </div>

          <div className="scrollbar-thin flex-1 overflow-y-auto px-3 py-3">
            {SIDEBAR_GROUPS.map((group) => {
              const visibleItems = group.items.filter(canSee);
              if (visibleItems.length === 0) return null;
              return (
                <div key={group.title} className="mb-5">
                  <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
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
                          `flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
                            isActive
                              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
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

          <div className="shrink-0 border-t border-slate-200 p-3 dark:border-slate-800">
            {user ? (
              <div className="space-y-2">
                <div className="rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                    {user.fullName || user.phone}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {getRoleLabel(user.role)} · {user.district}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                >
                  <LogOut size={18} />
                  Chiqish
                </button>
              </div>
            ) : (
              <NavLink
                to="/auth"
                className="btn-primary flex w-full items-center justify-center gap-2"
              >
                <LogIn size={18} />
                Kirish
              </NavLink>
            )}
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 transition hover:bg-slate-200 md:hidden dark:bg-slate-800 dark:text-slate-300"
            aria-label="Menyuni ochish"
          >
            <Menu size={20} />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="hidden truncate text-base font-bold text-slate-900 md:block dark:text-slate-100">
              {currentPageLabel}
            </span>
            <GlobalSearch />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <NotificationBell />
            <ThemeToggle />
            <InstallAppButton />
            {user ? (
              <Link
                to="/profile"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-sm font-bold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                aria-label="Profil"
              >
                <User size={18} />
                <span className="hidden sm:inline">Profil</span>
              </Link>
            ) : (
              <NavLink
                to="/auth"
                className="btn-primary min-h-10 shrink-0 px-3 py-2 text-sm"
              >
                <LogIn size={18} className="shrink-0" />
                <span className="whitespace-nowrap">Kirish</span>
              </NavLink>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}