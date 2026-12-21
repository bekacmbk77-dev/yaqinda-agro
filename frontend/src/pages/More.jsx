// ============================================================
// KO'PROQ — Barcha startap funksiyalariga yo'naltiruvchi markaz
// ============================================================
import { Link } from 'react-router-dom';
import AdminContactButton from '../components/AdminContactButton';
import {
  BarChart3,
  TreePine,
  Tractor,
  Bug,
  MessagesSquare,
  Scale,
  QrCode,
  Map,
  Landmark,
  Gavel,
  Snowflake,
  Sprout,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  User,
  Newspaper,
  Globe,
  Wrench,
} from 'lucide-react';

const LINKS = [
  {
    to: '/profile',
    title: 'Profil va sozlamalar',
    desc: 'Telegram bildirishnomalar va shaxsiy ma\'lumotlar',
    icon: User,
    tone: 'bg-sky-100 text-sky-700',
  },
  {
    to: '/passport',
    title: "Ko'chat Pasporti",
    desc: 'QR-kodli raqamli sertifikat yaratish va yuklab olish',
    icon: QrCode,
    tone: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/field-mapper',
    title: 'Dala Maydoni O\'lchagich',
    desc: "Yer maydonini sotix/gektarda hisoblash va ko'chat soni",
    icon: Map,
    tone: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/subsidies',
    title: 'Kredit va Subsidiyalar',
    desc: 'Imtiyozli dasturlar va oylik to\'lov kalkulyatori',
    icon: Landmark,
    tone: 'bg-sky-100 text-sky-700',
  },
  {
    to: '/auctions',
    title: 'Onlayn Auksion',
    desc: 'Jonli savdo va countdown taymeri',
    icon: Gavel,
    tone: 'bg-amber-100 text-amber-700',
  },
  {
    to: '/cold-storage',
    title: 'Muzlatkichli Omborlar',
    desc: 'Sovutkich ombor katalogi va ijarasi',
    icon: Snowflake,
    tone: 'bg-cyan-100 text-cyan-700',
  },
  {
    to: '/soil-guide',
    title: 'Tuproq Tahlilchisi',
    desc: 'Hudud tuprog\'i va 95%+ mos daraxt turlari',
    icon: Sprout,
    tone: 'bg-lime-100 text-lime-700',
  },
  {
    to: '/academy',
    title: 'Agro-Akademiya',
    desc: 'Qo\'llanmalar, video-darslar va sertifikat',
    icon: GraduationCap,
    tone: 'bg-purple-100 text-purple-700',
  },
  {
    to: '/escrow',
    title: 'Xavfsiz Savdo',
    desc: 'Escrow kafolat tizimi va bitim kuzatuvi',
    icon: ShieldCheck,
    tone: 'bg-rose-100 text-rose-700',
  },
  {
    to: '/news',
    title: 'Agro-Yangiliklar',
    desc: 'Yangiliklar va subsidiyalar blogi',
    icon: Newspaper,
    tone: 'bg-sky-100 text-sky-700',
  },
  {
    to: '/exporters',
    title: 'Eksportchilar Tarmog\'i',
    desc: 'Ulgurji xaridorlar va eksport',
    icon: Globe,
    tone: 'bg-indigo-100 text-indigo-700',
  },
  {
    to: '/specialists',
    title: 'Ustalar Katalogi',
    desc: 'Payvandchi va agronom ustalar',
    icon: Wrench,
    tone: 'bg-amber-100 text-amber-700',
  },
  {
    to: '/verified-nurseries',
    title: 'Sertifikatlangan Pitomniklar',
    desc: 'Top reyting va kafolat',
    icon: ShieldCheck,
    tone: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/prices',
    title: 'Bozor Narxlari Indeksi',
    desc: "Mahsulotlarning o'rtacha narxlari va o'zgarish foizi",
    icon: BarChart3,
    tone: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/green',
    title: 'Yashil Makon',
    desc: "Ekilgan daraxtlar hisoblagichi va Top-10 bog'bonlar",
    icon: TreePine,
    tone: 'bg-emerald-100 text-emerald-700',
  },
  {
    to: '/services',
    title: 'Agro-Xizmatlar',
    desc: 'Traktor, kombayn, brigada va agronom ijarasi',
    icon: Tractor,
    tone: 'bg-amber-100 text-amber-700',
  },
  {
    to: '/diseases',
    title: 'Kasalliklar Ensiklopediyasi',
    desc: "Kasallik belgilari va davolash usullari",
    icon: Bug,
    tone: 'bg-rose-100 text-rose-700',
  },
  {
    to: '/community',
    title: 'Dehqonlar Maslahatxonasi',
    desc: 'Savol-javob forumi — tajriba almashish',
    icon: MessagesSquare,
    tone: 'bg-sky-100 text-sky-700',
  },
  {
    to: '/market',
    title: "E'lonlarni Taqqoslash",
    desc: "Bozorda 2-3 ta e'lonni tanlab yonma-yon taqqoslang",
    icon: Scale,
    tone: 'bg-purple-100 text-purple-700',
  },
];

export default function More() {
  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Barcha xizmatlar</h1>
        <p className="mt-1 text-base text-slate-600">
          Fermerlar uchun yangi super-funksiyalar va ekotizim modullari
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {LINKS.map((item) => (
          <Link key={item.to} to={item.to} className="card flex items-center gap-4">
            <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${item.tone}`}>
              <item.icon size={26} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold text-slate-900">{item.title}</span>
              <span className="mt-0.5 block text-sm text-slate-600">{item.desc}</span>
            </span>
            <ArrowRight size={20} className="shrink-0 text-slate-400" />
          </Link>
        ))}
      </div>

      {/* Yordam va aloqa */}
      <div className="card space-y-3">
        <h2 className="text-lg font-extrabold text-slate-900">Yordam va aloqa</h2>
        <p className="text-sm text-slate-600">
          Texnik yordam, VIP/TOP e'lon yoki boshqa savollar uchun Super Admin bilan bog'laning.
        </p>
        <AdminContactButton />
      </div>
    </div>
  );
}
