// ============================================================
// ULGURJI XARIDORLAR VA EKSPORTCHILAR TARMOG'I
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Globe, Building2, Package, Phone, Mail, MapPin, Loader, AlertTriangle, X, Send, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { REGIONS } from '../constants/options';
import { formatNumber } from '../utils/format';

export default function Exporters() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [applyOpen, setApplyOpen] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    country: '',
    region: '',
    products: '',
    minVolume: '',
    priceRange: '',
    phone: '',
    email: '',
    description: '',
  });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/exporters');
      setItems(data.exporters || []);
      setError('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitApply = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.companyName.trim()) {
      setFormError('Kompaniya nomi kiritilishi shart');
      return;
    }
    if (!form.phone.trim() && !form.email.trim()) {
      setFormError("Telefon yoki email kiritilishi shart");
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/exporters/apply', {
        ...form,
        products: form.products,
      });
      setNotice(data.message || "Arizangiz qabul qilindi");
      setApplyOpen(false);
      setForm({
        companyName: '',
        country: '',
        region: '',
        products: '',
        minVolume: '',
        priceRange: '',
        phone: '',
        email: '',
        description: '',
      });
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-slate-100">
            <Globe size={27} className="text-blue-600" />
            Ulgurji Xaridorlar va Eksportchilar
          </h1>
          <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
            Yirik ulgurji xaridorlar, qayta ishlash zavodlari va eksportchilar tarmog'i
          </p>
        </div>
        <button type="button" onClick={() => setApplyOpen(true)} className="btn-primary">
          <Send size={18} /> Ariza qoldirish
        </button>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}
      {notice && (
        <p className="flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> {notice}
        </p>
      )}

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Xaridorlar yuklanmoqda...
        </div>
      ) : items.length === 0 ? (
        <div className="card text-center text-slate-500">Hozircha xaridorlar yo'q</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((e) => {
            const callNumber = e.phone ? `+${String(e.phone).replace(/\D/g, '')}` : '';
            return (
              <div key={e._id} className="card flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-md shadow-blue-500/20">
                    <Building2 size={24} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-extrabold leading-snug text-slate-900 dark:text-slate-100">
                      {e.companyName}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                      <MapPin size={13} className="shrink-0" />
                      {[e.country, e.region].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  {e.isVerified && (
                    <span className="badge shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      Tasdiqlangan
                    </span>
                  )}
                </div>

                {e.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">{e.description}</p>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {(e.products || []).map((p) => (
                    <span key={p} className="badge bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                      <Package size={12} className="mr-1" />
                      {p}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-slate-500">Minimal hajm</p>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100">{e.minVolume || '—'}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                    <p className="text-[11px] font-bold text-slate-500">Narx oralig'i</p>
                    <p className="font-extrabold text-slate-900 dark:text-slate-100">{e.priceRange || '—'}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {callNumber && (
                    <a
                      href={`tel:${callNumber}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                      <Phone size={16} /> Bog'lanish
                    </a>
                  )}
                  {e.email && (
                    <a
                      href={`mailto:${e.email}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-blue-50 px-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300"
                    >
                      <Mail size={16} /> Email
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        window.location.href = '/auth';
                        return;
                      }
                      setNotice("Taklif yuborish uchun kompaniya bilan bog'laning yoki bozorda e'lon joylashtiring.");
                    }}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-50 px-3 text-sm font-bold text-amber-800 transition hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300"
                  >
                    <Send size={16} /> Taklif yuborish
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!user && (
        <div className="card flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Ariza qoldirish va taklif yuborish uchun tizimga kiring.
          </p>
          <Link to="/auth" className="btn-primary min-h-11 px-4 py-2 text-sm">
            Tizimga kirish
          </Link>
        </div>
      )}

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title="Yangi xaridor sifatida ariza">
        <form onSubmit={submitApply} className="space-y-3">
          {formError && (
            <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">
              <AlertTriangle size={17} className="mt-0.5 shrink-0" /> {formError}
            </p>
          )}
          <div>
            <label className="label">Kompaniya nomi *</label>
            <input className="input" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Davlat</label>
              <input className="input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div>
              <label className="label">Viloyat</label>
              <select className="input" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
                <option value="">Tanlang</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Sotib olayotgan mahsulotlar (vergul bilan)</label>
            <input className="input" value={form.products} onChange={(e) => setForm({ ...form, products: e.target.value })} placeholder="Anor, Uzum, Bodom" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Minimal hajm</label>
              <input className="input" value={form.minVolume} onChange={(e) => setForm({ ...form, minVolume: e.target.value })} placeholder="10 tonna / oy" />
            </div>
            <div>
              <label className="label">Narx oralig'i</label>
              <input className="input" value={form.priceRange} onChange={(e) => setForm({ ...form, priceRange: e.target.value })} placeholder="8 000 – 25 000 so'm/kg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Telefon</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Tavsif</label>
            <textarea rows={3} className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setApplyOpen(false)} className="btn-secondary flex-1">
              <X size={18} /> Bekor qilish
            </button>
            <button type="submit" disabled={busy} className="btn-primary flex-1">
              {busy ? <Loader size={19} className="animate-spin" /> : <Send size={19} />}
              {busy ? 'Yuborilmoqda...' : 'Ariza yuborish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}