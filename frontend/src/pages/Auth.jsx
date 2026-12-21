// ============================================================
// AUTH SAHIFASI — Kirish va Ro'yxatdan o'tish
// Telefon raqam, parol, viloyat/tuman va rol tanlash.
// ============================================================
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Sprout,
  TreeDeciduous,
  ShoppingBasket,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSite } from '../context/SiteContext';
import { getApiError } from '../api/client';
import { REGIONS, ROLES } from '../constants/options';
import { extractPhoneDigits, formatPhoneDisplay } from '../utils/format';

// Rol kartochkalaridagi ikonkalar
const ROLE_ICONS = {
  fermer: Sprout,
  pitomnik: TreeDeciduous,
  xaridor: ShoppingBasket,
};

export default function Auth() {
  const { user, login, register, adminSecretLogin } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();

  // 'login', 'register' yoki 'admin'
  const [mode, setMode] = useState('login');
  const [secretCode, setSecretCode] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    password: '',
    role: 'fermer',
    region: 'Toshkent',
    district: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Telefon maydoni foydalanuvchi bosguncha yopiq turadi — brauzer autofill yozmasin
  const [phoneLocked, setPhoneLocked] = useState(true);

  // Telefon maydonida ko'rsatiladigan 9 ta raqam
  const phoneDigits = form.phone.startsWith('+998') ? form.phone.slice(4) : '';

  // Tizimga kirgan foydalanuvchi bu sahifaga kirmasin
  if (user) return <Navigate to="/" replace />;

  // Maydon qiymatini yangilash
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Telefon maydoni: faqat raqamlar, +998 prefiksi doimiy qoladi
  const handlePhoneChange = (e) => {
    const digits = extractPhoneDigits(e.target.value);
    setField('phone', digits ? `+998${digits}` : '');
  };

  // Maxfiy admin kodini yuborish
  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!secretCode.trim()) {
      return setError('Maxfiy kodni kiriting');
    }

    setSubmitting(true);
    try {
      await adminSecretLogin(secretCode.trim());
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Formani yuborish
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Oddiy tekshiruvlar (foydalanuvchiga tushunarli xabar)
    if (!/^\+998\d{9}$/.test(form.phone)) {
      return setError("Telefon raqam +998XXXXXXXXX ko'rinishida bo'lishi kerak. Masalan: +998901234567");
    }
    if (form.password.length < 6) {
      return setError("Parol kamida 6 belgidan iborat bo'lishi kerak");
    }
    if (mode === 'register' && (!form.region || !form.district.trim())) {
      return setError('Viloyat va tuman kiritilishi shart');
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.phone, form.password);
      } else {
        await register({
          fullName: form.fullName.trim(),
          phone: form.phone,
          password: form.password,
          role: form.role,
          region: form.region,
          district: form.district.trim(),
        });
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Rejimni almashtirish
  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-emerald-100 via-emerald-50 to-white px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logotip va sarlavha */}
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-3xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25">
            <Leaf size={34} />
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-emerald-700">
            {settings.siteName || 'Yaqinda'}
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Fermerlar, pitomniklar va xaridorlar uchun agro bozor
          </p>
        </div>

        <div className="card p-5 sm:p-6">
          {/* Kirish / Ro'yxatdan o'tish / Admin tanlovi */}
          <div className="mb-5 grid grid-cols-3 gap-1.5 rounded-2xl bg-emerald-50 p-1.5">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1 text-sm font-bold transition sm:text-base ${
                mode === 'login'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-emerald-700'
              }`}
            >
              <LogIn size={20} />
              Kirish
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1 text-sm font-bold transition sm:text-base ${
                mode === 'register'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-emerald-700'
              }`}
            >
              <UserPlus size={18} />
              Ro'yxatdan o'tish
            </button>
            <button
              type="button"
              onClick={() => switchMode('admin')}
              className={`flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-1 text-sm font-bold transition sm:text-base ${
                mode === 'admin'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-emerald-700'
              }`}
            >
              <ShieldCheck size={18} />
              Admin
            </button>
          </div>

          {/* Xato xabari */}
          {error && (
            <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
              {error}
            </div>
          )}

          {mode === 'admin' ? (
            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="label" htmlFor="secretCode">
                  Maxfiy admin kodi
                </label>
                <div className="relative">
                  <KeyRound
                    size={20}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="secretCode"
                    type="password"
                    autoComplete="off"
                    className="input pl-11"
                    placeholder="Maxfiy kodni kiriting"
                    value={secretCode}
                    onChange={(e) => setSecretCode(e.target.value)}
                    required
                  />
                </div>
                <p className="mt-1.5 text-sm text-slate-500">
                  Maxfiy kodni kiritib, Super Admin sifatida panelga kirasiz.
                </p>
              </div>
              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? 'Tekshirilmoqda...' : 'Kirish'}
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* To'liq ism (faqat ro'yxatdan o'tishda) */}
            {mode === 'register' && (
              <div>
                <label className="label" htmlFor="fullName">
                  To'liq ism
                </label>
                <input
                  id="fullName"
                  type="text"
                  className="input"
                  placeholder="Masalan: Ali Valiyev"
                  value={form.fullName}
                  onChange={(e) => setField('fullName', e.target.value)}
                />
              </div>
            )}

            {/* Telefon raqam */}
            <div>
              <label className="label" htmlFor="phone">
                Telefon raqam
              </label>
              <div className="flex items-stretch overflow-hidden rounded-2xl border-2 border-emerald-100 bg-white transition focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100">
                <span className="flex select-none items-center border-r-2 border-emerald-100 bg-emerald-50 px-3 text-base font-bold text-emerald-700 sm:px-4">
                  +998
                </span>
                <input
                  id="phone"
                  name="phone_national"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  readOnly={phoneLocked}
                  onFocus={() => setPhoneLocked(false)}
                  onBlur={() => {
                    if (!phoneDigits) setPhoneLocked(true);
                  }}
                  className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-base font-semibold tracking-wide text-slate-900 outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400"
                  placeholder="(90) 123-45-67"
                  value={formatPhoneDisplay(phoneDigits)}
                  onChange={handlePhoneChange}
                  required
                />
              </div>
            </div>

            {/* Parol */}
            <div>
              <label className="label" htmlFor="password">
                Parol
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input pr-14"
                  placeholder="Kamida 6 belgi"
                  value={form.password}
                  onChange={(e) => setField('password', e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                  aria-pressed={showPassword}
                  title={showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"}
                  className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-xl text-slate-500 transition hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>
            </div>

            {/* Faqat ro'yxatdan o'tishda: rol, viloyat, tuman */}
            {mode === 'register' && (
              <>
                <div>
                  <span className="label">Kim sifatida ro'yxatdan o'tasiz?</span>
                  <div className="grid grid-cols-3 gap-2">
                    {ROLES.map((role) => {
                      const Icon = ROLE_ICONS[role.value];
                      const active = form.role === role.value;
                      return (
                        <button
                          key={role.value}
                          type="button"
                          onClick={() => setField('role', role.value)}
                          className={`flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-3 text-center transition ${
                            active
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                              : 'border-emerald-100 bg-white text-slate-500 hover:border-emerald-300'
                          }`}
                        >
                          <Icon size={26} />
                          <span className="text-sm font-bold">{role.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-sm text-slate-500">
                    {ROLES.find((r) => r.value === form.role)?.desc}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="region">
                      Viloyat
                    </label>
                    <select
                      id="region"
                      className="input"
                      value={form.region}
                      onChange={(e) => setField('region', e.target.value)}
                    >
                      {REGIONS.map((region) => (
                        <option key={region} value={region}>
                          {region}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="district">
                      Tuman
                    </label>
                    <input
                      id="district"
                      type="text"
                      className="input"
                      placeholder="Masalan: Bo'ka"
                      value={form.district}
                      onChange={(e) => setField('district', e.target.value)}
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* Yuborish tugmasi */}
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting
                ? 'Kutilmoqda...'
                : mode === 'login'
                  ? 'Tizimga kirish'
                  : "Ro'yxatdan o'tish"}
            </button>
          </form>
          )}
        </div>

        <Link to="/market" className="btn-secondary mt-4 w-full">
          Tizimga kirmasdan bozorni ko'rish
          <ArrowRight size={20} />
        </Link>
      </div>
    </div>
  );
}
