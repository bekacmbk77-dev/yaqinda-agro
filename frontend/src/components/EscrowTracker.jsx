// ============================================================
// ESCROW TRACKER — Xavfsiz bitim holatini kuzatuvchi komponent
// To'lov muzlatildi -> Yo'lda -> Qabul qilindi
// ============================================================
import { useState } from 'react';
import {
  Wallet,
  Truck,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Loader,
  AlertTriangle,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { formatSum, formatDate } from '../utils/format';

const STEPS = [
  {
    key: 'payment_frozen',
    label: "To'lov muzlatildi",
    desc: "Xavfsiz hisobda",
    icon: Wallet,
  },
  { key: 'in_transit', label: "Yo'lda", desc: 'Yetkazilmoqda', icon: Truck },
  { key: 'received', label: 'Qabul qilindi', desc: 'To\'lov o\'tkazildi', icon: CheckCircle2 },
];

const STATUS_LABEL = {
  payment_frozen: "To'lov muzlatildi",
  in_transit: "Yo'lda",
  received: 'Qabul qilindi',
  cancelled: 'Bekor qilindi',
};

const HISTORY_ICONS = {
  payment_frozen: Wallet,
  in_transit: Truck,
  received: CheckCircle2,
  cancelled: XCircle,
};

export default function EscrowTracker({ escrow, user, onUpdated, showHistory = true }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  if (!escrow) return null;

  const buyerId = escrow.buyer?._id || escrow.buyer;
  const sellerId = escrow.seller?._id || escrow.seller;
  const isBuyer = user && buyerId === user._id;
  const isSeller = user && sellerId === user._id;
  const cancelled = escrow.status === 'cancelled';
  const currentIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.key === escrow.status)
  );

  const updateStatus = async (status) => {
    setBusy(status);
    setError('');
    try {
      const { data } = await api.patch(`/escrow/${escrow._id}/status`, { status });
      if (onUpdated) onUpdated(data.escrow, data.message);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              Xavfsiz bitim
            </p>
            <p className="mt-0.5 break-words text-base font-extrabold text-slate-900">
              {escrow.title}
            </p>
          </div>
          <span
            className={`badge ${
              cancelled
                ? 'bg-red-100 text-red-700'
                : escrow.status === 'received'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-sky-100 text-sky-700'
            }`}
          >
            {STATUS_LABEL[escrow.status] || escrow.status}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-2 text-sm">
          <span className="font-semibold text-slate-600">
            {escrow.quantity} {escrow.unit} × {formatSum(escrow.unitPrice)}
          </span>
          <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
            {formatSum(escrow.amount)}
          </span>
        </div>
        <p className="mt-1 text-xs font-medium text-slate-500">
          Bitim ID: {escrow.escrowId}
        </p>
      </div>

      {/* 3 bosqichli holat chizig'i */}
      {cancelled ? (
        <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <XCircle size={19} className="mt-0.5 shrink-0" />
          <span>Bitim bekor qilindi. Muzlatilgan to'lov xaridorga qaytariladi.</span>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const reached = index <= currentIndex;
            const current = index === currentIndex && escrow.status !== 'received';
            return (
              <div key={step.key} className="relative flex flex-col items-center text-center">
                {index > 0 && (
                  <span
                    className={`absolute right-1/2 top-4 z-0 h-1 w-full -translate-y-1/2 rounded-full ${
                      reached ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 grid h-9 w-9 place-items-center rounded-full border-2 transition ${
                    reached
                      ? 'border-emerald-500 bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                      : 'border-slate-200 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500'
                  } ${current ? 'scale-110 animate-pulse' : ''}`}
                >
                  <Icon size={18} />
                </span>
                <p
                  className={`mt-1.5 text-xs font-extrabold leading-tight ${
                    reached ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </p>
                <p className="mt-0.5 hidden text-[11px] font-medium text-slate-500 sm:block">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Amallar */}
      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      {escrow.status === 'received' && (
        <p className="flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          <ShieldCheck size={19} className="mt-0.5 shrink-0" />
          Bitim muvaffaqiyatli yakunlandi. To'lov sotuvchiga o'tkazildi.
        </p>
      )}

      {escrow.status === 'payment_frozen' && isSeller && (
        <button
          type="button"
          onClick={() => updateStatus('in_transit')}
          disabled={Boolean(busy)}
          className="btn-primary w-full"
        >
          {busy === 'in_transit' ? (
            <Loader size={19} className="animate-spin" />
          ) : (
            <Truck size={19} />
          )}
          Mahsulotni yo'lga chiqardim
        </button>
      )}

      {escrow.status === 'payment_frozen' && isBuyer && (
        <p className="rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
          To'lov muzlatildi. Sotuvchi mahsulotni yo'lga chiqarishini kuting. Mahsulotni
          qo'lga olgach, "Qabul qilindim" tugmasini bosing.
        </p>
      )}

      {escrow.status === 'in_transit' && isBuyer && (
        <button
          type="button"
          onClick={() => updateStatus('received')}
          disabled={Boolean(busy)}
          className="btn-primary w-full"
        >
          {busy === 'received' ? (
            <Loader size={19} className="animate-spin" />
          ) : (
            <CheckCircle2 size={19} />
          )}
          Mahsulotni qabul qildim
        </button>
      )}

      {escrow.status === 'in_transit' && isSeller && (
        <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          Mahsulot yo'lda. Xaridor qabul qilishini kutmoqda.
        </p>
      )}

      {escrow.status === 'payment_frozen' && (isBuyer || isSeller) && (
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Bitimni bekor qilmoqchimisiz? To\'lov xaridorga qaytariladi.')) {
              updateStatus('cancelled');
            }
          }}
          disabled={Boolean(busy)}
          className="btn-danger w-full"
        >
          {busy === 'cancelled' ? <Loader size={18} className="animate-spin" /> : <XCircle size={18} />}
          Bitimni bekor qilish
        </button>
      )}

      {/* Holatlar tarixi */}
      {showHistory && escrow.history?.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-extrabold text-slate-700">Bitim tarixi</p>
          <ol className="space-y-2 border-l-2 border-emerald-100 pl-4 dark:border-emerald-900">
            {[...escrow.history].reverse().map((item, index) => {
              const Icon = HISTORY_ICONS[item.status] || ShieldCheck;
              return (
                <li key={`${item.status}-${index}`} className="relative">
                  <span className="absolute -left-[25px] top-0.5 grid h-4 w-4 place-items-center rounded-full bg-emerald-500 text-white">
                    <Icon size={11} />
                  </span>
                  <p className="text-sm font-bold text-slate-800">
                    {STATUS_LABEL[item.status] || item.status}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    {formatDate(item.at)} {item.at ? new Date(item.at).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }) : ''}
                  </p>
                  {item.note && <p className="mt-0.5 text-xs text-slate-600">{item.note}</p>}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
