// ============================================================
// XAVFSIZ SAVDO — Escrow kafolat tizimi
// To'lov muzlatildi -> Yo'lda -> Qabul qilindi
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  RefreshCw,
  Loader,
  AlertTriangle,
  CheckCircle2,
  Wallet,
  Truck,
  XCircle,
  Package,
  ArrowRight,
  Info,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatSum, formatNumber, formatDate } from '../utils/format';
import EscrowTracker from '../components/EscrowTracker';

const TABS = [
  { key: 'all', label: 'Barchasi' },
  { key: 'active', label: 'Faol' },
  { key: 'received', label: 'Yakunlangan' },
  { key: 'cancelled', label: 'Bekor qilingan' },
];

export default function Escrow() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [escrows, setEscrows] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadEscrows = useCallback(async (silent = false) => {
    if (!user) {
      setEscrows([]);
      setLoading(false);
      return;
    }
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await api.get('/escrow/my');
      setEscrows(data.escrows || []);
      setError('');
    } catch (err) {
      if (!silent) setError(getApiError(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadEscrows();
    if (!user) return undefined;
    const poll = setInterval(() => loadEscrows(true), 5000);
    return () => clearInterval(poll);
  }, [loadEscrows, user]);

  const handleUpdated = (updated, message) => {
    setEscrows((prev) => prev.map((e) => (e._id === updated._id ? updated : e)));
    if (message) setNotice(message);
  };

  const filtered = escrows.filter((e) => {
    if (tab === 'all') return true;
    if (tab === 'active') return e.status === 'payment_frozen' || e.status === 'in_transit';
    if (tab === 'received') return e.status === 'received';
    if (tab === 'cancelled') return e.status === 'cancelled';
    return true;
  });

  const counts = {
    all: escrows.length,
    active: escrows.filter((e) => e.status === 'payment_frozen' || e.status === 'in_transit').length,
    received: escrows.filter((e) => e.status === 'received').length,
    cancelled: escrows.filter((e) => e.status === 'cancelled').length,
  };

  const totalFrozen = escrows
    .filter((e) => e.status === 'payment_frozen')
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <ShieldCheck size={27} className="text-emerald-600" />
            Xavfsiz Savdo (Escrow)
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Yirik e'lonlarda to'lov muzlatiladi va mahsulot qabul qilingach sotuvchiga
            o'tkaziladi
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadEscrows(true)}
            disabled={refreshing || !user}
            className="btn-secondary min-h-11 px-4 py-2 text-sm"
          >
            <RefreshCw size={17} className={refreshing ? 'animate-spin' : ''} /> Yangilash
          </button>
          <Link to="/market" className="btn-primary min-h-11 px-4 py-2 text-sm">
            <Package size={18} /> Yangi bitim ochish
          </Link>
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

      {!user ? (
        <div className="card space-y-3 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
            <ShieldCheck size={28} />
          </span>
          <p className="text-base font-semibold text-slate-700">
            Xavfsiz bitimlarni kuzatish uchun tizimga kiring.
          </p>
          <Link to="/auth" className="btn-primary w-full">
            Tizimga kirish
          </Link>
        </div>
      ) : (
        <>
          {/* Xulosa kartalar */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="card flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sky-500 text-white shadow-md shadow-sky-500/20">
                <Wallet size={22} />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                  Muzlatilgan to'lov
                </p>
                <p className="text-lg font-extrabold text-slate-900">
                  {formatSum(totalFrozen)}
                </p>
              </div>
            </div>
            <div className="card flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/20">
                <Truck size={22} />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                  Yo'ldagi bitimlar
                </p>
                <p className="text-lg font-extrabold text-slate-900">
                  {counts.active}
                </p>
              </div>
            </div>
            <div className="card flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                <CheckCircle2 size={22} />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                  Yakunlangan
                </p>
                <p className="text-lg font-extrabold text-slate-900">
                  {counts.received}
                </p>
              </div>
            </div>
          </div>

          {/* Tablar */}
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                  tab === t.key
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'
                }`}
              >
                {t.label} ({counts[t.key]})
              </button>
            ))}
          </div>

          {loading ? (
            <div className="card flex items-center justify-center gap-2 text-slate-500">
              <Loader size={20} className="animate-spin" /> Bitimlar yuklanmoqda...
            </div>
          ) : filtered.length === 0 ? (
            <div className="card text-center text-slate-500">
              <ShieldCheck size={36} className="mx-auto mb-2 text-emerald-600" />
              Bu filtr bo'yicha bitimlar yo'q.
              <div className="mt-3">
                <Link to="/market" className="btn-primary inline-flex min-h-11 px-4 py-2 text-sm">
                  Bozorda e'lon tanlab, xavfsiz bitim oching
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((escrow) => {
                const buyerId = escrow.buyer?._id || escrow.buyer;
                const sellerId = escrow.seller?._id || escrow.seller;
                const isBuyer = user && buyerId === user._id;
                const isSeller = user && sellerId === user._id;
                return (
                  <div key={escrow._id} className="card space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                          {escrow.escrowId}
                        </p>
                        <h2 className="mt-0.5 text-base font-extrabold text-slate-900 break-words">
                          {escrow.title}
                        </h2>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {formatNumber(escrow.quantity)} {escrow.unit} · {formatDate(escrow.createdAt)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {escrow.listing && (
                          <Link
                            to="/market"
                            className="badge bg-slate-100 text-slate-600"
                          >
                            <Package size={13} className="mr-1" /> E'lon
                          </Link>
                        )}
                        <span
                          className={`badge ${
                            escrow.status === 'received'
                              ? 'bg-emerald-600 text-white'
                              : escrow.status === 'cancelled'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-sky-100 text-sky-700'
                          }`}
                        >
                          {escrow.status === 'payment_frozen' && "To'lov muzlatildi"}
                          {escrow.status === 'in_transit' && "Yo'lda"}
                          {escrow.status === 'received' && 'Qabul qilindi'}
                          {escrow.status === 'cancelled' && 'Bekor qilindi'}
                        </span>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl bg-emerald-50 p-3.5 dark:bg-emerald-950/30">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                          Xaridor
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {escrow.buyer?.fullName || 'Xaridor'}
                        </p>
                        <p className="text-xs font-medium text-slate-500">
                          {escrow.buyer?.region || ''}
                          {escrow.buyer?.district ? `, ${escrow.buyer.district}` : ''}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-amber-50 p-3.5 dark:bg-amber-950/30">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
                          Sotuvchi
                        </p>
                        <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                          {escrow.seller?.fullName || 'Sotuvchi'}
                        </p>
                        <p className="text-xs font-medium text-slate-500">
                          {escrow.seller?.region || ''}
                          {escrow.seller?.district ? `, ${escrow.seller.district}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-50 pt-3 dark:border-emerald-950">
                      <span className="text-sm font-semibold text-slate-600">
                        {escrow.quantity} {escrow.unit} × {formatSum(escrow.unitPrice)}
                      </span>
                      <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                        {formatSum(escrow.amount)}
                      </span>
                    </div>

                    <EscrowTracker
                      escrow={escrow}
                      user={user}
                      onUpdated={handleUpdated}
                      showHistory={true}
                    />

                    <p className="text-[11px] font-medium text-slate-500">
                      {isBuyer && !isSeller
                        ? 'Siz bu bitimda xaridor sifatida qatnashasiz.'
                        : isSeller
                          ? 'Siz bu bitimda sotuvchi sifatida qatnashasiz.'
                          : ''}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <div className="no-print flex items-start gap-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
        <Info size={18} className="mt-0.5 shrink-0" />
        Bitim holati avtomatik yangilanadi. Mahsulotni qabul qilganingizdan keyin to'lov
        sotuvchiga o'tkaziladi. Nizoli holatlar uchun administrator bilan bog'laning.
      </div>
    </div>
  );
}
