// ============================================================
// GLOBAL SEARCH — Ctrl+K orqali tezkor qidiruv oynasi
// E'lonlar, fermerlar va kasalliklarni bir zumda topadi.
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Store, User as UserIcon, Bug, Loader } from 'lucide-react';
import api from '../api/client';
import { formatSum } from '../utils/format';

export default function GlobalSearch() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ listings: [], sellers: [], diseases: [] });

  // Ctrl+K / Cmd+K ochish, Escape yopish
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Oynacha ochilganda fokus
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults({ listings: [], sellers: [], diseases: [] });
    }
  }, [open]);

  // Qidiruv (kichik kechikish bilan)
  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (!q) {
      setResults({ listings: [], sellers: [], diseases: [] });
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/search', { params: { q } });
        setResults({
          listings: data.listings || [],
          sellers: data.sellers || [],
          diseases: data.diseases || [],
        });
      } catch {
        setResults({ listings: [], sellers: [], diseases: [] });
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, open]);

  const go = (path) => {
    setOpen(false);
    navigate(path);
  };

  const hasResults =
    results.listings.length + results.sellers.length + results.diseases.length > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 active:scale-95 dark:bg-emerald-900/40 dark:text-emerald-300"
        aria-label="Qidiruv (Ctrl+K)"
        title="Qidiruv (Ctrl+K)"
      >
        <Search size={20} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-900/50 px-3 pt-[10vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl animate-fade-up dark:border-emerald-900 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-emerald-100 px-4 py-3 dark:border-emerald-900">
              <Search size={20} className="shrink-0 text-emerald-600" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ko'chat, fermer yoki kasallikni qidiring..."
                className="w-full bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800"
                aria-label="Yopish"
              >
                <X size={16} />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {loading && (
                <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">
                  <Loader size={18} className="animate-spin" /> Qidirilmoqda...
                </div>
              )}

              {!loading && query.trim() && !hasResults && (
                <p className="py-8 text-center text-sm text-slate-500">Hech narsa topilmadi</p>
              )}

              {!loading && results.listings.length > 0 && (
                <div className="mb-3">
                  <p className="mb-1.5 px-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                    E'lonlar
                  </p>
                  <div className="space-y-1">
                    {results.listings.map((l) => (
                      <button
                        key={l._id}
                        type="button"
                        onClick={() => go('/market')}
                        className="flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                      >
                        <Store size={18} className="shrink-0 text-emerald-600" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                            {l.title}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
                            {l.region} · {formatSum(l.price)} / {l.unit}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!loading && results.sellers.length > 0 && (
                <div className="mb-3">
                  <p className="mb-1.5 px-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                    Sotuvchilar
                  </p>
                  <div className="space-y-1">
                    {results.sellers.map((s) => (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => go(`/seller/${s._id}`)}
                        className="flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                      >
                        <UserIcon size={18} className="shrink-0 text-emerald-600" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                            {s.fullName}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
                            {s.role} · {s.region}, {s.district}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!loading && results.diseases.length > 0 && (
                <div>
                  <p className="mb-1.5 px-1 text-xs font-bold uppercase tracking-wide text-slate-400">
                    Kasalliklar
                  </p>
                  <div className="space-y-1">
                    {results.diseases.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => go(`/diseases?q=${encodeURIComponent(d.name)}`)}
                        className="flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                      >
                        <Bug size={18} className="shrink-0 text-amber-600" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                            {d.name}
                          </span>
                          <span className="block truncate text-xs text-slate-500">{d.crop}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-emerald-100 px-4 py-2 text-xs text-slate-400 dark:border-emerald-900">
              <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-sans dark:bg-slate-800">Ctrl</kbd> +{' '}
              <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-sans dark:bg-slate-800">K</kbd> — qidiruvni ochish
            </div>
          </div>
        </div>
      )}
    </>
  );
}
