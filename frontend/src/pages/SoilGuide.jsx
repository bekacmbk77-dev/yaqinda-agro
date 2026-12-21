// ============================================================
// TUPROQ VA HUDUDIY MOSLIK TAHLILCHISI
// Viloyat/tuman tuproq'i va 95%+ ko'karadigan daraxt tavsiyalari
// ============================================================
import { useEffect, useState } from 'react';
import {
  Sprout,
  MapPin,
  Loader,
  AlertTriangle,
  TreePine,
  CheckCircle2,
  Info,
  Layers,
  Leaf,
  TrendingUp,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { REGIONS } from '../constants/options';

const TONES = {
  emerald: {
    hero: 'from-emerald-600 via-emerald-500 to-teal-500',
    soft: 'bg-emerald-50 dark:bg-emerald-950/30',
    border: 'border-emerald-200 dark:border-emerald-900',
    text: 'text-emerald-700 dark:text-emerald-300',
    bar: 'from-emerald-500 to-emerald-400',
    badge: 'bg-emerald-100 text-emerald-700',
  },
  amber: {
    hero: 'from-amber-500 via-orange-500 to-yellow-500',
    soft: 'bg-amber-50 dark:bg-amber-950/30',
    border: 'border-amber-200 dark:border-amber-900',
    text: 'text-amber-800 dark:text-amber-200',
    bar: 'from-amber-500 to-orange-400',
    badge: 'bg-amber-100 text-amber-800',
  },
  orange: {
    hero: 'from-orange-500 via-amber-500 to-yellow-500',
    soft: 'bg-orange-50 dark:bg-orange-950/30',
    border: 'border-orange-200 dark:border-orange-900',
    text: 'text-orange-700 dark:text-orange-300',
    bar: 'from-orange-500 to-amber-400',
    badge: 'bg-orange-100 text-orange-700',
  },
  rose: {
    hero: 'from-rose-600 via-pink-500 to-red-500',
    soft: 'bg-rose-50 dark:bg-rose-950/30',
    border: 'border-rose-200 dark:border-rose-900',
    text: 'text-rose-700 dark:text-rose-300',
    bar: 'from-rose-500 to-pink-400',
    badge: 'bg-rose-100 text-rose-700',
  },
};

export default function SoilGuide() {
  const { user } = useAuth();
  const initialRegion = REGIONS.includes(user?.region) ? user.region : 'Toshkent';

  const [region, setRegion] = useState(initialRegion);
  const [district, setDistrict] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    (async () => {
      try {
        const params = { region };
        if (district) params.district = district;
        const res = await api.get('/soil-guide', { params });
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [region, district]);

  const tone = TONES[data?.soil?.color] || TONES.emerald;
  const districts = data?.districts || [];

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <Sprout size={27} className="text-emerald-600" />
          Tuproq va Hududiy Moslik Tahlilchisi
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Hududingiz tuproq'ini bilib oling va shu tuproqda 95%+ ko'karadigan daraxt turlarini
          tanlang
        </p>
      </div>

      {/* Hudud tanlash */}
      <div className="card grid gap-4 p-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="soil-region">
            Viloyat
          </label>
          <div className="relative">
            <MapPin
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              id="soil-region"
              className="input pl-9"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setDistrict('');
              }}
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="soil-district">
            Tuman
          </label>
          <select
            id="soil-district"
            className="input"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            disabled={districts.length === 0}
          >
            <option value="">Barcha tumanlar</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Tuproq ma'lumotlari yuklanmoqda...
        </div>
      ) : data ? (
        <div key={`${data.region}-${data.district}`} className="animate-fade-up space-y-5">
          {/* Tuproq hero kartochkasi */}
          <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm dark:border-emerald-900 dark:bg-slate-950/50">
            <div className={`relative overflow-hidden bg-gradient-to-br ${tone.hero} p-5 text-white sm:p-6`}>
              <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-white/10" />
              <div className="relative flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-white/85">
                    <Layers size={14} /> Hudud tuproq'i
                  </p>
                  <h2 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
                    {data.soil.label}
                  </h2>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-white/90">
                    <MapPin size={15} />
                    {data.region}
                    {data.district ? `, ${data.district} tumani` : ' (viloyat bo\'yicha o\'rtacha)'}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/15 px-3.5 py-2.5 backdrop-blur">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-white/80">
                    pH darajasi
                  </p>
                  <p className="text-lg font-extrabold">{data.soil.ph}</p>
                </div>
              </div>
              <p className="relative mt-4 max-w-2xl text-sm font-medium leading-relaxed text-white/95">
                {data.soil.summary}
              </p>
            </div>

            <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                  <Info size={18} className="text-emerald-600" /> Tuproq xususiyatlari
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {data.soil.features.map((f) => (
                    <span key={f} className={`badge ${tone.badge}`}>
                      {f}
                    </span>
                  ))}
                </div>
                <div className={`mt-4 rounded-2xl border p-4 ${tone.soft} ${tone.border}`}>
                  <p className={`text-xs font-extrabold uppercase tracking-wide ${tone.text}`}>
                    Bog'bon uchun maslahatlar
                  </p>
                  <ul className="mt-2 space-y-2">
                    {data.soil.tips.map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-2 text-sm font-medium text-slate-700"
                      >
                        <CheckCircle2 className={`mt-0.5 shrink-0 ${tone.text}`} size={17} />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={`rounded-2xl border p-4 ${tone.soft} ${tone.border}`}>
                <p className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <TrendingUp size={18} className={tone.text} /> Tuproq mosligi xulosasi
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {data.district
                    ? `${data.region}, ${data.district} tumani uchun asosiy tuproq turi — ${data.soil.label.toLowerCase()}.`
                    : `${data.region} viloyati bo'yicha asosiy tuproq turi — ${data.soil.label.toLowerCase()}.`}{' '}
                  Quyidagi daraxt turlari aynan shu sharoitda 95% va undan yuqori
                  ko'karish ko'rsatkichiga ega.
                </p>
                <div className="mt-3 space-y-2">
                  {data.soil.trees.slice(0, 3).map((tree) => (
                    <div key={tree.name} className="flex items-center justify-between gap-2 text-sm">
                      <span className="flex items-center gap-1.5 font-bold text-slate-700">
                        <Leaf size={15} className={tone.text} /> {tree.name}
                      </span>
                      <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                        {tree.survival}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Daraxt tavsiyalari */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
                  <TreePine size={23} className="text-emerald-600" /> Tavsiya etilgan daraxt turlari
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Aynan shu tuproqda 95%+ ko'karadigan, tasdiqlangan turlar
                </p>
              </div>
              <span className="badge bg-emerald-600 text-white">
                <CheckCircle2 size={14} className="mr-1" /> 95%+ moslik
              </span>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {data.soil.trees.map((tree, index) => (
                <div
                  key={tree.name}
                  className="card flex flex-col gap-3"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                        <TreePine size={22} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900">{tree.name}</h3>
                        <p className="text-xs font-medium italic text-slate-500">{tree.latin}</p>
                      </div>
                    </div>
                    <span className="badge shrink-0 bg-emerald-100 text-emerald-700">
                      {tree.survival}% ko'karadi
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span>Ko'karish ehtimoli</span>
                      <span className="text-emerald-700 dark:text-emerald-300">{tree.survival}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-emerald-50 dark:bg-emerald-950/50">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${tone.bar}`}
                        style={{ width: `${tree.survival}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-sm text-slate-600">{tree.note}</p>
                  <p className="mt-auto flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    <Sprout size={14} /> Ekish vaqti: {tree.months}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p className="flex items-start gap-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
            <Info size={18} className="mt-0.5 shrink-0" />
            Ko'rsatkichlar agronomik kuzatuvlar asosidagi o'rtacha tavsiyalar. Aniq ekishdan
            oldin tuproq tahlilini laboratoriyada tekshirtirish tavsiya etiladi.
          </p>
        </div>
      ) : null}
    </div>
  );
}
