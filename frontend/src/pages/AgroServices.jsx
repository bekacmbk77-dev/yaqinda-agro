// ============================================================
// AGRO-XIZMATLAR — Texnika va ishchi kuchi ijarasi
// ============================================================
import { useEffect, useState } from 'react';
import { Tractor, Phone, MapPin, Users, Wrench } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { formatSum, normalizePhone } from '../utils/format';

const TABS = [
  { value: '', label: 'Barchasi' },
  { value: 'Texnika', label: 'Texnika' },
  { value: 'Ishchi kuchi', label: 'Ishchi kuchi' },
  { value: 'Xizmat', label: 'Xizmat' },
];

export default function AgroServices() {
  const [services, setServices] = useState([]);
  const [tab, setTab] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/services');
        setServices(data.services || []);
      } catch (err) {
        setError(getApiError(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = tab ? services.filter((s) => s.type === tab) : services;

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <Tractor size={26} className="text-emerald-600" />
          Agro-Xizmatlar
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Traktor, kombayn, ekish brigadasi va agronom xizmatlarini ijaraga oling
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
              tab === t.value
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="card text-center text-slate-500">Yuklanmoqda...</div>}
      {error && <div className="card text-center text-red-600">{error}</div>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((s) => {
          const callNumber = normalizePhone(s.phone);
          return (
            <div key={s.id} className="card space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-extrabold text-slate-900">{s.title}</h2>
                <span className="badge shrink-0 bg-emerald-100 text-emerald-700">{s.type}</span>
              </div>
              <p className="text-sm text-slate-600">{s.description}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin size={15} /> {s.region}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={15} /> {s.provider}
                </span>
              </div>
              <p className="text-xl font-extrabold text-emerald-700">
                {formatSum(s.price)}
                <span className="text-sm font-semibold text-slate-500"> / {s.unit}</span>
              </p>
              {callNumber && (
                <a href={`tel:${callNumber}`} className="btn-primary w-full">
                  <Phone size={19} /> Bog'lanish · {callNumber}
                </a>
              )}
            </div>
          );
        })}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="card flex items-center justify-center gap-2 text-center text-slate-500">
          <Wrench size={18} /> Bu turda xizmat topilmadi
        </div>
      )}
    </div>
  );
}
