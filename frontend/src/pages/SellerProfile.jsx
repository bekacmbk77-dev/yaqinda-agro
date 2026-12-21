// ============================================================
// SOTUVCHI PROFILI — /seller/:id
// E'lonlari, viloyati, ro'yxatdan o'tgan sanasi, nishoni va reytingi
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  MapPin,
  Phone,
  Star,
  Store,
  TreePine,
  User as UserIcon,
} from 'lucide-react';
import api, { getApiError, getImageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatNumber, formatSum, normalizePhone } from '../utils/format';

const DEFAULT_IMAGE = '/default-kochat.jpg';

function Stars({ value, size = 18 }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Math.round(value) ? 'fill-current' : 'opacity-30'} />
      ))}
    </span>
  );
}

export default function SellerProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data: res } = await api.get(`/sellers/${id}`);
      setData(res);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const submitReview = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice('');
    try {
      await api.post(`/sellers/${id}/reviews`, { rating, comment });
      setComment('');
      setRating(5);
      setNotice('Bahoyingiz saqlandi. Rahmat!');
      await load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="card text-center text-base text-slate-500">Yuklanmoqda...</div>;
  }
  if (error && !data) {
    return <div className="card text-center text-base text-red-600">{error}</div>;
  }
  if (!data) return null;

  const { seller, listings, reviews, rating: ratingInfo } = data;
  const callNumber = normalizePhone(seller.phone);
  const isSelf = user?._id === seller._id;

  return (
    <div className="page-enter space-y-5">
      <Link to="/market" className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
        <ArrowLeft size={18} /> Bozorga qaytish
      </Link>

      <div className="card space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-3xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
            <UserIcon size={30} />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-extrabold text-slate-900">
              {seller.fullName || 'Sotuvchi'}
              {seller.verified && (
                <span className="badge bg-emerald-100 text-emerald-700">
                  <BadgeCheck size={15} className="mr-1" /> Tasdiqlangan Fermer ✅
                </span>
              )}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin size={14} /> {seller.region}, {seller.district}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={14} /> Ro'yxatdan o'tgan: {formatDate(seller.createdAt)}
              </span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Stars value={ratingInfo.avg} />
              <span className="text-sm font-bold text-slate-700">
                {ratingInfo.count > 0 ? `${ratingInfo.avg} / 5` : 'Hali baho yo\'q'}
              </span>
              <span className="text-sm text-slate-500">({ratingInfo.count} ta baho)</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-emerald-50 p-3">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
              <Store size={16} /> Faol e'lonlar
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{formatNumber(listings.length)}</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-3">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
              <TreePine size={16} /> Ekkan daraxtlari
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {formatNumber(seller.treesPlanted || 0)}
            </p>
          </div>
        </div>

        {callNumber && (
          <a
            href={`tel:${callNumber}`}
            className="btn-primary w-full"
          >
            <Phone size={20} /> Qo'ng'iroq qilish · {callNumber}
          </a>
        )}
      </div>

      {/* E'lonlari */}
      <div>
        <h2 className="mb-3 text-xl font-extrabold text-slate-900">Sotuvchining e'lonlari</h2>
        {listings.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">Hozircha faol e'lonlar yo'q</div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {listings.map((l) => (
              <Link
                key={l._id}
                to="/market"
                className={`overflow-hidden ${l.isVip ? 'vip-card' : 'card'} block`}
              >
                <div className="relative mb-3 h-36 w-full overflow-hidden rounded-2xl bg-emerald-50">
                  <img
                    src={l.image ? getImageUrl(l.image) : DEFAULT_IMAGE}
                    alt={l.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith(DEFAULT_IMAGE)) e.currentTarget.src = DEFAULT_IMAGE;
                    }}
                  />
                </div>
                <h3 className="text-base font-extrabold text-slate-900 break-words">{l.title}</h3>
                <p className="mt-1 text-lg font-extrabold text-emerald-700">
                  {formatSum(l.price)}
                  <span className="text-sm font-semibold text-slate-500"> / {l.unit}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {l.region}, {l.district}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Baholar va izohlar */}
      <div className="card space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">
          Xaridorlar baholari ({reviews.length})
        </h2>

        {!isSelf && (
          <form onSubmit={submitReview} className="space-y-3 rounded-2xl bg-emerald-50 p-3">
            <p className="text-sm font-bold text-slate-700">Baholash va izoh qoldirish</p>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`${n} yulduz`}
                  className="p-1 text-amber-500 transition active:scale-90"
                >
                  <Star size={28} className={n <= rating ? 'fill-current' : 'opacity-30'} />
                </button>
              ))}
            </div>
            <textarea
              className="input"
              rows={2}
              placeholder="Tajribangizni yozing..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {notice && <p className="text-sm font-semibold text-emerald-700">{notice}</p>}
            {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving ? 'Saqlanmoqda...' : 'Bahoni yuborish'}
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <p className="text-center text-sm text-slate-500">Hali izohlar yo'q. Birinchi bo'ling!</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-2xl border border-emerald-100 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    {r.author?.fullName || 'Xaridor'}
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      · {[r.author?.region, r.author?.district].filter(Boolean).join(', ')}
                    </span>
                  </p>
                  <Stars value={r.rating} size={15} />
                </div>
                {r.comment && <p className="mt-1.5 text-sm text-slate-600 break-words">{r.comment}</p>}
                <p className="mt-1 text-xs text-slate-400">{formatDate(r.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
