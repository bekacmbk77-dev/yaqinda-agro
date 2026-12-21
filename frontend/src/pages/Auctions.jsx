// ============================================================
// ONLAYN AUKSION — Vaqt taymeri va jonli narx takliflari
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Gavel,
  Timer,
  MapPin,
  Plus,
  Loader,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Trophy,
  TrendingUp,
  Clock,
  Package,
  X,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { REGIONS, UNITS } from '../constants/options';
import { formatSum, formatNumber, formatDate } from '../utils/format';

const emptyForm = (user) => ({
  title: '',
  description: '',
  region: REGIONS.includes(user?.region) ? user.region : 'Toshkent',
  district: user?.district || '',
  unit: 'dona',
  quantity: '',
  startingPrice: '',
  minIncrement: '1000',
  durationHours: '24',
});

export default function Auctions() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [lots, setLots] = useState([]);
  const [tab, setTab] = useState('active');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(Date.now());

  const [bidInputs, setBidInputs] = useState({});
  const [busyId, setBusyId] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(() => emptyForm(user));
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const loadLots = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await api.get('/auctions');
      setLots(data.auctions || []);
      setNow(Date.now());
    } catch (err) {
      if (!silent) setError(getApiError(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadLots();
    const poll = setInterval(() => loadLots(true), 4000);
    return () => clearInterval(poll);
  }, [loadLots]);

  // Countdown taymeri har soniyada yangilanadi
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  const countdown = (endsAt) => {
    const diff = new Date(endsAt).getTime() - now;
    if (Number.isNaN(diff)) return { text: '—', ended: true, urgent: false, hoursLeft: 0 };
    if (diff <= 0) return { text: 'Tugadi', ended: true, urgent: true, hoursLeft: 0 };
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (v) => String(v).padStart(2, '0');
    return {
      text:
        days > 0
          ? `${days} kun ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
          : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
      ended: false,
      urgent: diff < 3600 * 1000,
      hoursLeft: diff / 3600000,
    };
  };

  const placeBid = async (lot) => {
    setError('');
    setNotice('');
    if (!user) {
      navigate('/auth');
      return;
    }
    const raw = bidInputs[lot._id];
    const amount = Number(raw || lot.currentPrice + lot.minIncrement);
    if (!Number.isFinite(amount) || amount < lot.currentPrice + lot.minIncrement) {
      setError(
        `Taklif kamida ${formatSum(lot.currentPrice + lot.minIncrement)} bo'lishi kerak`
      );
      return;
    }
    setBusyId(lot._id);
    try {
      const { data } = await api.post(`/auctions/${lot._id}/bids`, { amount });
      setLots((prev) => prev.map((l) => (l._id === lot._id ? data.auction : l)));
      setBidInputs((prev) => ({ ...prev, [lot._id]: '' }));
      setNotice(data.message);
      setNow(Date.now());
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId('');
    }
  };

  const createLot = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!form.title.trim()) {
      setFormError('Lot nomini kiriting');
      return;
    }
    if (!Number(form.startingPrice) || Number(form.startingPrice) < 0) {
      setFormError("Boshlang'ich narxni to'g'ri kiriting");
      return;
    }
    if (!Number(form.minIncrement) || Number(form.minIncrement) < 1) {
      setFormError("Minimal qadamni to'g'ri kiriting");
      return;
    }
    setCreating(true);
    try {
      const endsAt = new Date(
        Date.now() + Number(form.durationHours || 24) * 60 * 60 * 1000
      ).toISOString();
      await api.post('/auctions', {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        quantity: Number(form.quantity) || 0,
        startingPrice: Number(form.startingPrice),
        minIncrement: Number(form.minIncrement),
        endsAt,
      });
      setCreateOpen(false);
      setForm(emptyForm(user));
      setTab('active');
      setNotice("Lot auksionga qo'yildi. Endi xaridorlar taklif bera boshlaydi!");
      await loadLots();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setCreating(false);
    }
  };

  const activeCount = lots.filter((l) => l.status === 'active').length;
  const endedCount = lots.filter((l) => l.status !== 'active').length;
  const shownLots = lots.filter((l) =>
    tab === 'active' ? l.status === 'active' : l.status !== 'active'
  );

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <Gavel size={27} className="text-emerald-600" />
            Onlayn Auksion
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Jonli savdo — taymer tugaguncha eng yuqori narxni taklif qiling
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadLots(true)}
            disabled={refreshing}
            className="btn-secondary min-h-11 px-4 py-2 text-sm"
          >
            <RefreshCw size={17} className={refreshing ? 'animate-spin' : ''} /> Yangilash
          </button>
          <button
            type="button"
            onClick={() => {
              if (!user) {
                navigate('/auth');
                return;
              }
              setForm(emptyForm(user));
              setFormError('');
              setCreateOpen(true);
            }}
            className="btn-primary min-h-11 px-4 py-2 text-sm"
          >
            <Plus size={18} /> Lot qo'yish
          </button>
        </div>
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

      {/* Tablar */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('active')}
          className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
            tab === 'active'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'
          }`}
        >
          Faol lotlar ({activeCount})
        </button>
        <button
          type="button"
          onClick={() => setTab('ended')}
          className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
            tab === 'ended'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'
          }`}
        >
          Yakunlangan ({endedCount})
        </button>
      </div>

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Auksion lotlari yuklanmoqda...
        </div>
      ) : shownLots.length === 0 ? (
        <div className="card text-center text-slate-500">
          {tab === 'active'
            ? "Hozircha faol lotlar yo'q. Birinchi lotni siz qo'ying!"
            : 'Hozircha yakunlangan lotlar yo\'q.'}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shownLots.map((lot, idx) => {
            const timer = countdown(lot.endsAt);
            const isActive = lot.status === 'active' && !timer.ended;
            const sellerId = lot.seller?._id || lot.seller;
            const isSeller = user && sellerId === user._id;
            const minNext = Number(lot.currentPrice) + Number(lot.minIncrement);
            const recentBids = [...(lot.bids || [])].reverse().slice(0, 4);
            const tones = [
              'from-emerald-600 via-emerald-500 to-teal-500',
              'from-emerald-600 via-emerald-500 to-lime-500',
              'from-teal-600 via-emerald-500 to-emerald-500',
              'from-lime-600 via-emerald-500 to-emerald-500',
            ];
            return (
              <div key={lot._id} className="card flex flex-col gap-3 overflow-hidden">
                {/* Yuqori qism */}
                <div
                  className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${
                    tones[idx % tones.length]
                  } p-4 text-white`}
                >
                  <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                  <div className="flex items-start justify-between gap-2">
                    <span className="badge bg-white/20 text-white backdrop-blur">
                      <Gavel size={13} className="mr-1" />
                      {isActive ? 'JONLI AUKSION' : 'YAKUNLANGAN'}
                    </span>
                    {isActive && (
                      <span
                        className={`badge ${
                          timer.urgent
                            ? 'animate-pulse bg-red-500 text-white'
                            : 'bg-white/20 text-white backdrop-blur'
                        }`}
                      >
                        <Timer size={13} className="mr-1" /> {timer.text}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-lg font-extrabold leading-snug break-words">
                    {lot.title}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-white/85">
                    <span className="flex items-center gap-1">
                      <MapPin size={13} />
                      {[lot.region, lot.district].filter(Boolean).join(', ') || 'Hudud'}
                    </span>
                    {lot.quantity > 0 && (
                      <span className="flex items-center gap-1">
                        <Package size={13} /> {formatNumber(lot.quantity)} {lot.unit}
                      </span>
                    )}
                  </p>
                </div>

                {lot.description && (
                  <p className="text-sm text-slate-600 break-words">{lot.description}</p>
                )}

                {/* Narx bloki */}
                <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/40">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                        {isActive ? 'Joriy eng yuqori narx' : 'Yakuniy narx'}
                      </p>
                      <p className="text-2xl font-extrabold text-emerald-800 dark:text-emerald-300">
                        {formatSum(lot.currentPrice)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-slate-500">
                        Boshlang'ich: {formatSum(lot.startingPrice)}
                      </p>
                      <p className="flex items-center justify-end gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <TrendingUp size={13} /> Qadam: +{formatSum(lot.minIncrement)}
                      </p>
                    </div>
                  </div>
                  {isActive && (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-100 pt-2.5 text-xs font-semibold text-slate-600 dark:border-emerald-900">
                      <span>Keyingi minimal taklif:</span>
                      <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                        {formatSum(minNext)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Taymer (tugagan bo'lsa) */}
                {!isActive && lot.status === 'active' && (
                  <p className="flex items-center gap-1.5 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-600 dark:bg-slate-900/60">
                    <Clock size={17} /> Vaqt tugadi. Natija yangilanmoqda...
                  </p>
                )}

                {!isActive && lot.winnerName && (
                  <p className="flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    <Trophy size={18} className="shrink-0 text-amber-500" />
                    G'olib: {lot.winnerName} — {formatSum(lot.currentPrice)}
                  </p>
                )}

                {/* Takliflar tarixi */}
                <div>
                  <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    Takliflar ({lot.bidCount ?? lot.bids?.length ?? 0})
                  </p>
                  {recentBids.length === 0 ? (
                    <p className="rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-500 dark:bg-slate-900/60">
                      Hali takliflar yo'q — birinchi bo'ling!
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {recentBids.map((bid, index) => (
                        <li
                          key={bid._id || `${bid.amount}-${index}`}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-900/60"
                        >
                          <span className="flex min-w-0 items-center gap-1.5 font-bold text-slate-700">
                            {index === 0 && lot.status === 'active' ? (
                              <Trophy size={14} className="shrink-0 text-amber-500" />
                            ) : (
                              <Gavel size={13} className="shrink-0 text-slate-400" />
                            )}
                            <span className="truncate">{bid.bidderName || 'Ishtirokchi'}</span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-extrabold text-emerald-700 dark:text-emerald-300">
                              {formatSum(bid.amount)}
                            </span>
                            <span className="block text-[10px] font-medium text-slate-400">
                              {formatDate(bid.createdAt)}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Taklif berish */}
                {isActive && (
                  user ? (
                    isSeller ? (
                      <p className="rounded-2xl bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                        Bu sizning lotingiz — takliflarni kuzatib turing.
                      </p>
                    ) : (
                      <div className="mt-auto flex gap-2">
                        <input
                          type="number"
                          min={minNext}
                          step={lot.minIncrement}
                          className="input flex-1"
                          placeholder={`${minNext}`}
                          aria-label="Taklif summasi"
                          value={bidInputs[lot._id] || ''}
                          onChange={(e) =>
                            setBidInputs((prev) => ({ ...prev, [lot._id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() => placeBid(lot)}
                          disabled={busyId === lot._id}
                          className="btn-primary shrink-0 px-4"
                        >
                          {busyId === lot._id ? (
                            <Loader size={19} className="animate-spin" />
                          ) : (
                            <Gavel size={19} />
                          )}
                          <span className="hidden sm:inline">Taklif berish</span>
                        </button>
                      </div>
                    )
                  ) : (
                    <Link to="/auth" className="btn-secondary w-full">
                      Taklif berish uchun tizimga kiring
                    </Link>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Yangi lot modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Auksionga lot qo'yish">
        <form onSubmit={createLot} className="space-y-4">
          {formError && (
            <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              <AlertTriangle size={17} className="mt-0.5 shrink-0" /> {formError}
            </p>
          )}

          <div>
            <label className="label" htmlFor="lot-title">
              Lot nomi *
            </label>
            <input
              id="lot-title"
              type="text"
              className="input"
              placeholder="Masalan: Olma ko'chati — 200 ta"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={160}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="lot-desc">
              Tavsif
            </label>
            <textarea
              id="lot-desc"
              rows={3}
              className="input"
              placeholder="Nav, yoshi, sifati haqida yozing..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={1500}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="lot-region">
                Viloyat
              </label>
              <select
                id="lot-region"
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
              <label className="label" htmlFor="lot-district">
                Tuman
              </label>
              <input
                id="lot-district"
                type="text"
                className="input"
                placeholder="Tuman"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                maxLength={60}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="lot-qty">
                Miqdor
              </label>
              <input
                id="lot-qty"
                type="number"
                min="0"
                step="1"
                className="input"
                placeholder="Masalan: 200"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="lot-unit">
                Birlik
              </label>
              <select
                id="lot-unit"
                className="input"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              >
                {[...UNITS, 'gektar'].map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="lot-start">
                Boshlang'ich narx (so'm) *
              </label>
              <input
                id="lot-start"
                type="number"
                min="0"
                step="1000"
                className="input"
                placeholder="25000"
                value={form.startingPrice}
                onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="lot-step">
                Minimal qadam (so'm) *
              </label>
              <input
                id="lot-step"
                type="number"
                min="1"
                step="500"
                className="input"
                value={form.minIncrement}
                onChange={(e) => setForm({ ...form, minIncrement: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="lot-duration">
              Auksion davomiyligi
            </label>
            <select
              id="lot-duration"
              className="input"
              value={form.durationHours}
              onChange={(e) => setForm({ ...form, durationHours: e.target.value })}
            >
              <option value="1">1 soat</option>
              <option value="3">3 soat</option>
              <option value="6">6 soat</option>
              <option value="12">12 soat</option>
              <option value="24">1 kun</option>
              <option value="48">2 kun</option>
              <option value="72">3 kun</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-secondary flex-1"
            >
              <X size={18} /> Bekor qilish
            </button>
            <button type="submit" disabled={creating} className="btn-primary flex-1">
              {creating ? <Loader size={19} className="animate-spin" /> : <Gavel size={19} />}
              {creating ? 'Qo\'yilmoqda...' : 'Lotni qo\'yish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
