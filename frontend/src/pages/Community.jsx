// ============================================================
// DEHQONLAR MASLAHATXONASI — Savol-javob forumi
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessagesSquare, Send, Plus, MapPin, MessageCircle } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

const CATEGORIES = ['Umumiy', "Ko'chat", 'Kasallik', "O'g'it", 'Texnika', 'Moliya'];

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', category: 'Umumiy' });
  const [saving, setSaving] = useState(false);
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [openAnswers, setOpenAnswers] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/community');
      setPosts(data.posts || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createPost = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      setError('Sarlavha va savol matnini kiriting');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post('/community', form);
      setForm({ title: '', body: '', category: 'Umumiy' });
      setFormOpen(false);
      setNotice("Savolingiz joylandi. Endi dehqonlar javob beradi!");
      await load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const sendAnswer = async (postId) => {
    const body = (answerDrafts[postId] || '').trim();
    if (!body) return;
    setError('');
    try {
      await api.post(`/community/${postId}/answers`, { body });
      setAnswerDrafts((prev) => ({ ...prev, [postId]: '' }));
      await load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            <MessagesSquare size={26} className="text-emerald-600" />
            Dehqonlar Maslahatxonasi
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Savol bering, tajriba almashing — bir-biringizga yordam bering
          </p>
        </div>
        {user && (
          <button type="button" onClick={() => setFormOpen((v) => !v)} className="btn-primary px-4">
            <Plus size={20} /> Savol berish
          </button>
        )}
      </div>

      {notice && <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">{notice}</p>}
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}

      {user && formOpen && (
        <form onSubmit={createPost} className="card animate-fade-up space-y-3">
          <h2 className="text-lg font-extrabold text-slate-900">Yangi savol</h2>
          <input
            type="text"
            className="input"
            placeholder="Savol sarlavhasi"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            maxLength={200}
          />
          <select
            className="input"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <textarea
            className="input"
            rows={3}
            placeholder="Savolingizni batafsil yozing..."
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            maxLength={2000}
          />
          <button type="submit" className="btn-primary w-full" disabled={saving}>
            <Send size={19} /> {saving ? 'Yuborilmoqda...' : 'Savolni joylash'}
          </button>
        </form>
      )}

      {!user && (
        <div className="card text-center text-sm text-slate-600">
          Savol berish va javob yozish uchun{' '}
          <Link to="/auth" className="font-bold text-emerald-700 underline">
            tizimga kiring
          </Link>
          .
        </div>
      )}

      {loading && <div className="card text-center text-slate-500">Yuklanmoqda...</div>}

      <div className="space-y-4">
        {posts.map((p) => {
          const answers = p.answers || [];
          const show = openAnswers[p._id] !== false;
          return (
            <div key={p._id} className="card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="badge bg-emerald-100 text-emerald-700">{p.category}</span>
                  <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">{p.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenAnswers((prev) => ({ ...prev, [p._id]: !show }))}
                  className="badge bg-emerald-50 text-emerald-700"
                >
                  <MessageCircle size={14} className="mr-1" /> {answers.length} javob
                </button>
              </div>

              <p className="text-sm text-slate-700 whitespace-pre-line break-words">{p.body}</p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="font-bold text-slate-700">{p.author?.fullName || 'Dehqon'}</span>
                {p.author?.region && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} /> {p.author.region}, {p.author.district}
                  </span>
                )}
                <span>{formatDate(p.createdAt)}</span>
              </div>

              {show && (
                <div className="space-y-2 rounded-2xl bg-emerald-50 p-3">
                  {answers.length === 0 && (
                    <p className="text-sm text-slate-500">Hali javoblar yo'q. Birinchi bo'lib javob bering!</p>
                  )}
                  {answers.map((a) => (
                    <div key={a._id} className="rounded-2xl bg-white p-3">
                      <p className="text-sm text-slate-700 whitespace-pre-line break-words">{a.body}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        <span className="font-bold">{a.author?.fullName || 'Dehqon'}</span>
                        {a.author?.region ? ` · ${a.author.region}` : ''} · {formatDate(a.createdAt)}
                      </p>
                    </div>
                  ))}

                  {user && (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        className="input flex-1"
                        placeholder="Javobingizni yozing..."
                        value={answerDrafts[p._id] || ''}
                        onChange={(e) =>
                          setAnswerDrafts((prev) => ({ ...prev, [p._id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => sendAnswer(p._id)}
                        className="btn-primary sm:w-auto"
                      >
                        <Send size={18} /> Javob
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!loading && posts.length === 0 && (
        <div className="card text-center text-slate-500">
          Hozircha savollar yo'q. Birinchi savolni siz bering!
        </div>
      )}
    </div>
  );
}
