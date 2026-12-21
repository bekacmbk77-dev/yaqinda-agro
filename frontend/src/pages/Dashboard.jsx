// ============================================================
// DASHBOARD — Boshqaruv paneli
// Umumiy kirim, umumiy chiqim, sof foyda va ko'chatlar soni.
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Sprout,
  PackagePlus,
  Store,
  NotebookPen,
  HandCoins,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatNumber, formatSum } from '../utils/format';
import { getRoleLabel } from '../constants/options';
import WeatherWidget from '../components/WeatherWidget';
import EcosystemShowcase from '../components/EcosystemShowcase';
import AnimatedNumber from '../components/AnimatedNumber';

// Katta ko'rsatkich kartochkasi
function StatCard({ title, value, sub, icon: Icon, tone = 'green' }) {
  const tones = {
    green: 'bg-green-600 text-white shadow-green-600/25',
    light: 'bg-white text-slate-900 border border-green-100',
    red: 'bg-red-500 text-white shadow-red-500/20',
    amber: 'bg-amber-500 text-white shadow-amber-500/20',
  };
  const isWhite = tone === 'light';

  return (
    <div className={`rounded-3xl p-5 shadow-md ${tones[tone]}`}>
      <div className="flex items-start justify-between gap-3">
        <p className={`text-base font-semibold ${isWhite ? 'text-slate-500' : 'text-white/85'}`}>
          {title}
        </p>
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${
            isWhite ? 'bg-green-50 text-green-700' : 'bg-white/20'
          }`}
        >
          <Icon size={24} />
        </span>
      </div>
      <p className="mt-2 text-2xl font-extrabold leading-tight sm:text-3xl">{value}</p>
      {sub && (
        <p className={`mt-1 text-sm ${isWhite ? 'text-slate-500' : 'text-white/80'}`}>{sub}</p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Ombor bo'limi faqat fermer va pitomnik uchun
  const canUseInventory = user.role !== 'xaridor';

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        // Moliya statistikasi hamma uchun kerak
        const requests = [api.get('/finance/stats')];
        // Ombor ma'lumotlari faqat fermer/pitomnik uchun
        if (canUseInventory) {
          requests.push(api.get('/inventory'));
        }

        const [statsRes, inventoryRes] = await Promise.all(requests);

        if (!active) return;
        setStats(statsRes.data.stats);
        setItems(inventoryRes?.data?.items || []);
      } catch (err) {
        if (active) setError(getApiError(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [canUseInventory]);

  // Ombordagi jami ko'chatlar soni va jami mahsulot turlari
  const kochatCount = items
    .filter((item) => item.type === 'kochat')
    .reduce((sum, item) => sum + (item.stock || 0), 0);

  const totalKochatValue = items
    .filter((item) => item.type === 'kochat')
    .reduce((sum, item) => sum + (item.totalValue || item.stock * item.price || 0), 0);

  const lowStockCount = items.filter((item) => item.isLowStock).length;

  const netProfit = stats?.netProfit || 0;

  return (
    <div className="space-y-5">
      {/* Salomlashish */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Salom, {user.fullName || user.phone}!
        </h1>
        <p className="mt-1 text-base text-slate-600">
          {getRoleLabel(user.role)} · {user.region}, {user.district}
        </p>
      </div>

      {/* Jonli ob-havo va agro-ogohlantirish */}
      <WeatherWidget defaultRegion={user.region} />

      {/* AgroTech Ekotizim — Barcha Xizmatlar vitrinasi */}
      <EcosystemShowcase />

      {/* Xato xabari */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Yuklanish holati */}
      {loading ? (
        <div className="card text-center text-base text-slate-500">Ma'lumotlar yuklanmoqda...</div>
      ) : (
        <>
          {/* Asosiy kartochkalar */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              title="Umumiy kirim"
              value={<AnimatedNumber value={stats?.totalIncome || 0} format={formatSum} />}
              icon={TrendingUp}
              tone="green"
            />
            <StatCard
              title="Umumiy chiqim"
              value={<AnimatedNumber value={stats?.totalExpense || 0} format={formatSum} />}
              icon={TrendingDown}
              tone="red"
            />
            <StatCard
              title="Sof foyda"
              value={<AnimatedNumber value={netProfit} format={formatSum} />}
              sub={netProfit < 0 ? 'Xarajat daromaddan ko\'p' : "Kirim minus chiqim"}
              icon={Wallet}
              tone={netProfit < 0 ? 'amber' : 'light'}
            />
            {canUseInventory ? (
              <StatCard
                title="Ombordagi ko'chatlar"
                value={<><AnimatedNumber value={kochatCount} format={(v) => formatNumber(Math.round(v))} /> dona</>}
                sub={`Qiymati: ${formatSum(totalKochatValue)}`}
                icon={Sprout}
                tone="light"
              />
            ) : (
              <StatCard
                title="Jami qarzlar"
                value={formatSum(stats?.debts?.total)}
                sub={`Bizga qarzdor: ${formatSum(stats?.debts?.receivable)}`}
                icon={HandCoins}
                tone="light"
              />
            )}
          </div>

          {/* Qarzlar va ogohlantirishlar */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="card flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-green-50 text-green-700">
                <HandCoins size={24} />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-500">Bizga qarzdorlar</p>
                <p className="text-xl font-extrabold text-green-700">
                  {formatSum(stats?.debts?.receivable)}
                </p>
              </div>
            </div>
            <div className="card flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600">
                <HandCoins size={24} />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-500">Bizning qarzimiz</p>
                <p className="text-xl font-extrabold text-amber-600">
                  {formatSum(stats?.debts?.payable)}
                </p>
              </div>
            </div>
          </div>

          {/* Kam qolgan mahsulotlar ogohlantirishi */}
          {canUseInventory && lowStockCount > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-base font-medium text-amber-800">
              Diqqat! {lowStockCount} ta mahsulot omborda kam qolgan. Omborni tekshiring.
            </div>
          )}
        </>
      )}

      {/* Tezkor tugmalar */}
      <div>
        <h2 className="mb-2 text-lg font-extrabold text-slate-900">Tezkor amallar</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {canUseInventory && (
            <Link to="/inventory" className="btn-secondary">
              <PackagePlus size={22} />
              Mahsulot qo'shish
            </Link>
          )}
          <Link to="/finance" className="btn-secondary">
            <NotebookPen size={22} />
            Yozuv qo'shish
          </Link>
          <Link to="/market" className="btn-secondary">
            <Store size={22} />
            Bozorni ko'rish
          </Link>
        </div>
      </div>
    </div>
  );
}
