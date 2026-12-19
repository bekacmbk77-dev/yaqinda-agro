// ============================================================
// WEATHER WIDGET — Jonli ob-havo va agro-ogohlantirish
// Viloyat tanlanadi, backend Open-Meteo dan ma'lumot oladi.
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import {
  CloudSun,
  Wind,
  Droplets,
  Thermometer,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Info,
  MapPin,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { REGIONS } from '../constants/options';

const ADVICE_STYLES = {
  danger: 'border-red-200 bg-red-50 text-red-800',
  warn: 'border-amber-200 bg-amber-50 text-amber-800',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
  good: 'border-green-200 bg-green-50 text-green-800',
};

const ADVICE_ICONS = {
  danger: AlertTriangle,
  warn: AlertTriangle,
  info: Info,
  good: CheckCircle2,
};

export default function WeatherWidget({ defaultRegion = 'Toshkent' }) {
  const initialRegion = REGIONS.includes(defaultRegion) ? defaultRegion : 'Toshkent';
  const [region, setRegion] = useState(initialRegion);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWeather = useCallback(async (selectedRegion) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/weather', { params: { region: selectedRegion } });
      setWeather(data.weather);
    } catch (err) {
      setWeather(null);
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather(region);
  }, [region, loadWeather]);

  const AdviceIcon = weather ? ADVICE_ICONS[weather.adviceType] || Info : Info;
  const adviceStyle = weather
    ? ADVICE_STYLES[weather.adviceType] || ADVICE_STYLES.info
    : ADVICE_STYLES.info;

  return (
    <section className="overflow-hidden rounded-3xl border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-green-50 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sky-500 text-white shadow-md shadow-sky-500/20">
            <CloudSun size={22} />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Jonli ob-havo</h2>
            <p className="text-xs text-slate-500">Agro-ogohlantirish bilan</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <MapPin
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <select
              aria-label="Viloyat tanlash"
              className="min-h-10 rounded-2xl border-2 border-sky-100 bg-white pl-8 pr-3 text-sm font-bold text-slate-700 outline-none focus:border-sky-400"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => loadWeather(region)}
            disabled={loading}
            aria-label="Ob-havoni yangilash"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-sky-600 shadow-sm transition hover:bg-sky-50 disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="p-4">
        {loading ? (
          <p className="text-center text-sm font-medium text-slate-500">Ob-havo yuklanmoqda...</p>
        ) : error ? (
          <p className="text-center text-sm font-medium text-red-600">{error}</p>
        ) : weather ? (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white/80 p-3 text-center shadow-sm">
                <Thermometer size={18} className="mx-auto mb-1 text-red-500" />
                <p className="text-2xl font-extrabold text-slate-900">
                  {Math.round(weather.temperature)}°C
                </p>
                <p className="text-xs font-semibold text-slate-500">{weather.condition}</p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3 text-center shadow-sm">
                <Wind size={18} className="mx-auto mb-1 text-sky-500" />
                <p className="text-2xl font-extrabold text-slate-900">
                  {Math.round(weather.windSpeed)}
                </p>
                <p className="text-xs font-semibold text-slate-500">km/soat shamol</p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3 text-center shadow-sm">
                <Droplets size={18} className="mx-auto mb-1 text-blue-500" />
                <p className="text-2xl font-extrabold text-slate-900">
                  {weather.precipitation}
                </p>
                <p className="text-xs font-semibold text-slate-500">mm yog'ingarchilik</p>
              </div>
            </div>

            <div
              className={`flex items-start gap-2 rounded-2xl border px-3.5 py-3 text-sm font-semibold ${adviceStyle}`}
            >
              <AdviceIcon size={19} className="mt-0.5 shrink-0" />
              <span>{weather.advice}</span>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
