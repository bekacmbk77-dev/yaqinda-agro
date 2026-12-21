// ============================================================
// WEATHER WIDGET — Jonli ob-havo va agro-ogohlantirish
// Viloyat tanlanadi, brauzer to'g'ridan-to'g'ri bepul Open-Meteo API'ga
// so'rov yuboradi (backend'ga bog'liq emas).
// ============================================================
import { useCallback, useEffect, useRef, useState } from 'react';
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
import { REGIONS } from '../constants/options';

const REGION_COORDS = {
  Andijon: { lat: 40.7829, lon: 72.3442 },
  Buxoro: { lat: 39.7681, lon: 64.4213 },
  "Farg'ona": { lat: 40.3864, lon: 71.7864 },
  Jizzax: { lat: 40.1158, lon: 67.8422 },
  Xorazm: { lat: 41.55, lon: 60.6333 },
  Namangan: { lat: 40.9983, lon: 71.6726 },
  Navoiy: { lat: 40.0844, lon: 65.3792 },
  Qashqadaryo: { lat: 38.8606, lon: 65.7891 },
  "Qoraqalpog'iston Respublikasi": { lat: 42.4531, lon: 59.6103 },
  Samarqand: { lat: 39.627, lon: 66.975 },
  Sirdaryo: { lat: 40.4897, lon: 68.7842 },
  Surxondaryo: { lat: 37.2242, lon: 67.2783 },
  Toshkent: { lat: 41.2995, lon: 69.2401 },
  'Toshkent shahri': { lat: 41.2995, lon: 69.2401 },
};

// WMO ob-havo kodini o'zbekcha tavsifga aylantirish
const describeWeather = (code) => {
  if (code === 0) return 'Ochiq';
  if ([1, 2].includes(code)) return 'Kam bulutli';
  if (code === 3) return 'Bulutli';
  if ([45, 48].includes(code)) return 'Tuman';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Mayda yomg\'ir';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Yomg\'ir';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Qor';
  if ([95, 96, 99].includes(code)) return 'Momaqaldiroq';
  return 'Aniqlanmagan';
};

// Ob-havoga qarab agro-maslahat
const buildAdvice = (temperature, precipitation, code) => {
  const isRain =
    precipitation > 0.1 ||
    [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
  const isSnow = [71, 73, 75, 77, 85, 86].includes(code);

  if (temperature <= 0 || isSnow) {
    return {
      type: 'danger',
      text: "Sovuq urish xavfi bor! Ko'chatlarni himoyalang, issiqxonani yoping.",
    };
  }
  if (isRain) {
    return {
      type: 'info',
      text: "Yomg'ir yog'moqda. Bugun sug'orish shart emas.",
    };
  }
  if (temperature >= 32) {
    return {
      type: 'warn',
      text: "Havo juda issiq. Ko'chatlarni ertalab yoki kechqurun sug'oring, soyada saqlang.",
    };
  }
  if (temperature >= 20) {
    return {
      type: 'good',
      text: "Sug'orish va ko'chat ekish uchun qulay vaqt.",
    };
  }
  if (temperature < 10) {
    return {
      type: 'warn',
      text: "Havo salqin. Issiqqa talabchan ko'chatlarni issiqxonada saqlang.",
    };
  }
  return {
    type: 'good',
    text: "Ob-havo mo'tadil. Bog' va dala ishlari uchun qulay kun.",
  };
};

// Brauzerdan to'g'ridan-to'g'ri Open-Meteo API'ga so'rov
const fetchWeather = async (region, signal) => {
  const coords = REGION_COORDS[region] || REGION_COORDS.Toshkent;
  const resolvedRegion = REGION_COORDS[region] ? region : 'Toshkent';

  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${coords.lat}&longitude=${coords.lon}` +
    '&current=temperature_2m,wind_speed_10m,precipitation,weather_code' +
    '&timezone=Asia%2FTashkent';

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error("Ob-havo ma'lumotini olish imkoni bo'lmadi");
  }

  const data = await response.json();
  const current = data?.current || {};
  const temperature = Number(current.temperature_2m ?? 0);
  const windSpeed = Number(current.wind_speed_10m ?? 0);
  const precipitation = Number(current.precipitation ?? 0);
  const weatherCode = Number(current.weather_code ?? 0);

  const advice = buildAdvice(temperature, precipitation, weatherCode);

  return {
    region: resolvedRegion,
    temperature,
    windSpeed,
    precipitation,
    weatherCode,
    condition: describeWeather(weatherCode),
    advice: advice.text,
    adviceType: advice.type,
  };
};

const ADVICE_STYLES = {
  danger: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200',
  warn: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200',
  info: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200',
  good: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200',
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
  const requestRef = useRef(null);

  const loadWeather = useCallback(async (selectedRegion) => {
    // Oldingi so'rovni bekor qilamiz
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    setLoading(true);
    setError('');
    try {
      const data = await fetchWeather(selectedRegion, controller.signal);
      if (!controller.signal.aborted) {
        setWeather(data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setWeather(null);
        setError(
          err?.name === 'AbortError'
            ? "Ob-havo xizmatiga ulanib bo'lmadi. Keyinroq urinib ko'ring"
            : err?.message || "Ob-havo ma'lumotini olish imkoni bo'lmadi",
        );
      }
    } finally {
      clearTimeout(timeoutId);
      if (requestRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadWeather(region);
    return () => requestRef.current?.abort();
  }, [region, loadWeather]);

  const AdviceIcon = weather ? ADVICE_ICONS[weather.adviceType] || Info : Info;
  const adviceStyle = weather
    ? ADVICE_STYLES[weather.adviceType] || ADVICE_STYLES.info
    : ADVICE_STYLES.info;

  return (
    <section className="overflow-hidden rounded-3xl border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-emerald-50 shadow-sm dark:border-sky-900 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-100 px-4 py-3 dark:border-sky-900">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-sky-500 text-white shadow-md shadow-sky-500/20">
            <CloudSun size={22} />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Jonli ob-havo</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Agro-ogohlantirish bilan</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <MapPin
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            />
            <select
              aria-label="Viloyat tanlash"
              className="min-h-10 rounded-2xl border-2 border-sky-100 bg-white pl-8 pr-3 text-sm font-bold text-slate-700 outline-none focus:border-sky-400 dark:border-sky-900 dark:bg-slate-900 dark:text-slate-100"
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
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-sky-600 shadow-sm transition hover:bg-sky-50 disabled:opacity-50 dark:bg-slate-900 dark:text-sky-300 dark:hover:bg-slate-800"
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
              <div className="rounded-2xl bg-white/80 p-3 text-center shadow-sm dark:bg-slate-900/70">
                <Thermometer size={18} className="mx-auto mb-1 text-red-500" />
                <p className="text-2xl font-extrabold text-slate-900">
                  {Math.round(weather.temperature)}°C
                </p>
                <p className="text-xs font-semibold text-slate-500">{weather.condition}</p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3 text-center shadow-sm dark:bg-slate-900/70">
                <Wind size={18} className="mx-auto mb-1 text-sky-500" />
                <p className="text-2xl font-extrabold text-slate-900">
                  {Math.round(weather.windSpeed)}
                </p>
                <p className="text-xs font-semibold text-slate-500">km/soat shamol</p>
              </div>
              <div className="rounded-2xl bg-white/80 p-3 text-center shadow-sm dark:bg-slate-900/70">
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
