// ============================================================
// MUZLATKICHLI OMBORLAR — Cold Storage katalogi va ijarasi
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Snowflake,
  MapPin,
  Phone,
  Thermometer,
  Building2,
  Package,
  CalendarDays,
  CheckCircle2,
  Loader,
  AlertTriangle,
  X,
  ArrowRight,
  History,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { REGIONS } from '../constants/options';
import { formatSum, formatNumber, formatDate, normalizePhone, todayInput } from '../utils/format';

const TYPE_TABS = [
  { value: '', label: 'Barchasi' },
  { value: 'meva', label: 'Meva uchun' },
  { value: 'kochat', label: "Ko'chat uchun" },
];

const TYPE_LABEL = { meva: 'Meva', kochat: "Ko'chat" };

const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + Number(days || 0));
  return d;
};

export default function ColdStorage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [storages, setStorages] = useState([]);
  const [region, setRegion] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [bookings, setBookings] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ tons: '1', days: '7', startDate: todayInput() });
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const loadStorages = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (region) params.region = region;
      if (type) params.type = type;
      const { data } = await api.get('/cold-storages', { params });
      setStorages(data.storages || []);
      setError('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [region, type]);

  const loadBookings = useCallback(async () => {
    if (!user) {
      setBookings([]);
      return;
    }
    setBookingLoading(true);
    try {
      const { data } = await api.get('/cold-storages/bookings/my');
      setBookings(data.bookings || []);
    } catch {
      // Bronlar tarixi xatosi katalogni buzmaydi
    } finally {
      setBookingLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadStorages();
  }, [loadStorages]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const openBooking = (storage) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (storage.availableTons < 1) return;
    setSelected(storage);
    setBookingError('');
    setForm({
      tons: String(Math.min(1, storage.availableTons)),
      days: '7',
      startDate: todayInput(),
    });
  };

  const bookingTons = Math.max(0, Number(form.tons) || 0);
  const bookingDays = Math.max(0, Number(form.days) || 0);
  const bookingTotal = selected ? Math.round(bookingTons * bookingDays * selected.pricePerTonDay) : 0;

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setBookingError('');
    if (bookingTons < 1) {
      setBookingError("Tonna miqdorini kiriting");
      return;
    }
    if (bookingTons > selected.availableTons) {
      setBookingError(`Bu omborda faqat ${selected.availableTons} tonna bo'sh joy mavjud`);
      return;
    }
    if (bookingDays < 1 || bookingDays > 365) {
      setBookingError("Kunlar soni 1–365 oralig'ida bo'lishi kerak");
      return;
    }
    if (Number.isNaN(new Date(form.startDate).getTime())) {
      setBookingError("Boshlanish sanasini tanlang");
      return;
    }
    setBookingBusy(true);
    try {
      const { data } = await api.post(`/cold-storages/${selected._id}/bookings`, {
        tons: bookingTons,
        days: bookingDays,
        startDate: form.startDate,
      });
      setStorages((prev) => prev.map((s) => (s._id === selected._id ? data.storage : s)));
      setSelected(null);
      setNotice(
        `"${data.storage.name}" omborida ${bookingTons} tonna ${bookingDays} kunga band qilindi. Jami: ${formatSum(
          data.booking.totalPrice
        )}`
      );
      await loadBookings();
    } catch (err) {
      setBookingError(getApiError(err));
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <Snowflake size={27} className="text-sky-600" />
          Muzlatkichli Omborlar
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Meva va ko'chatlarni saqlash uchun sovutkich omborlarni toping va ijaraga oling
        </p>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
      {notice && (
        <p className="flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> {notice}
        </p>
      )}

      {/* Filtrlar */}
      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[190px] flex-1">
          <MapPin
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <select
            aria-label="Viloyat bo'yicha filtrlash"
            className="input pl-9"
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
        <div className="flex flex-wrap gap-2">
          {TYPE_TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                type === t.value
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/20'
                  : 'border border-sky-100 bg-white text-slate-600 hover:bg-sky-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Omborlar yuklanmoqda...
        </div>
      ) : storages.length === 0 ? (
        <div className="card text-center text-slate-500">
          Bu filtr bo'yicha ombor topilmadi. Boshqa viloyat yoki turni tanlab ko'ring.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {storages.map((s) => {
            const percent =
              s.capacityTons > 0
                ? Math.min(100, Math.round((s.availableTons / s.capacityTons) * 100))
                : 0;
            const callNumber = normalizePhone(s.phone);
            return (
              <div key={s._id} className="card flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-md shadow-sky-500/20">
                      <Snowflake size={24} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-base font-extrabold leading-snug text-slate-900 break-words">
                        {s.name}
                      </h2>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                        <MapPin size={13} className="shrink-0" />
                        {[s.region, s.district].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </div>
                  <span className="badge shrink-0 bg-sky-100 text-sky-700">
                    <Thermometer size={13} className="mr-1" />
                    {s.temperatureMin}…{s.temperatureMax}°C
                  </span>
                </div>

                {s.address && (
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold">Manzil:</span> {s.address}
                  </p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {(s.types || []).map((t) => (
                    <span key={t} className="badge bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                      {TYPE_LABEL[t] || t}
                    </span>
                  ))}
                  {(s.features || []).map((f) => (
                    <span key={f} className="badge bg-slate-100 text-slate-600">
                      {f}
                    </span>
                  ))}
                </div>

                <div className="rounded-2xl bg-sky-50 p-3.5 dark:bg-sky-950/30">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-800 dark:text-sky-200">
                    <span>Bo'sh joy: {formatNumber(s.availableTons)} t</span>
                    <span>Sig'imi: {formatNumber(s.capacityTons)} t</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/80">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all duration-700"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                    {percent}% bo'sh
                  </p>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      1 tonna / kun
                    </p>
                    <p className="text-xl font-extrabold text-sky-700 dark:text-sky-300">
                      {formatSum(s.pricePerTonDay)}
                    </p>
                  </div>
                  {callNumber && (
                    <a
                      href={`tel:${callNumber}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      <Phone size={16} /> {callNumber}
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openBooking(s)}
                  disabled={s.availableTons < 1}
                  className="btn-primary mt-auto w-full"
                >
                  <Building2 size={19} />
                  {s.availableTons < 1 ? "Bo'sh joy yo'q" : 'Ijaraga olish'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Mening bronlarim */}
      {user && (
        <div className="card">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <History size={20} className="text-sky-600" /> Mening ijaralarim
          </h2>
          {bookingLoading ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <Loader size={17} className="animate-spin" /> Yuklanmoqda...
            </p>
          ) : bookings.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-sky-50 px-4 py-3 text-sm text-slate-600 dark:bg-sky-950/30">
              Hozircha ijaralar yo'q. Ombordan joy band qilganingizda shu yerda ko'rinadi.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {bookings.map((b) => (
                <div
                  key={b._id}
                  className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4 dark:border-sky-900 dark:bg-sky-950/20"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-extrabold text-slate-900 break-words">
                      {b.storage?.name || 'Ombor'}
                    </p>
                    <span
                      className={`badge shrink-0 ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {b.status === 'confirmed' ? 'Band qilindi' : 'Bekor qilindi'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {[b.storage?.region, b.storage?.district].filter(Boolean).join(', ')}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    {formatNumber(b.tons)} tonna · {b.days} kun ·{' '}
                    {formatDate(b.startDate)} dan
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-base font-extrabold text-sky-700 dark:text-sky-300">
                      {formatSum(b.totalPrice)}
                    </span>
                    {b.storage?.phone && (
                      <a
                        href={`tel:${normalizePhone(b.storage.phone)}`}
                        className="text-xs font-bold text-emerald-700 underline"
                      >
                        {b.storage.phone}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!user && (
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-700">
            Ombor joyini band qilish uchun tizimga kiring.
          </p>
          <Link to="/auth" className="btn-primary min-h-11 px-4 py-2 text-sm">
            Tizimga kirish <ArrowRight size={17} />
          </Link>
        </div>
      )}

      {/* Band qilish modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Ombor joyini ijaraga olish"
      >
        {selected && (
          <form onSubmit={submitBooking} className="space-y-4">
            <div className="rounded-2xl bg-sky-50 p-4 dark:bg-sky-950/30">
              <p className="text-base font-extrabold text-slate-900">{selected.name}</p>
              <p className="mt-1 text-sm font-semibold text-slate-600">
                {selected.region}, {selected.district} · Harorat {selected.temperatureMin}…
                {selected.temperatureMax}°C
              </p>
              <p className="mt-1 text-sm font-bold text-sky-700 dark:text-sky-300">
                {formatSum(selected.pricePerTonDay)} / tonna / kun · Bo'sh joy:{' '}
                {formatNumber(selected.availableTons)} t
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="cs-tons">
                  Tonna *
                </label>
                <input
                  id="cs-tons"
                  type="number"
                  min="1"
                  max={selected.availableTons}
                  step="0.5"
                  className="input"
                  value={form.tons}
                  onChange={(e) => setForm({ ...form, tons: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="cs-days">
                  Kunlar soni *
                </label>
                <input
                  id="cs-days"
                  type="number"
                  min="1"
                  max="365"
                  step="1"
                  className="input"
                  value={form.days}
                  onChange={(e) => setForm({ ...form, days: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="cs-date">
                Boshlanish sanasi
              </label>
              <input
                id="cs-date"
                type="date"
                className="input"
                value={form.startDate}
                min={todayInput()}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border-2 border-sky-200 bg-white px-4 py-3">
              <div>
                <p className="text-sm font-bold text-slate-600">Jami ijara narxi</p>
                <p className="text-[11px] font-medium text-slate-500">
                  {bookingTons || 0} t × {bookingDays || 0} kun × {formatSum(selected.pricePerTonDay)}
                </p>
              </div>
              <p className="text-xl font-extrabold text-sky-700 dark:text-sky-300">
                {formatSum(bookingTotal)}
              </p>
            </div>

            {bookingError && (
              <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                <AlertTriangle size={17} className="mt-0.5 shrink-0" /> {bookingError}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="btn-secondary flex-1"
              >
                <X size={18} /> Bekor qilish
              </button>
              <button type="submit" disabled={bookingBusy} className="btn-primary flex-1">
                {bookingBusy ? (
                  <Loader size={19} className="animate-spin" />
                ) : (
                  <CalendarDays size={19} />
                )}
                {bookingBusy ? 'Band qilinmoqda...' : 'Band qilish'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
