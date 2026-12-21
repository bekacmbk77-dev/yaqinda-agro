// ============================================================
// KO'CHAT PASPORTI — QR-kodli raqamli sertifikat generatori
// ============================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  QrCode,
  Leaf,
  Printer,
  Download,
  Loader,
  AlertTriangle,
  CheckCircle2,
  History,
  ArrowLeft,
  MapPin,
  CalendarDays,
  Sprout,
  ShieldCheck,
} from 'lucide-react';
import QRCode from 'qrcode';
import { toPng } from 'html-to-image';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { REGIONS } from '../constants/options';
import { formatDate, formatNumber, todayInput } from '../utils/format';

const emptyForm = (user) => ({
  variety: '',
  quantity: '',
  region: REGIONS.includes(user?.region) ? user.region : 'Toshkent',
  district: user?.district || '',
  plantedDate: todayInput(),
  notes: '',
});

export default function PassportGenerator() {
  const { user } = useAuth();
  const { passportId } = useParams();
  const isVerifyRoute = Boolean(passportId);

  const [form, setForm] = useState(() => emptyForm(user));
  const [passport, setPassport] = useState(null);
  const [qr, setQr] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const cardRef = useRef(null);

  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const { data } = await api.get('/passports/my');
      setHistory(data.passports || []);
    } catch {
      // Tarix xatosi asosiy sahifani buzmaydi
    } finally {
      setHistoryLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Public tekshirish havolasi: /passport/:passportId
  useEffect(() => {
    if (!isVerifyRoute) return;
    let active = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/passports/${passportId}`);
        if (active) setPassport(data.passport);
      } catch (err) {
        if (active) {
          setPassport(null);
          setError(getApiError(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [passportId, isVerifyRoute]);

  // QR-kodni har bir pasport uchun yaratish
  useEffect(() => {
    if (!passport?.passportId) {
      setQr('');
      return;
    }
    let active = true;
    const verifyUrl = `${window.location.origin}/passport/${passport.passportId}`;
    QRCode.toDataURL(verifyUrl, {
      width: 320,
      margin: 1,
      color: { dark: '#14532d', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQr(url);
      })
      .catch(() => {
        if (active) setQr('');
      });
    return () => {
      active = false;
    };
  }, [passport]);

  const createPassport = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!form.variety.trim()) {
      setError("Ko'chat navini kiriting");
      return;
    }
    const quantity = Number(form.quantity);
    if (!Number.isFinite(quantity) || quantity < 1) {
      setError("Ko'chat sonini to'g'ri kiriting");
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post('/passports', {
        ...form,
        variety: form.variety.trim(),
        quantity,
      });
      setPassport(data.passport);
      setNotice("Yangi ko'chat pasporti yaratildi. Pastdagi kartochkani yuklab oling yoki chop eting.");
      setForm((prev) => ({ ...prev, variety: '', quantity: '', notes: '' }));
      await loadHistory();
      setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const downloadPng = async () => {
    if (!cardRef.current || !passport) return;
    setDownloading(true);
    setError('');
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `kochat-pasporti-${passport.passportId}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setError("Rasmni yuklab olishda xatolik. Chop etish orqali PDF saqlashingiz mumkin.");
    } finally {
      setDownloading(false);
    }
  };

  const openFromHistory = (item) => {
    setPassport(item);
    setNotice('');
    setError('');
    setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
  };

  const ownerName = passport?.owner?.fullName || user?.fullName || 'Ko\'chat egasi';
  const issuedDate = passport?._id ? formatDate(passport.createdAt) : formatDate(new Date());

  return (
    <div className="page-enter space-y-5">
      {/* Sarlavha */}
      <div className="no-print flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <QrCode size={27} className="text-emerald-600" />
            Ko'chat Pasporti
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Noyob ID va skanerlanadigan QR-kodli raqamli sertifikat yarating
          </p>
        </div>
        {isVerifyRoute && (
          <Link to="/passport" className="btn-secondary min-h-11 px-4 py-2 text-sm">
            <ArrowLeft size={18} /> Yangi pasport
          </Link>
        )}
      </div>

      {error && (
        <p className="no-print flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
      {notice && (
        <p className="no-print flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> {notice}
        </p>
      )}

      {/* Tekshirish rejimida yuklanish */}
      {isVerifyRoute && loading && (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Pasport tekshirilmoqda...
        </div>
      )}

      {/* Pasport kartochkasi */}
      {passport && (
        <div className="space-y-3">
          {isVerifyRoute && (
            <p className="no-print flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
              <ShieldCheck size={19} /> Bu pasport Yaqinda tizimida ro'yxatdan o'tgan —
              haqiqiy.
            </p>
          )}

          <div
            ref={cardRef}
            className="relative overflow-hidden rounded-3xl border-4 border-emerald-600 p-5 shadow-xl sm:p-7"
            style={{
              background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 45%, #ecfdf5 100%)',
              color: '#052e16',
              printColorAdjust: 'exact',
              WebkitPrintColorAdjust: 'exact',
            }}
          >
            {/* Dekorativ doiralar */}
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full opacity-10"
              style={{ backgroundColor: '#16a34a' }}
            />
            <div
              className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full opacity-10"
              style={{ backgroundColor: '#15803d' }}
            />

            <div className="relative flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-md"
                  style={{ backgroundColor: '#16a34a' }}
                >
                  <Leaf size={26} />
                </span>
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-emerald-700">
                    Yaqinda Agro
                  </p>
                  <h2 className="text-xl font-extrabold leading-tight text-emerald-950 sm:text-2xl">
                    KO'CHAT PASPORTI
                  </h2>
                  <p className="text-xs font-semibold text-emerald-700">
                    Raqamli sifat sertifikati
                  </p>
                </div>
              </div>
              <span
                className="rounded-full px-3 py-1.5 text-xs font-extrabold text-white shadow-sm"
                style={{ backgroundColor: '#15803d' }}
              >
                {passport.passportId}
              </span>
            </div>

            <div className="relative mt-5 grid gap-5 md:grid-cols-[1fr_auto]">
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div
                    className="rounded-2xl p-3.5"
                    style={{ backgroundColor: 'rgba(220, 252, 231, 0.75)' }}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                      <Sprout size={14} /> Ko'chat navi
                    </p>
                    <p className="mt-1 break-words text-lg font-extrabold text-emerald-950">
                      {passport.variety}
                    </p>
                  </div>
                  <div
                    className="rounded-2xl p-3.5"
                    style={{ backgroundColor: 'rgba(220, 252, 231, 0.75)' }}
                  >
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                      Ko'chat soni
                    </p>
                    <p className="mt-1 text-lg font-extrabold text-emerald-950">
                      {formatNumber(passport.quantity)} dona
                    </p>
                  </div>
                  <div
                    className="rounded-2xl p-3.5"
                    style={{ backgroundColor: 'rgba(220, 252, 231, 0.75)' }}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                      <MapPin size={14} /> Hudud
                    </p>
                    <p className="mt-1 text-base font-extrabold text-emerald-950">
                      {passport.region}
                      {passport.district ? `, ${passport.district}` : ''}
                    </p>
                  </div>
                  <div
                    className="rounded-2xl p-3.5"
                    style={{ backgroundColor: 'rgba(220, 252, 231, 0.75)' }}
                  >
                    <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                      <CalendarDays size={14} /> Ekilgan sana
                    </p>
                    <p className="mt-1 text-base font-extrabold text-emerald-950">
                      {formatDate(passport.plantedDate)}
                    </p>
                  </div>
                </div>

                {passport.notes && (
                  <p className="rounded-2xl px-4 py-3 text-sm font-medium text-emerald-900" style={{ backgroundColor: 'rgba(240, 253, 244, 0.9)' }}>
                    {passport.notes}
                  </p>
                )}

                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <p className="text-emerald-800">
                    <span className="font-semibold">Egasi:</span>{' '}
                    <span className="font-extrabold text-emerald-950">{ownerName}</span>
                  </p>
                  <p className="text-emerald-800">
                    <span className="font-semibold">Berilgan sana:</span>{' '}
                    <span className="font-extrabold text-emerald-950">{issuedDate}</span>
                  </p>
                </div>
              </div>

              {/* QR blok */}
              <div className="flex flex-col items-center justify-center gap-2">
                <div
                  className="rounded-2xl border-2 p-2.5 shadow-sm"
                  style={{ borderColor: '#86efac', backgroundColor: '#ffffff' }}
                >
                  {qr ? (
                    <img src={qr} alt="Ko'chat pasporti QR-kodi" className="h-36 w-36 sm:h-40 sm:w-40" />
                  ) : (
                    <div className="grid h-36 w-36 place-items-center rounded-xl bg-emerald-50 sm:h-40 sm:w-40">
                      <QrCode size={46} className="text-emerald-600" />
                    </div>
                  )}
                </div>
                <p className="max-w-[170px] text-center text-[10px] font-semibold leading-tight text-emerald-700">
                  Pasportni tekshirish uchun QR-kodni skanerlang
                </p>
              </div>
            </div>

            <div
              className="relative mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px] font-semibold text-emerald-700"
              style={{ borderColor: '#bbf7d0' }}
            >
              <span>Pasport ID: {passport.passportId}</span>
              <span>Yaqinda Agro-SuperApp · Sifat kafolati</span>
            </div>
          </div>

          {/* Yuklab olish va chop etish */}
          <div className="no-print grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={downloadPng}
              disabled={downloading}
              className="btn-primary"
            >
              {downloading ? (
                <Loader size={19} className="animate-spin" />
              ) : (
                <Download size={19} />
              )}
              Rasm (PNG) yuklab olish
            </button>
            <button type="button" onClick={() => window.print()} className="btn-secondary">
              <Printer size={19} /> Chop etish / PDF
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  `${window.location.origin}/passport/${passport.passportId}`
                );
                setNotice('Tekshirish havolasi nusxalandi');
              }}
              className="btn-secondary"
            >
              <QrCode size={19} /> Havolani nusxalash
            </button>
          </div>
        </div>
      )}

      {/* Generator formasi (tekshirish rejimida yashiriladi) */}
      {!isVerifyRoute && (
        <div className="no-print grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="card">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Sprout size={20} className="text-emerald-600" /> Yangi pasport yaratish
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Ma'lumotlarni kiriting — tizim noyob pasport ID va QR-kod yaratadi.
            </p>

            {!user ? (
              <div className="mt-4 space-y-3 rounded-2xl bg-emerald-50 p-4 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  Pasport yaratish uchun tizimga kiring.
                </p>
                <Link to="/auth" className="btn-primary w-full">
                  Tizimga kirish
                </Link>
              </div>
            ) : (
              <form onSubmit={createPassport} className="mt-4 space-y-4">
                <div>
                  <label className="label" htmlFor="pp-variety">
                    Ko'chat navi *
                  </label>
                  <input
                    id="pp-variety"
                    type="text"
                    className="input"
                    placeholder="Masalan: Olma — Fuji navi"
                    value={form.variety}
                    onChange={(e) => setForm({ ...form, variety: e.target.value })}
                    maxLength={100}
                    required
                  />
                </div>

                <div>
                  <label className="label" htmlFor="pp-qty">
                    Ko'chat soni *
                  </label>
                  <input
                    id="pp-qty"
                    type="number"
                    min="1"
                    step="1"
                    className="input"
                    placeholder="Masalan: 500"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="pp-region">
                      Viloyat *
                    </label>
                    <select
                      id="pp-region"
                      className="input"
                      value={form.region}
                      onChange={(e) => setForm({ ...form, region: e.target.value })}
                    >
                      {REGIONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="pp-district">
                      Tuman
                    </label>
                    <input
                      id="pp-district"
                      type="text"
                      className="input"
                      placeholder="Masalan: Qibray"
                      value={form.district}
                      onChange={(e) => setForm({ ...form, district: e.target.value })}
                      maxLength={60}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="pp-date">
                      Ekilgan sana *
                    </label>
                    <input
                      id="pp-date"
                      type="date"
                      className="input"
                      value={form.plantedDate}
                      max={todayInput()}
                      onChange={(e) => setForm({ ...form, plantedDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="pp-notes">
                      Izoh (ixtiyoriy)
                    </label>
                    <input
                      id="pp-notes"
                      type="text"
                      className="input"
                      placeholder="Nav sifati, payvand turi..."
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      maxLength={500}
                    />
                  </div>
                </div>

                <button type="submit" disabled={saving} className="btn-primary w-full">
                  {saving ? (
                    <Loader size={19} className="animate-spin" />
                  ) : (
                    <QrCode size={19} />
                  )}
                  {saving ? 'Pasport yaratilmoqda...' : 'Pasport va QR-kod yaratish'}
                </button>
              </form>
            )}
          </div>

          <div className="card">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <History size={20} className="text-emerald-600" /> Mening pasportlarim
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Avval yaratgan pasportlaringizni qayta ochib, yuklab olishingiz mumkin.
            </p>

            {!user ? (
              <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-slate-600">
                Tizimga kirganingizdan keyin pasportlar tarixi ko'rinadi.
              </p>
            ) : historyLoading ? (
              <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <Loader size={17} className="animate-spin" /> Yuklanmoqda...
              </p>
            ) : history.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-slate-600">
                Hozircha pasportlar yo'q. Birinchi pasportni yarating!
              </p>
            ) : (
              <ul className="mt-4 max-h-[430px] space-y-2.5 overflow-y-auto pr-1">
                {history.map((item) => (
                  <li key={item._id}>
                    <button
                      type="button"
                      onClick={() => openFromHistory(item)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50 active:scale-[0.99]"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">
                        <QrCode size={20} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold text-slate-900">
                          {item.variety}
                        </span>
                        <span className="block truncate text-xs font-medium text-slate-500">
                          {formatNumber(item.quantity)} dona · {item.region} ·{' '}
                          {formatDate(item.plantedDate)}
                        </span>
                        <span className="block truncate text-[11px] font-bold text-emerald-700">
                          {item.passportId}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Ishonch bloklari */}
      {!isVerifyRoute && (
        <div className="no-print grid gap-3 sm:grid-cols-3">
          {[
            {
              icon: QrCode,
              title: 'Noyob ID + QR',
              text: "Har bir pasportga tekshiriladigan noyob kod beriladi.",
            },
            {
              icon: Download,
              title: 'PNG yoki PDF',
              text: "Kartochkani rasm qilib yuklab oling yoki chop etib PDF saqlang.",
            },
            {
              icon: ShieldCheck,
              title: 'Sifat kafolati',
              text: "Xaridor QR orqali pasport haqiqiyligini bir zumda tekshiradi.",
            },
          ].map((item) => (
            <div key={item.title} className="card flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                <item.icon size={22} />
              </span>
              <div>
                <p className="text-sm font-extrabold text-slate-900">{item.title}</p>
                <p className="mt-0.5 text-xs text-slate-600">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
