// ============================================================
// SERTIFIKATLANGAN PITOMNIKLAR REYTINGI
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Sprout, Star, MapPin, Phone, Award, Leaf, Loader, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import { REGIONS } from '../constants/options';
import { formatNumber } from '../utils/format';

export default function VerifiedNurseries() {
  const [items, setItems] = useState([]);
  const [region, setRegion] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/verified-nurseries');
      let list = data.nurseries || [];
      if (region) list = list.filter((n) => n.region === region);
      setItems(list);
      setError('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [region]);

  useEffect(() => {
    load();
  }, [load]);

  const renderStars = (rating) => '⭐'.repeat(Math.min(5, Math.round(Number(rating) || 0)));

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-slate-100">
          <ShieldCheck size={27} className="text-emerald-600" />
          Sertifikatlangan Pitomniklar Reytingi
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
          Platformadagi eng ishonchli pitomniklar — ko'karish foizi, nav kafolati va mijozlar bahosi
        </p>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      <div className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative min-w-[190px] flex-1">
          <MapPin size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select aria-label="Viloyat" className="input pl-9" value={region} onChange={(e) => setRegion(e.target.value)}>
            <option value="">Barcha viloyatlar</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Pitomniklar yuklanmoqda...
        </div>
      ) : items.length === 0 ? (
        <div className="card text-center text-slate-500">Bu filtr bo'yicha pitomniklar topilmadi</div>
      ) : (
        <div className="space-y-3">
          {items.map((n, idx) => {
            const callNumber = n.phone ? `+${String(n.phone).replace(/\D/g, '')}` : '';
            const rank = idx + 1;
            return (
              <div key={n._id} className="card flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-lg font-extrabold text-white shadow-md ${
                      rank === 1
                        ? 'bg-gradient-to-br from-amber-500 to-yellow-500 shadow-amber-500/30'
                        : rank === 2
                        ? 'bg-gradient-to-br from-slate-400 to-slate-500 shadow-slate-400/30'
                        : rank === 3
                        ? 'bg-gradient-to-br from-orange-400 to-amber-600 shadow-orange-400/30'
                        : 'bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-emerald-500/20'
                    }`}
                  >
                    {rank}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-extrabold leading-snug text-slate-900 dark:text-slate-100">
                      {n.name}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                      <MapPin size={13} className="shrink-0" />
                      {[n.region, n.district].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  {n.isVerified && (
                    <span className="badge shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <ShieldCheck size={12} className="mr-1" /> Sertifikatlangan
                    </span>
                  )}
                </div>

                {n.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">{n.description}</p>
                )}

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-950/30">
                    <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Ko'karish foizi</p>
                    <p className="text-lg font-extrabold text-emerald-800 dark:text-emerald-200">{n.survivalRate}%</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 px-3 py-2 dark:bg-amber-950/30">
                    <p className="text-[11px] font-bold text-amber-800 dark:text-amber-200">Nav kafolati</p>
                    <p className="text-lg font-extrabold text-amber-900 dark:text-amber-100">
                      {n.varietyGuarantee ? 'Ha' : 'Yo\'q'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-slate-500">Reyting</p>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100">
                      {renderStars(n.rating)} {Number(n.rating).toFixed(1)}
                    </p>
                    <p className="text-[10px] text-slate-500">{formatNumber(n.reviewsCount)} baho</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-slate-500">Ko'chatlar</p>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100">{formatNumber(n.seedlingsCount)} ta</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/market"
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    <Leaf size={16} /> Barcha ko'chatlarni ko'rish
                  </Link>
                  {callNumber && (
                    <a
                      href={`tel:${callNumber}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                      <Phone size={16} /> Bog'lanish
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}