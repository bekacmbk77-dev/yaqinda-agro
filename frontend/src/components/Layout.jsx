// ============================================================
// LAYOUT — Yuqori sarlavha, desktop menyu va mobil pastki menyu
// ============================================================
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../constants/options';
import InstallAppButton from './InstallAppButton';
import { useSite } from '../context/SiteContext';

// Menyu bandlari
const NAV_ITEMS = [
  { to: '/', label: 'Boshqaruv', icon: LayoutDashboard, end: true, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/inventory', label: 'Ombor', icon: Package, roles: ['fermer', 'pitomnik'] },
  { to: '/finance', label: 'Daftar', icon: Wallet, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/market', label: 'Bozor', icon: Store, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/agro-tools', label: 'Agro-Yordamchi', icon: Calculator, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/ai', label: 'AI Maslahatchi', icon: Sparkles, roles: ['fermer', 'pitomnik', 'xaridor'] },
  { to: '/admin', label: 'Admin Panel', icon: ShieldCheck, roles: ['admin'] },
];

// Mobil pastki menyu ustunlari soni
const MOBILE_COLS = ['grid-cols-1', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-4', 'grid-cols-5', 'grid-cols-6'];

export default function Layout() {
  const { user, logout } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();

  // Foydalanuvchi roliga mos menyu bandlari
  const navItems = user
    ? NAV_ITEMS.filter((item) => item.roles.includes(user.role))
    : [];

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
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3">
          {/* Logotip */}
          <NavLink to="/" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-green-600 text-white shadow-md shadow-green-600/25">
              <Leaf size={22} />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-green-700">
              {settings.siteName || 'Yaqinda'}
            </span>
          </NavLink>

          {/* Desktop menyu */}
          {user && (
            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-4 py-2.5 text-base font-semibold transition ${
                      isActive
                        ? 'bg-green-100 text-green-700'
                        : 'text-slate-600 hover:bg-green-50 hover:text-green-700'
                    }`
                  }
                >
                  <item.icon size={20} />
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          {/* O'rnatish tugmasi, foydalanuvchi ma'lumoti va chiqish */}
          <InstallAppButton />
          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden text-right sm:block">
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
              <span className="whitespace-nowrap">Tizimga kirish / Ro'yxatdan o'tish</span>
            </NavLink>
          )}
        </div>
      </header>

      {/* Sahifa mazmuni */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-5 md:pb-10">
        <Outlet />
      </main>

      {/* Mobil pastki menyu */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-green-100 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(22,163,74,0.08)] md:hidden">
        <div
          className={`mx-auto grid max-w-lg gap-0.5 px-1.5 py-1.5 ${
            user ? MOBILE_COLS[Math.min(navItems.length, 6)] : 'grid-cols-2'
          }`}
        >
          {(user
            ? navItems
            : [
                { to: '/market', label: 'Bozor', icon: Store },
                { to: '/auth', label: 'Kirish', icon: LogIn },
              ]
          ).map((item) => (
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
    </div>
  );
}
