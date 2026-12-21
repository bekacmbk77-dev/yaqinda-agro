// ============================================================
// AGRO-YANGILIKLAR VA SUBSIDIYALAR BLOGI
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Newspaper, Tag, Eye, CalendarDays, Loader, AlertTriangle, X } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { formatDate } from '../utils/format';
import Modal from '../components/Modal';

const CATEGORIES = ['Barchasi', 'Yangilik', 'Subsidiya', 'Yashil Makon', 'Eksport'];

const CATEGORY_STYLES = {
  Yangilik: 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
  Subsidiya: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  'Yashil Makon': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  Eksport: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
};

export default function News() {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('Barchasi');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = category !== 'Barchasi' ? { category } : {};
      const { data } = await api.get('/news', { params });
      setItems(data.news || []);
      setError('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  const open = async (item) => {
    try {
      const { data } = await api.get(`/news/${item._id}`);
      setSelected(data.news || item);
    } catch {
      setSelected(item);
    }
  };

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-slate-100">
          <Newspaper size={27} className="text-emerald-600" />
          Agro-Yangiliklar va Subsidiyalar
        </h1>
        <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
          Fermerlar uchun eng so'nggi yangiliklar, subsidiyalar va eksport xabarlari
        </p>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
              category === c
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50 dark:border-emerald-900 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Yangiliklar yuklanmoqda...
        </div>
      ) : items.length === 0 ? (
        <div className="card text-center text-slate-500">Bu bo'limda yangiliklar yo'q</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <button
              key={item._id}
              type="button"
              onClick={() => open(item)}
              className="card flex flex-col gap-3 text-left transition hover:shadow-md"
            >
              {item.image && (
                <div className="h-40 w-full overflow-hidden rounded-2xl bg-emerald-50">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className={`badge ${CATEGORY_STYLES[item.category] || 'bg-slate-100 text-slate-600'}`}>
                  <Tag size={12} className="mr-1" />
                  {item.category}
                </span>
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Eye size={13} /> {item.views || 0}
                </span>
              </div>
              <h2 className="text-base font-extrabold leading-snug text-slate-900 dark:text-slate-100">
                {item.title}
              </h2>
              {item.summary && (
                <p className="text-sm text-slate-600 dark:text-slate-400">{item.summary}</p>
              )}
              <div className="mt-auto flex items-center gap-1.5 text-xs text-slate-500">
                <CalendarDays size={13} />
                {formatDate(item.createdAt)}
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.title || 'Yangilik'}>
        {selected && (
          <div className="space-y-4">
            {selected.image && (
              <div className="h-48 w-full overflow-hidden rounded-2xl bg-emerald-50">
                <img src={selected.image} alt={selected.title} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <span className={`badge ${CATEGORY_STYLES[selected.category] || 'bg-slate-100 text-slate-600'}`}>
                {selected.category}
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Eye size={13} /> {selected.views || 0} ko'rish
              </span>
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <CalendarDays size={13} /> {formatDate(selected.createdAt)}
              </span>
            </div>
            {selected.summary && (
              <p className="text-base font-semibold text-slate-700 dark:text-slate-300">{selected.summary}</p>
            )}
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {selected.content}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}