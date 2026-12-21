// ============================================================
// PAYVANDCHI, BUTOVCHI VA AGRONOM USTALARI KATALOGI
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Wrench, MapPin, Phone, Star, Award, Loader, AlertTriangle, Filter } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { REGIONS } from '../constants/options';
import { formatNumber } from '../utils/format';

const SPECIALTIES = ['Barchasi', "Payvandchi usta", "Daraxt butovchi", "Agronom", "Tomchilatib sug'orish ustasi"];

const SPECIALTY_STYLES = {
  "Payvandchi usta": 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  "Daraxt butovchi": 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  Agronom: 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
  "Tomchilatib sug'orish ustasi": 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300',
};

export default function Specialists() {
  const [items, setItems] = useState([]);
  const [region, setRegion] = useState('');
  const [specialty, setSpecialty] = useState('Barchasi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (region) params.region = region;
      if (specialty !== 'Barchasi') params.specialty = specialty;
      const { data } = await api.get('/specialists', { params });
      setItems(data.specialists || []);
      setError('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [region, specialty]);

  useEffect(() => {
    load();
  }, [load]);

  const renderStars = (rating) => {
    const r = Math.round(Number(rating) || 0);
    return '⭐'.repeat(Math.min(5, r));
  };

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-slate-100">
          <Wrench size={27} className="text-amber-600" />
          Ustalar Katalogi
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
          Payvandchi, butovchi, agronom va tomchilatib sug'orish ustalari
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
        <div className="flex flex-wrap gap-2">
          {SPECIALTIES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpecialty(s)}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                specialty === s
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'border border-amber-100 bg-white text-slate-600 hover:bg-amber-50 dark:border-amber-900 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Ustalar yuklanmoqda...
        </div>
      ) : items.length === 0 ? (
        <div className="card text-center text-slate-500">Bu filtr bo'yicha ustalar topilmadi</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((s) => {
            const callNumber = s.phone ? `+${String(s.phone).replace(/\D/g, '')}` : '';
            return (
              <div key={s._id} className="card flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20">
                    <Wrench size={24} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-extrabold leading-snug text-slate-900 dark:text-slate-100">
                      {s.fullName}
                    </h2>
                    <span className={`badge mt-1 ${SPECIALTY_STYLES[s.specialty] || 'bg-slate-100 text-slate-600'}`}>
                      {s.specialty}
                    </span>
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-500">
                      <MapPin size={13} className="shrink-0" />
                      {[s.region, s.district].filter(Boolean).join(', ')}
                    </p>
                  </div>
                  {s.isVerified && (
                    <span className="badge shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <Award size={12} className="mr-1" /> Tasdiqlangan
                    </span>
                  )}
                </div>

                {s.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">{s.description}</p>
                )}

                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-slate-500">Tajriba</p>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100">{s.experienceYears} yil</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-slate-500">Narx</p>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100 text-xs">{s.price || '—'}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-slate-500">Reyting</p>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100">
                      {renderStars(s.rating)} {Number(s.rating).toFixed(1)}
                    </p>
                    <p className="text-[10px] text-slate-500">{formatNumber(s.reviewsCount)} baho</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {callNumber && (
                    <a
                      href={`tel:${callNumber}`}
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                    >
                      <Phone size={16} /> Qo'ng'iroq qilish
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (callNumber) window.location.href = `tel:${callNumber}`;
                    }}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-50 px-3 text-sm font-bold text-amber-800 transition hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                  >
                    <Star size={16} /> Buyurtma qoldirish
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}