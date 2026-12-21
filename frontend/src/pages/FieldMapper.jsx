// ============================================================
// DALA MAYDONI O'LCHAGICH — Leaflet xarita orqali yer maydonini
// o'lchash va ko'chat sig'imini hisoblash
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Map as MapIcon,
  MapPin,
  Undo2,
  Trash2,
  Ruler,
  Sprout,
  Save,
  Loader,
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Layers,
  LocateFixed,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { REGIONS } from '../constants/options';
import { formatNumber, formatDate } from '../utils/format';

// Sferik ko'pburchak maydoni (kvadrat metr)
const calculateArea = (points) => {
  if (!Array.isArray(points) || points.length < 3) return 0;
  const R = 6378137;
  const toRad = (deg) => (deg * Math.PI) / 180;
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    sum +=
      toRad(p2.lng - p1.lng) *
      (2 + Math.sin(toRad(p1.lat)) + Math.sin(toRad(p2.lat)));
  }
  return Math.abs((sum * R * R) / 2);
};

const fmtArea = (value, digits = 2) =>
  Number(value || 0).toLocaleString('ru-RU', { maximumFractionDigits: digits });

const UZ_CENTER = [41.3, 69.24];

export default function FieldMapper() {
  const { user } = useAuth();
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const overlayRef = useRef(null);
  const pointsRef = useRef([]);

  const [points, setPoints] = useState([]);
  const [rowSpacing, setRowSpacing] = useState(5);
  const [plantSpacing, setPlantSpacing] = useState(5);
  const [satellite, setSatellite] = useState(true);
  const [locating, setLocating] = useState(false);

  const [fields, setFields] = useState([]);
  const [loadingFields, setLoadingFields] = useState(false);
  const [form, setForm] = useState({
    name: '',
    region: REGIONS.includes(user?.region) ? user.region : 'Toshkent',
    district: user?.district || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    pointsRef.current = points;
  }, [points]);

  // Xaritani yaratish (bir marta)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: UZ_CENTER,
      zoom: 6,
      zoomControl: true,
    });
    mapRef.current = map;

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    });
    const sat = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri',
      }
    );
    sat.addTo(map);

    L.control
      .layers(
        { 'Xarita (OSM)': osm, "Sun'iy yo'ldosh": sat },
        null,
        { position: 'topright', collapsed: true }
      )
      .addTo(map);

    map.on('layeradd', (e) => {
      if (e.layer === osm) setSatellite(false);
      if (e.layer === sat) setSatellite(true);
    });

    const overlay = L.layerGroup().addTo(map);
    overlayRef.current = overlay;

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      if (pointsRef.current.length === 0) {
        map.setView([lat, lng], Math.max(map.getZoom(), 16));
      }
      setPoints((prev) => [...prev, { lat, lng }]);
    });

    // Konteyner o'lchami o'zgarsa xarita to'g'ri chiziladi
    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      overlayRef.current = null;
      mapRef.current = null;
      map.remove();
    };
  }, []);

  // Nuqtalar o'zgarganda poligonni qayta chizish
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    overlay.clearLayers();

    if (points.length >= 3) {
      L.polygon(
        points.map((p) => [p.lat, p.lng]),
        {
          color: '#16a34a',
          weight: 3,
          fillColor: '#22c55e',
          fillOpacity: 0.25,
        }
      ).addTo(overlay);
    } else if (points.length === 2) {
      L.polyline(
        points.map((p) => [p.lat, p.lng]),
        { color: '#16a34a', weight: 3, dashArray: '6 6' }
      ).addTo(overlay);
    }

    points.forEach((p, index) => {
      L.circleMarker([p.lat, p.lng], {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: '#15803d',
        fillOpacity: 1,
      })
        .bindTooltip(`${index + 1}-nuqta`, { direction: 'top', offset: [0, -6] })
        .addTo(overlay);
    });
  }, [points]);

  const loadFields = useCallback(async () => {
    if (!user) {
      setFields([]);
      return;
    }
    setLoadingFields(true);
    try {
      const { data } = await api.get('/fields/my');
      setFields(data.fields || []);
    } catch {
      // Ro'yxat xatosi asosiy xaritani buzmaydi
    } finally {
      setLoadingFields(false);
    }
  }, [user]);

  useEffect(() => {
    loadFields();
  }, [loadFields]);

  const areaSqm = useMemo(() => calculateArea(points), [points]);
  const areaSotix = areaSqm / 100;
  const areaHectare = areaSqm / 10000;
  const row = Number(rowSpacing) || 0;
  const plant = Number(plantSpacing) || 0;
  const treeCount = row > 0 && plant > 0 ? Math.floor(areaSqm / (row * plant)) : 0;

  const undoPoint = () => setPoints((prev) => prev.slice(0, -1));
  const clearPoints = () => {
    setPoints([]);
    setNotice('');
    setError('');
  };

  const centerMap = () => {
    const map = mapRef.current;
    if (!map) return;
    if (points.length >= 3) {
      map.fitBounds(points.map((p) => [p.lat, p.lng]), { padding: [30, 30] });
    } else {
      map.setView(UZ_CENTER, 6);
    }
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      setError("Brauzeringiz joylashuvni aniqlashni qo'llab-quvvatlamaydi");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        mapRef.current?.setView([lat, lng], 16);
        setNotice("Joylashuvingiz topildi. Endi xaritada yer chegaralarini belgilashingiz mumkin.");
        setLocating(false);
      },
      () => {
        setError("Joylashuvni aniqlab bo'lmadi. Brauzerda ruxsat berilganini tekshiring.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const saveField = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!user) {
      setError('Maydonni saqlash uchun tizimga kiring');
      return;
    }
    if (points.length < 3) {
      setError("Maydonni hisoblash uchun kamida 3 ta nuqta belgilang");
      return;
    }
    if (!form.name.trim()) {
      setError('Maydonga nom bering');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.post('/fields', {
        name: form.name.trim(),
        region: form.region,
        district: form.district.trim(),
        points,
        rowSpacing: row,
        plantSpacing: plant,
      });
      setNotice(
        `"${data.field.name}" saqlandi: ${fmtArea(data.field.areaSotix)} sotix, ${formatNumber(
          data.field.treeCount
        )} ta ko'chat sig'adi.`
      );
      setForm((prev) => ({ ...prev, name: '' }));
      await loadFields();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const openField = (field) => {
    setPoints(field.points || []);
    setRowSpacing(field.rowSpacing || 5);
    setPlantSpacing(field.plantSpacing || 5);
    setForm((prev) => ({
      ...prev,
      name: field.name,
      region: REGIONS.includes(field.region) ? field.region : prev.region,
      district: field.district || '',
    }));
    setError('');
    setNotice(`"${field.name}" maydoni xaritada ochildi. Nuqtalarni o'zgartirib qayta saqlashingiz mumkin.`);
    const map = mapRef.current;
    if (map && field.points?.length) {
      map.fitBounds(field.points.map((p) => [p.lat, p.lng]), { padding: [30, 30] });
    }
  };

  const removeField = async (id) => {
    if (!window.confirm("Bu maydonni o'chirmoqchimisiz?")) return;
    setDeletingId(id);
    setError('');
    try {
      await api.delete(`/fields/${id}`);
      setFields((prev) => prev.filter((f) => f._id !== id));
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <MapIcon size={27} className="text-emerald-600" />
            Dala Maydoni O'lchagich
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Sun'iy yo'ldosh xaritasida yer chegaralarini belgilab, maydon va ko'chat sonini
            hisoblang
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={locateMe}
            disabled={locating}
            className="btn-secondary min-h-11 px-4 py-2 text-sm"
          >
            {locating ? <Loader size={17} className="animate-spin" /> : <LocateFixed size={17} />}
            Mening joyim
          </button>
          <button
            type="button"
            onClick={centerMap}
            className="btn-secondary min-h-11 px-4 py-2 text-sm"
          >
            <Crosshair size={17} /> Markazga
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

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Xarita */}
        <div className="card space-y-3 p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
              <MapPin size={17} className="text-emerald-600" />
              {points.length === 0
                ? "Xaritada yer chegaralarini belgilash uchun nuqtalarni bosing"
                : `${points.length} ta nuqta belgilandi`}
            </p>
            <span className="badge bg-emerald-100 text-emerald-700">
              <Layers size={13} className="mr-1" /> {satellite ? "Sun'iy yo'ldosh" : 'Xarita'}
            </span>
          </div>

          <div
            ref={mapContainerRef}
            className="relative z-0 h-[430px] w-full overflow-hidden rounded-2xl border border-emerald-100 dark:border-emerald-900"
          />

          <div className="flex flex-wrap gap-2 px-1">
            <button
              type="button"
              onClick={undoPoint}
              disabled={points.length === 0}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-sm font-bold text-slate-700 transition hover:bg-slate-200 disabled:opacity-40"
            >
              <Undo2 size={16} /> Oxirgi nuqtani olish
            </button>
            <button
              type="button"
              onClick={clearPoints}
              disabled={points.length === 0}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-red-50 px-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-40"
            >
              <Trash2 size={16} /> Tozalash
            </button>
          </div>
        </div>

        {/* Natijalar va saqlash */}
        <div className="space-y-4">
          <div className="card space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Ruler size={20} className="text-emerald-600" /> Maydon natijasi
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Sotix</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {fmtArea(areaSotix)}
                </p>
                <p className="text-[11px] font-medium text-slate-500">1 sotix = 100 m²</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  Gektar
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {fmtArea(areaHectare, 3)}
                </p>
                <p className="text-[11px] font-medium text-slate-500">1 ga = 10 000 m²</p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-900/60">
              <span className="text-sm font-semibold text-slate-600">Kvadrat metr</span>
              <span className="text-base font-extrabold text-slate-900">
                {fmtArea(areaSqm, 0)} m²
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label text-sm" htmlFor="row-spacing">
                  Qator orasi (m)
                </label>
                <input
                  id="row-spacing"
                  type="number"
                  min="0.5"
                  step="0.5"
                  className="input"
                  value={rowSpacing}
                  onChange={(e) => setRowSpacing(e.target.value)}
                />
              </div>
              <div>
                <label className="label text-sm" htmlFor="plant-spacing">
                  Ko'chat orasi (m)
                </label>
                <input
                  id="plant-spacing"
                  type="number"
                  min="0.5"
                  step="0.5"
                  className="input"
                  value={plantSpacing}
                  onChange={(e) => setPlantSpacing(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50 px-4 py-3.5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
                <Sprout size={24} />
              </span>
              <div>
                <p className="text-xs font-bold text-emerald-700">Sig'adigan ko'chat soni</p>
                <p className="text-2xl font-extrabold text-emerald-800 dark:text-emerald-300">
                  {formatNumber(treeCount)} dona
                </p>
              </div>
            </div>
            <p className="text-[11px] font-medium leading-snug text-slate-500">
              Hisob-kitob sferik o'lchov asosida taxminiy. Rasmiy kadastr uchun
              geodezik o'lchov talab etiladi.
            </p>
          </div>

          {user ? (
            <form onSubmit={saveField} className="card space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                <Save size={19} className="text-emerald-600" /> Maydonni saqlash
              </h2>
              <div>
                <label className="label text-sm" htmlFor="field-name">
                  Maydon nomi
                </label>
                <input
                  id="field-name"
                  type="text"
                  className="input"
                  placeholder="Masalan: Yuqori bog'"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  maxLength={100}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label text-sm" htmlFor="field-region">
                    Viloyat
                  </label>
                  <select
                    id="field-region"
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
                  <label className="label text-sm" htmlFor="field-district">
                    Tuman
                  </label>
                  <input
                    id="field-district"
                    type="text"
                    className="input"
                    placeholder="Tuman"
                    value={form.district}
                    onChange={(e) => setForm({ ...form, district: e.target.value })}
                    maxLength={60}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving || points.length < 3}
                className="btn-primary w-full"
              >
                {saving ? <Loader size={19} className="animate-spin" /> : <Save size={19} />}
                {saving ? 'Saqlanmoqda...' : 'Maydonni saqlash'}
              </button>
              {points.length < 3 && (
                <p className="text-center text-xs font-medium text-slate-500">
                  Saqlash uchun xaritada kamida 3 ta nuqta belgilang.
                </p>
              )}
            </form>
          ) : (
            <div className="card space-y-3 text-center">
              <p className="text-sm font-semibold text-slate-700">
                Maydonni hisoblashingiz mumkin. Saqlash uchun tizimga kiring.
              </p>
              <Link to="/auth" className="btn-primary w-full">
                Tizimga kirish
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Saqlangan maydonlar */}
      {user && (
        <div className="card">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <MapPin size={20} className="text-emerald-600" /> Saqlangan maydonlarim
          </h2>
          {loadingFields ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <Loader size={17} className="animate-spin" /> Yuklanmoqda...
            </p>
          ) : fields.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-slate-600">
              Hozircha saqlangan maydonlar yo'q. Xaritada nuqtalarni belgilab, birinchi
              maydonni saqlang!
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <div
                  key={field._id}
                  className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 transition hover:border-emerald-300"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-base font-extrabold text-slate-900">
                        {field.name}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {[field.region, field.district].filter(Boolean).join(', ') || 'Hudud ko\'rsatilmagan'}{' '}
                        · {formatDate(field.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeField(field._id)}
                      disabled={deletingId === field._id}
                      aria-label="O'chirish"
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="badge bg-white text-emerald-700">
                      {fmtArea(field.areaSotix)} sotix
                    </span>
                    <span className="badge bg-white text-emerald-700">
                      {fmtArea(field.areaHectare, 3)} ga
                    </span>
                    <span className="badge bg-emerald-600 text-white">
                      {formatNumber(field.treeCount)} ko'chat
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openField(field)}
                    className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-sm font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-100"
                  >
                    <MapIcon size={16} /> Xaritada ochish
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
