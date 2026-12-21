// ============================================================
// ESCROW MODAL — E'lon uchun "Xavfsiz bitim orqali sotib olish"
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShoppingCart, Loader, AlertTriangle, ArrowRight } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from './Modal';
import EscrowTracker from './EscrowTracker';
import { formatSum, formatNumber } from '../utils/format';

export default function EscrowModal({ listing, open, onClose }) {
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [escrow, setEscrow] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setQuantity(1);
      setEscrow(null);
      setError('');
    }
  }, [open, listing?._id]);

  if (!listing) return null;

  const sellerId = listing.seller?._id || listing.seller;
  const isOwner = user && sellerId === user._id;
  const qty = Math.min(Math.max(Number(quantity) || 0, 0), Number(listing.quantity) || 0);
  const total = qty * Number(listing.price || 0);

  const createEscrow = async (e) => {
    e.preventDefault();
    setError('');
    if (qty < 1) {
      setError("Miqdorni to'g'ri kiriting");
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/escrow', {
        listingId: listing._id,
        quantity: qty,
      });
      setEscrow(data.escrow);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Xavfsiz bitim">
      <div className="space-y-4">
        {!user ? (
          <div className="space-y-3 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
              <ShieldCheck size={28} />
            </span>
            <p className="text-base font-semibold text-slate-700">
              Xavfsiz bitim ochish uchun tizimga kiring.
            </p>
            <Link to="/auth" className="btn-primary w-full" onClick={onClose}>
              Tizimga kirish
            </Link>
          </div>
        ) : isOwner ? (
          <p className="rounded-2xl bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-800">
            Bu sizning e'loningiz. Xavfsiz bitimni faqat xaridor ochadi.
          </p>
        ) : escrow ? (
          <>
            <div className="flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
              <ShieldCheck size={19} className="mt-0.5 shrink-0" />
              Bitim ochildi. To'lov xavfsiz hisobda muzlatildi. Mahsulotni qabul
              qilganingizdan keyin to'lov sotuvchiga o'tadi.
            </div>
            <EscrowTracker
              escrow={escrow}
              user={user}
              onUpdated={(updated) => setEscrow(updated)}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <Link to="/escrow" className="btn-secondary" onClick={onClose}>
                Barcha bitimlarim <ArrowRight size={18} />
              </Link>
              <button type="button" onClick={onClose} className="btn-primary">
                Yopish
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={createEscrow} className="space-y-4">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-base font-extrabold text-slate-900 break-words">
                {listing.title}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-600">
                {formatSum(listing.price)} / {listing.unit} · {formatNumber(listing.quantity)}{' '}
                {listing.unit} mavjud
              </p>
            </div>

            <div>
              <label className="label" htmlFor="escrow-qty">
                Sotib olmoqchi bo'lgan miqdoringiz ({listing.unit})
              </label>
              <input
                id="escrow-qty"
                type="number"
                min="1"
                max={listing.quantity}
                step="1"
                className="input"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-between rounded-2xl border-2 border-emerald-200 bg-white px-4 py-3">
              <span className="text-sm font-bold text-slate-600">Jami to'lov</span>
              <span className="text-xl font-extrabold text-emerald-700">{formatSum(total)}</span>
            </div>

            {error && (
              <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                <AlertTriangle size={17} className="mt-0.5 shrink-0" /> {error}
              </p>
            )}

            <ul className="space-y-1.5 text-sm text-slate-600">
              <li>• To'lov xaridor tomonidan muzlatiladi.</li>
              <li>• Sotuvchi mahsulotni yo'lga chiqaradi.</li>
              <li>• Xaridor qabul qilgach, to'lov sotuvchiga o'tkaziladi.</li>
            </ul>

            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? (
                <Loader size={19} className="animate-spin" />
              ) : (
                <ShoppingCart size={19} />
              )}
              Xavfsiz bitimni boshlash
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}
