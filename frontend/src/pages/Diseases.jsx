// ============================================================
// KASALLIKLAR ENSIKLOPEDIYASI — Qidiruv bilan
// ============================================================
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bug, Search } from 'lucide-react';
import api, { getApiError } from '../api/client';

export default function Diseases() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/diseases', { params: { q: query.trim() } });
        if (active) setItems(data.diseases || []);
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <Bug size={26} className="text-emerald-600" />
          Kasalliklar Ensiklopediyasi
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Daraxt va ekinlarning kasalliklari, belgilari va davolash usullari
        </p>
      </div>

      <div className="relative">
        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          className="input pl-12"
          placeholder="Kasallik yoki ekin nomini qidiring..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading && <div className="card text-center text-slate-500">Yuklanmoqda...</div>}
      {error && <div className="card text-center text-red-600">{error}</div>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((d) => (
          <div key={d.id} className="card space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-900">{d.name}</h2>
              <span className="badge bg-emerald-100 text-emerald-700">{d.crop}</span>
            </div>
            <p className="text-sm text-slate-600">
              <span className="font-bold text-slate-800">Belgilari: </span>
              {d.symptoms}
            </p>
            <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-slate-700">
              <span className="font-bold text-emerald-700">Davolash: </span>
              {d.treatment}
            </p>
          </div>
        ))}
      </div>

      {!loading && items.length === 0 && (
        <div className="card text-center text-slate-500">Hech narsa topilmadi</div>
      )}
    </div>
  );
}
