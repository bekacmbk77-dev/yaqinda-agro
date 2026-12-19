// ============================================================
// KO'PROQ — Barcha startap funksiyalariga yo'naltiruvchi markaz
// ============================================================
import { Link } from 'react-router-dom';
import {
  BarChart3,
  TreePine,
  Tractor,
  Bug,
  MessagesSquare,
  Scale,
  ArrowRight,
} from 'lucide-react';

const LINKS = [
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
    tone: 'bg-green-100 text-green-700',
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
        <p className="mt-1 text-base text-slate-600">Fermerlar uchun yangi super-funksiyalar</p>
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
    </div>
  );
}
