// ============================================================
// YASHIL MAKON — Ekish hisoblagichi va Top-10 bog'bonlar
// ============================================================
import { useEffect, useState } from 'react';
import { TreePine, Trophy, Leaf, Plus } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AnimatedNumber from '../components/AnimatedNumber';
import { formatNumber } from '../utils/format';

export default function GreenWall() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalTrees: 0, myTrees: 0, topGardeners: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [count, setCount] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/green/stats');
      setStats({
        totalTrees: data.totalTrees || 0,
        myTrees: data.myTrees || 0,
        topGardeners: data.topGardeners || [],
      });
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?._id]);

  const submit = async (e) => {
    e.preventDefault();
    const n = Number(count);
    if (!Number.isFinite(n) || n <= 0) {
      setError("Daraxtlar sonini kiriting");
      return;
    }
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const { data } = await api.post('/green/trees', { count: n });
      setNotice(data.message || 'Hisobga olindi');
      setCount('');
      await load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <TreePine size={26} className="text-emerald-600" />
          Yashil Makon
        </h1>
        <p className="mt-1 text-base text-slate-600">
          O'zbekiston bo'ylab ekilgan daraxtlar hisoblagichi va eng faol bog'bonlar
        </p>
      </div>

      <div className="animate-pop rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-700 p-6 text-center text-white shadow-lg shadow-emerald-600/25">
        <Leaf size={28} className="mx-auto mb-2" />
        <p className="text-sm font-semibold text-emerald-50">Jami ekilgan daraxtlar</p>
        <p className="mt-2 text-4xl font-extrabold sm:text-5xl">
          <AnimatedNumber value={stats.totalTrees} format={(v) => formatNumber(Math.round(v))} />
        </p>
        <p className="mt-1 text-sm text-emerald-50">ta daraxt 🌳</p>
      </div>

      {user && (
        <div className="card space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-base font-bold text-slate-900">Siz ekkan daraxtlaringiz</p>
            <span className="badge bg-emerald-100 text-emerald-700">{formatNumber(stats.myTrees)} ta</span>
          </div>
          <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="number"
              min="1"
              className="input flex-1"
              placeholder="Masalan: 25"
              value={count}
              onChange={(e) => setCount(e.target.value)}
            />
            <button type="submit" className="btn-primary sm:w-auto" disabled={saving}>
              <Plus size={20} /> {saving ? 'Saqlanmoqda...' : "Hisobga qo'shish"}
            </button>
          </form>
          {notice && <p className="text-sm font-semibold text-emerald-700">{notice}</p>}
          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
        </div>
      )}

      <div className="card space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <Trophy size={20} className="text-amber-500" /> Top-10 Eng Faol Bog'bonlar
        </h2>
        {loading ? (
          <p className="text-center text-sm text-slate-500">Yuklanmoqda...</p>
        ) : stats.topGardeners.length === 0 ? (
          <p className="text-center text-sm text-slate-500">Hozircha ma'lumot yo'q. Birinchi bo'ling!</p>
        ) : (
          <div className="space-y-2">
            {stats.topGardeners.map((g, idx) => (
              <div
                key={g._id}
                className="flex items-center gap-3 rounded-2xl bg-emerald-50 px-3 py-2.5"
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold ${
                    idx === 0
                      ? 'bg-amber-400 text-amber-950'
                      : idx === 1
                        ? 'bg-slate-300 text-slate-800'
                        : idx === 2
                          ? 'bg-orange-300 text-orange-950'
                          : 'bg-white text-slate-600'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">{g.fullName || 'Bog\'bon'}</p>
                  <p className="truncate text-xs text-slate-500">
                    {g.region}, {g.district}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-extrabold text-emerald-700">
                  {formatNumber(g.treesPlanted)} 🌳
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
