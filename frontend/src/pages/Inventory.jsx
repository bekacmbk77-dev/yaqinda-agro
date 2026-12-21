// ============================================================
// OMBOR SAHIFASI — Ko'chatlar, urug'lar, o'g'it va dorilar hisobi
// Yangi mahsulot qo'shish, qoldiqni + / - bilan o'zgartirish va o'chirish.
// ============================================================
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Minus,
  Trash2,
  Sprout,
  PackagePlus,
  Store,
  AlertTriangle,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import {
  INVENTORY_TYPES,
  UNITS,
  getLabel,
} from '../constants/options';
import { formatNumber, formatSum } from '../utils/format';

// Tur bo'yicha yorliqning rangi
const TYPE_COLORS = {
  kochat: 'bg-emerald-100 text-emerald-700',
  urug: 'bg-lime-100 text-lime-700',
  ogit: 'bg-amber-100 text-amber-700',
  dori: 'bg-sky-100 text-sky-700',
};

// Bo'sh forma
const EMPTY_FORM = {
  type: 'kochat',
  name: '',
  unit: 'dona',
  stock: '',
  price: '',
  minStock: '',
  description: '',
};

export default function Inventory() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Qo'shish oynasi
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Qoldig'i o'zgartirilayotgan mahsulot id si
  const [busyId, setBusyId] = useState(null);

  // Ombor faqat fermer va pitomnik uchun (backend ham shunday cheklaydi)
  const canUseInventory = user.role !== 'xaridor';

  // Mahsulotlarni yuklash
  const loadItems = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/inventory');
      setItems(data.items || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (canUseInventory) loadItems();
    else setLoading(false);
  }, [canUseInventory]);

  // Rol mos kelmasa
  if (!canUseInventory) {
    return (
      <div className="card text-center">
        <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Store size={28} />
        </span>
        <h1 className="text-xl font-extrabold text-slate-900">Ombor bo'limi siz uchun emas</h1>
        <p className="mt-2 text-base text-slate-600">
          Ombor hisobi faqat fermer va pitomniklar uchun. Siz bozordan ko'chat va mahsulot
          tanlashingiz mumkin.
        </p>
        <Link to="/market" className="btn-primary mt-4 w-full sm:w-auto">
          <Store size={20} />
          Bozorga o'tish
        </Link>
      </div>
    );
  }

  // Forma maydonini yangilash
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  // Yangi mahsulotni saqlash
  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim()) return setFormError('Mahsulot nomi kiritilishi shart');
    if (form.price === '' || Number(form.price) < 0) return setFormError("Narx kiritilishi shart");
    if (form.stock === '' || Number(form.stock) < 0) return setFormError("Qoldiq kiritilishi shart");

    setSaving(true);
    try {
      const payload = {
        type: form.type,
        name: form.name.trim(),
        unit: form.unit,
        stock: Number(form.stock),
        price: Number(form.price),
        minStock: form.minStock === '' ? 0 : Number(form.minStock),
        description: form.description.trim(),
      };

      const { data } = await api.post('/inventory', payload);
      setItems((prev) => [data.item, ...prev]);
      setForm(EMPTY_FORM);
      setModalOpen(false);
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  // Qoldiqni +1 yoki -1 ga o'zgartirish
  const changeStock = async (item, delta) => {
    setError('');
    setBusyId(item._id);
    try {
      const { data } = await api.patch(`/inventory/${item._id}/stock`, { quantity: delta });
      // Yangilangan mahsulotni ro'yxatda almashtiramiz
      setItems((prev) => prev.map((it) => (it._id === item._id ? data.item : it)));
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  // Mahsulotni bozorga chiqarish: e'lon formasi to'ldirilgan holda ochiladi
  const publishToMarket = (item) => {
    navigate('/market', {
      state: {
        prefill: {
          title: item.name,
          category: item.type,
          description: item.description || '',
          price: item.price,
          unit: item.unit,
          quantity: item.stock,
          inventoryItem: item._id,
        },
      },
    });
  };

  // Mahsulotni o'chirish
  const removeItem = async (item) => {
    if (!window.confirm(`"${item.name}" ombordan o'chirilsinmi?`)) return;
    setError('');
    setBusyId(item._id);
    try {
      await api.delete(`/inventory/${item._id}`);
      setItems((prev) => prev.filter((it) => it._id !== item._id));
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  // Tur bo'yicha ko'rsatiladigan mahsulotlar
  const visibleItems = typeFilter
    ? items.filter((item) => item.type === typeFilter)
    : items;

  return (
    <div className="space-y-5">
      {/* Sarlavha va qo'shish tugmasi */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Ombor</h1>
          <p className="mt-1 text-base text-slate-600">
            Ko'chatlar, urug'lar, o'g'it va dorilar qoldig'i
          </p>
        </div>
        <button
          type="button"
          className="btn-primary w-full sm:w-auto"
          onClick={() => {
            setForm(EMPTY_FORM);
            setFormError('');
            setModalOpen(true);
          }}
        >
          <PackagePlus size={22} />
          Yangi mahsulot
        </button>
      </div>

      {/* Xato xabari */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Tur bo'yicha filtr tugmalari */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTypeFilter('')}
          className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
            typeFilter === ''
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'bg-white text-slate-600 border border-emerald-100 hover:bg-emerald-50'
          }`}
        >
          Barchasi ({items.length})
        </button>
        {INVENTORY_TYPES.map((type) => {
          const count = items.filter((item) => item.type === type.value).length;
          return (
            <button
              key={type.value}
              type="button"
              onClick={() => setTypeFilter(type.value)}
              className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
                typeFilter === type.value
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'bg-white text-slate-600 border border-emerald-100 hover:bg-emerald-50'
              }`}
            >
              {type.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Ro'yxat */}
      {loading ? (
        <div className="card text-center text-base text-slate-500">Yuklanmoqda...</div>
      ) : visibleItems.length === 0 ? (
        <div className="card text-center">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Sprout size={28} />
          </span>
          <p className="text-base font-semibold text-slate-700">
            {items.length === 0
              ? "Ombor hozircha bo'sh"
              : "Bu turda mahsulot yo'q"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            "Yangi mahsulot" tugmasi orqali ko'chat, urug', o'g'it yoki dori qo'shing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleItems.map((item) => {
            const busy = busyId === item._id;
            return (
              <div key={item._id} className="card flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span className={`badge ${TYPE_COLORS[item.type] || 'bg-emerald-100 text-emerald-700'}`}>
                        {getLabel(INVENTORY_TYPES, item.type)}
                      </span>
                      {item.isLowStock && (
                        <span className="badge bg-amber-100 text-amber-700">
                          <AlertTriangle size={13} className="mr-1" />
                          Kam qoldi
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-extrabold text-slate-900 break-words">
                      {item.name}
                    </h2>
                    <p className="mt-1 text-base font-semibold text-emerald-700">
                      {formatSum(item.price)} / {item.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item)}
                    disabled={busy}
                    aria-label="O'chirish"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>

                {item.description && (
                  <p className="text-sm text-slate-500">{item.description}</p>
                )}

                {/* Qoldiq va + / - tugmalari */}
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-2.5">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Qoldiq</p>
                    <p className="text-xl font-extrabold text-slate-900">
                      {formatNumber(item.stock)}{' '}
                      <span className="text-sm font-semibold text-slate-500">{item.unit}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => changeStock(item, -1)}
                      disabled={busy || item.stock <= 0}
                      aria-label="Kamaytirish"
                      className="grid h-14 w-14 place-items-center rounded-2xl bg-white text-red-600 shadow-sm transition hover:bg-red-50 active:scale-95 disabled:opacity-40"
                    >
                      <Minus size={26} strokeWidth={3} />
                    </button>
                    <button
                      type="button"
                      onClick={() => changeStock(item, 1)}
                      disabled={busy}
                      aria-label="Qo'shish"
                      className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
                    >
                      <Plus size={26} strokeWidth={3} />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-500">
                  Umumiy qiymati:{' '}
                  <span className="font-bold text-slate-700">
                    {formatSum(item.totalValue ?? item.stock * item.price)}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => publishToMarket(item)}
                  disabled={item.stock <= 0}
                  className="btn-primary mt-auto w-full"
                >
                  <Store size={20} />
                  Bozorga chiqarish
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Yangi mahsulot qo'shish oynasi */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Yangi mahsulot qo'shish">
        {formError && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
            {formError}
          </div>
        )}
        <form onSubmit={handleCreate} className="space-y-4">
          {/* Tur tanlash */}
          <div>
            <span className="label">Mahsulot turi</span>
            <div className="grid grid-cols-4 gap-2">
              {INVENTORY_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setField('type', type.value)}
                  className={`min-h-14 rounded-2xl border-2 px-1 text-sm font-bold transition ${
                    form.type === type.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-emerald-100 bg-white text-slate-500 hover:border-emerald-300'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label" htmlFor="itemName">
              Nomi
            </label>
            <input
              id="itemName"
              type="text"
              className="input"
              placeholder="Masalan: Olma ko'chati — Golden"
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="itemStock">
                Qoldiq
              </label>
              <input
                id="itemStock"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                className="input"
                placeholder="0"
                value={form.stock}
                onChange={(e) => setField('stock', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="itemUnit">
                Birlik
              </label>
              <select
                id="itemUnit"
                className="input"
                value={form.unit}
                onChange={(e) => setField('unit', e.target.value)}
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="itemPrice">
                Narx (so'm)
              </label>
              <input
                id="itemPrice"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                className="input"
                placeholder="5000"
                value={form.price}
                onChange={(e) => setField('price', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="itemMinStock">
                Kam qoldi chegarasi
              </label>
              <input
                id="itemMinStock"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                className="input"
                placeholder="Masalan: 10"
                value={form.minStock}
                onChange={(e) => setField('minStock', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="itemDesc">
              Izoh (ixtiyoriy)
            </label>
            <textarea
              id="itemDesc"
              rows={2}
              className="input"
              placeholder="Qo'shimcha ma'lumot"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? 'Saqlanmoqda...' : "Omborga qo'shish"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
