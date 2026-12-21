// ============================================================
// PROFIL — Foydalanuvchi profili va Telegram bildirishnomalar
// ============================================================
import { useState } from 'react';
import { User as UserIcon, Send, Bell, CheckCircle2 } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { getRoleLabel } from '../constants/options';
import AdminContactButton from '../components/AdminContactButton';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [telegramId, setTelegramId] = useState(user?.telegramId || '');
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    const id = String(telegramId || '').trim();
    if (id && !/^-?\d+$/.test(id)) {
      setError("Telegram ID faqat raqamlardan iborat bo'lishi kerak");
      return;
    }
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const { data } = await api.put('/users/me/telegram', { telegramId: id });
      updateUser({ telegramId: data?.user?.telegramId ?? id });
      setMessage(data?.message || 'Saqlandi');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    const id = String(telegramId || '').trim();
    if (id && !/^-?\d+$/.test(id)) {
      setError("Telegram ID faqat raqamlardan iborat bo'lishi kerak");
      return;
    }
    setTesting(true);
    setMessage('');
    setError('');
    try {
      // Avval maydondagi raqamni saqlaymiz
      const { data: saveData } = await api.put('/users/me/telegram', { telegramId: id });
      updateUser({ telegramId: saveData?.user?.telegramId ?? id });
      // Keyin darhol test xabar yuboramiz
      const { data } = await api.post('/users/me/telegram/test', { telegramId: id });
      setMessage(data?.message || 'Test xabar yuborildi');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Profil</h1>
        <p className="mt-1 text-base text-slate-600">
          Shaxsiy ma'lumotlar va bildirishnoma sozlamalari
        </p>
      </div>

      {/* Asosiy ma'lumotlar */}
      <div className="card flex items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
          <UserIcon size={28} />
        </span>
        <div className="min-w-0">
          <p className="text-lg font-extrabold text-slate-900">{user?.fullName || user?.phone}</p>
          <p className="text-sm text-slate-500">
            {getRoleLabel(user?.role)} · {user?.region}, {user?.district}
          </p>
          <p className="text-sm text-slate-500">{user?.phone}</p>
        </div>
      </div>

      {/* Telegram bildirishnomalar */}
      <div className="card space-y-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-sky-50 text-sky-600">
            <Bell size={22} />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Telegram bildirishnomalarni ulash
            </h2>
            <p className="text-sm text-slate-500">
              Telegram ID ni kiriting va test xabar yuborib tekshiring
            </p>
          </div>
        </div>

        {message && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-medium text-emerald-800">
            <CheckCircle2 size={20} />
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="label" htmlFor="telegramId">
              Telegram ID (chat_id)
            </label>
            <input
              id="telegramId"
              type="text"
              inputMode="numeric"
              className="input"
              placeholder="Masalan: 123456789"
              value={telegramId}
              onChange={(e) => setTelegramId(e.target.value)}
            />
            <p className="mt-1 text-xs text-slate-500">
              O'z Telegram ID ingizni @userinfobot orqali bilib oling
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button type="submit" className="btn-primary flex-1" disabled={saving}>
              {saving ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
            <button
              type="button"
              onClick={handleTest}
              disabled={testing || !telegramId.trim()}
              className="btn-secondary flex-1"
            >
              <Send size={18} />
              {testing ? 'Yuborilmoqda...' : 'Test xabar yuborish'}
            </button>
          </div>
        </form>
      </div>

      {/* Yordam va aloqa */}
      <div className="card space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900">Yordam va aloqa</h2>
        <p className="text-sm text-slate-600">
          Texnik yordam, VIP/TOP e'lon yoki boshqa savollar uchun Super Admin bilan bog'laning.
        </p>
        {user?.role !== 'admin' && <AdminContactButton />}
      </div>
    </div>
  );
}