// ============================================================
// ECOSYSTEM SHOWCASE — "AgroTech Ekotizim — Barcha Xizmatlar"
// Dashboard va Market sahifalarida qayta ishlatiladigan vitrina.
// ============================================================
import { Link } from 'react-router-dom';
import {
  QrCode,
  Map,
  Landmark,
  Gavel,
  Snowflake,
  Sprout,
  GraduationCap,
  ShieldCheck,
  Newspaper,
  Globe,
  Wrench,
  Sparkles,
  Wallet,
  Truck,
} from 'lucide-react';

const ECOSYSTEM_MODULES = [
  { to: '/passport', title: "Ko'chat Pasporti", desc: 'QR-kodli raqamli sertifikat', icon: QrCode, tone: 'bg-emerald-100 text-emerald-700' },
  { to: '/field-mapper', title: "Dala Maydoni O'lchagich", desc: "Yer maydoni va ko'chat soni", icon: Map, tone: 'bg-emerald-100 text-emerald-700' },
  { to: '/subsidies', title: 'Kredit va Subsidiyalar', desc: 'Imtiyozli dasturlar va kalkulyator', icon: Landmark, tone: 'bg-sky-100 text-sky-700' },
  { to: '/auctions', title: 'Onlayn Auksion', desc: 'Jonli savdo va taymer', icon: Gavel, tone: 'bg-amber-100 text-amber-700' },
  { to: '/cold-storage', title: 'Muzlatkichli Omborlar', desc: 'Sovutkich ijarasi katalogi', icon: Snowflake, tone: 'bg-cyan-100 text-cyan-700' },
  { to: '/soil-guide', title: 'Tuproq Tahlilchisi', desc: "Hudud va 95%+ mos daraxtlar", icon: Sprout, tone: 'bg-lime-100 text-lime-700' },
  { to: '/academy', title: 'Agro-Akademiya', desc: "Qo'llanmalar, video va sertifikat", icon: GraduationCap, tone: 'bg-purple-100 text-purple-700' },
  { to: '/escrow', title: 'Xavfsiz Savdo', desc: 'Escrow kafolat tizimi', icon: ShieldCheck, tone: 'bg-rose-100 text-rose-700' },
  { to: '/news', title: 'Agro-Yangiliklar', desc: 'Yangiliklar va subsidiyalar', icon: Newspaper, tone: 'bg-sky-100 text-sky-700' },
  { to: '/exporters', title: "Eksportchilar Tarmog'i", desc: 'Ulgurji xaridorlar va eksport', icon: Globe, tone: 'bg-indigo-100 text-indigo-700' },
  { to: '/specialists', title: 'Ustalar Katalogi', desc: 'Payvandchi va agronom ustalar', icon: Wrench, tone: 'bg-amber-100 text-amber-700' },
  { to: '/verified-nurseries', title: 'Sertifikatlangan Pitomniklar', desc: 'Top reyting va kafolat', icon: ShieldCheck, tone: 'bg-emerald-100 text-emerald-700' },
  { to: '/ai', title: 'AI Barg Doktori', desc: 'Barg kasalliklarini AI tahlili', icon: Sparkles, tone: 'bg-violet-100 text-violet-700' },
  { to: '/finance', title: 'Biznes-Reja', desc: 'Moliya va biznes hisob-kitobi', icon: Wallet, tone: 'bg-blue-100 text-blue-700' },
  { to: '/market', title: 'Tenderlar', desc: 'Davlat va xususiy tenderlar', icon: Gavel, tone: 'bg-amber-100 text-amber-700' },
  { to: '/market', title: 'Logistika', desc: "Yuk tashish va yetkazib berish", icon: Truck, tone: 'bg-orange-100 text-orange-700' },
];

export default function EcosystemShowcase() {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
          AgroTech Ekotizim — Barcha Xizmatlar
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Barcha imkoniyatlar bir joyda — bir bosishda oching
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {ECOSYSTEM_MODULES.map((m) => (
          <Link
            key={m.title + m.to}
            to={m.to}
            className="card flex flex-col gap-2 p-3 transition hover:shadow-md"
          >
            <span className={`grid h-11 w-11 place-items-center rounded-xl ${m.tone}`}>
              <m.icon size={22} />
            </span>
            <span className="text-sm font-extrabold text-slate-900 dark:text-white">{m.title}</span>
            <span className="text-xs text-slate-500 line-clamp-2 dark:text-slate-400">{m.desc}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
