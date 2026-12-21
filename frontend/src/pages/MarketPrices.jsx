// ============================================================
// BOZOR NARXLARI INDEKSI — Jonli birja jadvali
// ============================================================
import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, BarChart3 } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { formatNumber, formatSum } from '../utils/format';

export default function MarketPrices() {
  const [prices, setPrices] = useState([]);
  const [updatedAt, setUpdatedAt] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/prices');
      setPrices(data.prices || []);
      setUpdatedAt(data.updatedAt || '');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <BarChart3 size={26} className="text-emerald-600" />
            Bozor Narxlari Indeksi
          </h1>
          <p className="mt-1 text-base text-slate-600">
            O'zbekiston bozorlaridagi o'rtacha narxlar va o'zgarish foizi
          </p>
        </div>
        <button type="button" onClick={load} className="btn-secondary px-4">
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Yangilash
        </button>
      </div>

      {error && <div className="card text-center text-red-600">{error}</div>}

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm sm:text-base">
            <thead className="bg-emerald-50 text-xs uppercase tracking-wide text-slate-500 sm:text-sm">
              <tr>
                <th className="px-4 py-3">Mahsulot</th>
                <th className="px-4 py-3">Hudud</th>
                <th className="px-4 py-3 text-right">O'rtacha narx</th>
                <th className="px-4 py-3 text-right">O'zgarish</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((p) => {
                const up = p.change >= 0;
                return (
                  <tr key={p.id} className="border-t border-emerald-100/70">
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {p.name}
                      <span className="ml-1 text-xs font-semibold text-slate-400">/ {p.unit}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.region}</td>
                    <td className="px-4 py-3 text-right font-extrabold text-emerald-700">
                      {formatSum(p.avgPrice)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`badge ${
                          up ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                        }`}
                      >
                        {up ? <TrendingUp size={14} className="mr-1" /> : <TrendingDown size={14} className="mr-1" />}
                        {up ? '+' : ''}
                        {formatNumber(p.change)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
              {!loading && prices.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Ma'lumot yo'q
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {updatedAt && (
        <p className="text-center text-xs text-slate-400">
          Oxirgi yangilanish: {new Date(updatedAt).toLocaleString('uz-UZ')}
        </p>
      )}
    </div>
  );
}
