// ============================================================
// MOLIYA DAFTARI SAHIFASI — Kirim, chiqim va nasiya yozuvlari
// Yangi yozuv kiritish, ro'yxat va umumiy statistika.
// ============================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  HandCoins,
  CalendarDays,
  Download,
  Mic,
  MicOff,
  Printer,
  AlertTriangle,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import Modal from '../components/Modal';
import {
  FINANCE_CATEGORIES,
  PAYMENT_TYPES,
  getLabel,
} from '../constants/options';
import { formatSum, formatDate, todayInput } from '../utils/format';

// Bo'sh forma
const emptyForm = () => ({
  type: 'xarajat',
  category: 'ishchi kuchi',
  amount: '',
  date: todayInput(),
  description: '',
  paymentType: 'naqd',
  counterparty: '',
  paidAmount: '',
  dueDate: '',
});

// Ro'yxat filterlari
const FILTERS = [
  { value: '', label: 'Barchasi' },
  { value: 'type:daromad', label: 'Daromad' },
  { value: 'type:xarajat', label: 'Xarajat' },
  { value: 'paymentType:nasiya', label: 'Nasiya' },
];

export default function Finance() {
  const [stats, setStats] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  // Yozuv qo'shish oynasi
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Ovoz bilan yozish (Web Speech API)
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const speechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Statistika va yozuvlarni yuklash
  const loadData = useCallback(async () => {
    setError('');
    try {
      // Filtrga mos so'rov parametrlari
      const params = {};
      if (filter) {
        const [key, value] = filter.split(':');
        params[key] = value;
      }

      const [statsRes, recordsRes] = await Promise.all([
        api.get('/finance/stats'),
        api.get('/finance', { params }),
      ]);

      setStats(statsRes.data.stats);
      setRecords(recordsRes.data.records || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Forma maydonini yangilash
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  // Ovoz yozishni to'xtatish
  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  };

  // Forma yopilganda mikrofonni o'chirish
  useEffect(() => stopListening, []);

  // Mikrofon tugmasi: o'zbek tilida gapirib izoh yozish
  const toggleMic = () => {
    if (listening) {
      stopListening();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setFormError(
        "Brauzeringiz ovozni tanishni qo'llamaydi. Chrome brauzeridan foydalaning yoki izohni qo'lda yozing"
      );
      return;
    }

    setFormError('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'uz-UZ';
    recognition.continuous = false;
    recognition.interimResults = true;

    const baseText = form.description.trim() ? `${form.description.trim()} ` : '';

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      setField('description', `${baseText}${transcript}`.trim());
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        setFormError("Ovoz aniqlanmadi. Qayta urinib ko'ring yoki izohni qo'lda yozing");
      }
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setFormError("Mikrofonni ishga tushirib bo'lmadi. Qayta urinib ko'ring");
      setListening(false);
    }
  };

  // Hisobotni CSV (Excel) fayl ko'rinishida yuklab olish
  const handleExport = () => {
    const headers = [
      'Sana',
      'Tur',
      'Kategoriya',
      "Summa (so'm)",
      "To'lov turi",
      'Izoh',
      'Qarshi tomon',
    ];

    const rows = records.map((r) => [
      formatDate(r.date),
      r.type === 'daromad' ? 'Daromad' : 'Xarajat',
      getLabel(FINANCE_CATEGORIES, r.category),
      r.amount ?? 0,
      r.paymentType === 'nasiya' ? 'Nasiya' : getLabel(PAYMENT_TYPES, r.paymentType),
      r.description || '',
      r.counterparty || '',
    ]);

    const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCell).join(';'))
      .join('\r\n');

    // BOM — Excel o'zbekcha harflarni to'g'ri o'qishi uchun
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Yaqinda-hisobot-${todayInput()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Yozuvni saqlash
  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');

    if (form.amount === '' || Number(form.amount) <= 0) {
      return setFormError("Summa noldan katta bo'lishi kerak");
    }
    if (form.paymentType === 'nasiya' && !form.counterparty.trim()) {
      return setFormError("Nasiya uchun qarshi tomon ismini kiriting (masalan: Bekzod aka)");
    }
    if (
      form.paymentType === 'nasiya' &&
      form.paidAmount !== '' &&
      Number(form.paidAmount) > Number(form.amount)
    ) {
      return setFormError("To'langan summa umumiy summadan oshmasligi kerak");
    }

    setSaving(true);
    try {
      const payload = {
        type: form.type,
        category: form.category,
        amount: Number(form.amount),
        date: form.date || undefined,
        description: form.description.trim(),
        paymentType: form.paymentType,
      };

      // Qarz maydonlari faqat nasiya uchun yuboriladi
      if (form.paymentType === 'nasiya') {
        payload.counterparty = form.counterparty.trim();
        payload.paidAmount = form.paidAmount === '' ? 0 : Number(form.paidAmount);
        payload.dueDate = form.dueDate || null;
      }

      await api.post('/finance', payload);
      setForm(emptyForm());
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const netProfit = stats?.netProfit || 0;
  const isNasiya = form.paymentType === 'nasiya';

  return (
    <div className="space-y-5">
      {/* Sarlavha va qo'shish tugmasi */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Kirim-chiqim daftari</h1>
          <p className="mt-1 text-base text-slate-600">
            Daromad, xarajat va nasiya yozuvlari
          </p>
        </div>
        <div className="no-print grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            className="btn-secondary w-full"
            onClick={handleExport}
            disabled={loading || records.length === 0}
          >
            <Download size={22} />
            Hisobotni yuklab olish
          </button>
          <button
            type="button"
            className="btn-secondary w-full"
            onClick={() => window.print()}
            disabled={loading || records.length === 0}
          >
            <Printer size={22} />
            Chop etish / PDF
          </button>
          <button
            type="button"
            className="btn-primary w-full"
            onClick={() => {
              setForm(emptyForm());
              setFormError('');
              setModalOpen(true);
            }}
          >
            <Plus size={22} />
            Yangi yozuv
          </button>
        </div>
      </div>

      {/* Xato xabari */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Umumiy ko'rsatkichlar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-emerald-600 p-5 text-white shadow-md shadow-emerald-600/25">
          <div className="flex items-center justify-between">
            <p className="text-base font-semibold text-white/85">Umumiy kirim</p>
            <TrendingUp size={24} />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{formatSum(stats?.totalIncome)}</p>
        </div>
        <div className="rounded-3xl bg-red-500 p-5 text-white shadow-md shadow-red-500/20">
          <div className="flex items-center justify-between">
            <p className="text-base font-semibold text-white/85">Umumiy chiqim</p>
            <TrendingDown size={24} />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{formatSum(stats?.totalExpense)}</p>
        </div>
        <div
          className={`rounded-3xl p-5 shadow-md ${
            netProfit < 0
              ? 'bg-amber-500 text-white shadow-amber-500/20'
              : 'border border-emerald-100 bg-white text-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className={`text-base font-semibold ${netProfit < 0 ? 'text-white/85' : 'text-slate-500'}`}>
              Sof foyda
            </p>
            <Wallet size={24} />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{formatSum(netProfit)}</p>
        </div>
      </div>

      {/* Qarzlar qatori */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="card flex items-center gap-3 py-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
            <HandCoins size={22} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-500">Bizga qarzdorlar (olinadigan)</p>
            <p className="text-lg font-extrabold text-emerald-700">
              {formatSum(stats?.debts?.receivable)}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 py-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600">
            <HandCoins size={22} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-500">Bizning qarzimiz (beriladigan)</p>
            <p className="text-lg font-extrabold text-amber-600">
              {formatSum(stats?.debts?.payable)}
            </p>
          </div>
        </div>
      </div>

      {/* Filtr tugmalari */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`min-h-11 rounded-full px-4 text-sm font-bold transition ${
              filter === f.value
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Yozuvlar ro'yxati */}
      {loading ? (
        <div className="card text-center text-base text-slate-500">Yuklanmoqda...</div>
      ) : records.length === 0 ? (
        <div className="card text-center">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Wallet size={28} />
          </span>
          <p className="text-base font-semibold text-slate-700">Yozuvlar topilmadi</p>
          <p className="mt-1 text-sm text-slate-500">
            "Yangi yozuv" tugmasi orqali daromad yoki xarajat kiriting.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((record) => {
            const isIncome = record.type === 'daromad';
            // Nasiya muddati yaqinlashganda yoki o'tib ketganda ogohlantirish
            let dueWarning = null;
            if (record.paymentType === 'nasiya' && !record.isSettled && record.dueDate) {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const due = new Date(record.dueDate);
              due.setHours(0, 0, 0, 0);
              const daysLeft = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
              if (daysLeft < 0) {
                dueWarning = `Muddati ${Math.abs(daysLeft)} kun o'tib ketgan!`;
              } else if (daysLeft <= 7) {
                dueWarning = `Muddatga ${daysLeft} kun qoldi!`;
              }
            }
            return (
              <div key={record._id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span
                        className={`badge ${
                          isIncome ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                        }`}
                      >
                        {isIncome ? 'Daromad' : 'Xarajat'}
                      </span>
                      <span className="badge bg-slate-100 text-slate-600">
                        {getLabel(FINANCE_CATEGORIES, record.category)}
                      </span>
                      {record.paymentType === 'nasiya' && (
                        <span className="badge bg-amber-100 text-amber-700">
                          Nasiya
                          {record.isSettled ? ' (to\'langan)' : ''}
                        </span>
                      )}
                    </div>

                    {record.description ? (
                      <p className="text-base font-semibold text-slate-900 break-words">
                        {record.description}
                      </p>
                    ) : (
                      <p className="text-base font-semibold text-slate-500">
                        {getLabel(FINANCE_CATEGORIES, record.category)}
                      </p>
                    )}

                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                      <CalendarDays size={15} />
                      {formatDate(record.date)}
                      {record.paymentType !== 'nasiya' && (
                        <span>· {getLabel(PAYMENT_TYPES, record.paymentType)}</span>
                      )}
                    </p>

                    {/* Nasiya muddati ogohlantirishi */}
                    {dueWarning && (
                      <div className="mt-2 flex items-center gap-1.5 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-600">
                        <AlertTriangle size={16} />
                        {dueWarning}
                      </div>
                    )}

                    {/* Nasiya tafsilotlari */}
                    {record.paymentType === 'nasiya' && (
                      <div className="mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
                        <p className="font-semibold">
                          {isIncome ? 'Qarzdor' : 'Qarz beruvchi'}: {record.counterparty || '—'}
                        </p>
                        <p className="mt-0.5">
                          To'langan: {formatSum(record.paidAmount)} · Qolgan:{' '}
                          <span className="font-bold">{formatSum(record.remaining)}</span>
                          {record.dueDate ? ` · Muddat: ${formatDate(record.dueDate)}` : ''}
                        </p>
                      </div>
                    )}
                  </div>

                  <p
                    className={`shrink-0 text-lg font-extrabold ${
                      isIncome ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {isIncome ? '+' : '−'}
                    {formatSum(record.amount)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Yangi yozuv qo'shish oynasi */}
      <Modal
        open={modalOpen}
        onClose={() => {
          stopListening();
          setModalOpen(false);
        }}
        title="Yangi yozuv"
      >
        {formError && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
            {formError}
          </div>
        )}
        <form onSubmit={handleCreate} className="space-y-4">
          {/* Tur: daromad yoki xarajat */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-emerald-50 p-1.5">
            <button
              type="button"
              onClick={() => setField('type', 'xarajat')}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl text-base font-bold transition ${
                form.type === 'xarajat'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-slate-500 hover:text-red-600'
              }`}
            >
              <TrendingDown size={20} />
              Xarajat
            </button>
            <button
              type="button"
              onClick={() => setField('type', 'daromad')}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl text-base font-bold transition ${
                form.type === 'daromad'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-500 hover:text-emerald-700'
              }`}
            >
              <TrendingUp size={20} />
              Daromad
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="finAmount">
                Summa (so'm)
              </label>
              <input
                id="finAmount"
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                className="input"
                placeholder="50000"
                value={form.amount}
                onChange={(e) => setField('amount', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="finDate">
                Sana
              </label>
              <input
                id="finDate"
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => setField('date', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="finCategory">
              Kategoriya
            </label>
            <select
              id="finCategory"
              className="input"
              value={form.category}
              onChange={(e) => setField('category', e.target.value)}
            >
              {FINANCE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* To'lov turi */}
          <div>
            <span className="label">To'lov turi</span>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_TYPES.map((pt) => (
                <button
                  key={pt.value}
                  type="button"
                  onClick={() => setField('paymentType', pt.value)}
                  className={`min-h-14 rounded-2xl border-2 px-2 text-base font-bold transition ${
                    form.paymentType === pt.value
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-emerald-100 bg-white text-slate-500 hover:border-emerald-300'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Nasiya (qarz) maydonlari */}
          {isNasiya && (
            <div className="space-y-3 rounded-2xl bg-amber-50 p-4">
              <div>
                <label className="label" htmlFor="finCounterparty">
                  Qarshi tomon (ismi)
                </label>
                <input
                  id="finCounterparty"
                  type="text"
                  className="input"
                  placeholder={
                    form.type === 'xarajat'
                      ? 'Kimdan qarz oldingiz? Masalan: Bekzod aka'
                      : 'Kimga qarz berdingiz? Masalan: Akmal'
                  }
                  value={form.counterparty}
                  onChange={(e) => setField('counterparty', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="finPaid">
                    To'langan summa
                  </label>
                  <input
                    id="finPaid"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    className="input"
                    placeholder="0"
                    value={form.paidAmount}
                    onChange={(e) => setField('paidAmount', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="finDue">
                    Qaytarish muddati
                  </label>
                  <input
                    id="finDue"
                    type="date"
                    className="input"
                    value={form.dueDate}
                    onChange={(e) => setField('dueDate', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="label" htmlFor="finDesc">
              Izoh (ixtiyoriy)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="finDesc"
                type="text"
                className="input flex-1"
                placeholder="Masalan: 50 ta ko'chat sotildi"
                value={form.description}
                onChange={(e) => setField('description', e.target.value)}
              />
              <button
                type="button"
                onClick={toggleMic}
                disabled={!speechSupported && !listening}
                aria-label={listening ? "Ovoz yozishni to'xtatish" : 'Mikrofon bilan gapirib yozish'}
                title={
                  speechSupported
                    ? listening
                      ? "To'xtatish"
                      : 'Gapirib yozish'
                    : "Brauzeringiz ovozni tanishni qo'llamaydi"
                }
                className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-2xl border-2 transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
                  listening
                    ? 'animate-pulse border-red-500 bg-red-50 text-red-600'
                    : 'border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                {listening ? <MicOff size={22} /> : <Mic size={22} />}
              </button>
            </div>
            <p className="mt-1.5 text-sm text-slate-500">
              {listening
                ? "Gapiring... (o'zbek tilida, masalan: 50 ta ko'chat sotildi)"
                : speechSupported
                  ? 'Mikrofon tugmasini bosib gapirib izoh yozing'
                  : "Brauzeringiz ovozni tanishni qo'llamaydi"}
            </p>
          </div>

          <button type="submit" className="btn-primary w-full" disabled={saving}>
            {saving ? 'Saqlanmoqda...' : "Daftarga qo'shish"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
