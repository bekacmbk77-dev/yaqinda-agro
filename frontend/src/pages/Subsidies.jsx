// ============================================================
// AGRO-KREDIT VA DAVLAT SUBSIDIYALARI MARKAZI
// Imtiyozli dasturlar ro'yxati va interaktiv kredit kalkulyatori
// ============================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Landmark,
  Calculator,
  Percent,
  CalendarDays,
  Wallet,
  Info,
  ArrowRight,
  CheckCircle2,
  Loader,
  AlertTriangle,
  PiggyBank,
  Briefcase,
} from 'lucide-react';
import api, { getApiError } from '../api/client';
import { formatSum, todayInput } from '../utils/format';

const CATEGORY_STYLES = {
  Kredit: 'bg-sky-100 text-sky-700',
  Subsidiya: 'bg-emerald-100 text-emerald-700',
  Grant: 'bg-amber-100 text-amber-800',
};

const fmtMonths = (months) => {
  const m = Number(months) || 0;
  if (m % 12 === 0) return `${m / 12} yil`;
  return `${m} oy`;
};

export default function Subsidies() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedId, setSelectedId] = useState('');
  const [amount, setAmount] = useState(100000000);
  const [term, setTerm] = useState(60);
  const [rate, setRate] = useState(14);
  const [grace, setGrace] = useState(12);
  const [showAll, setShowAll] = useState(false);
  const calcRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/subsidies');
        const list = data.programs || [];
        setPrograms(list);
        if (list.length > 0) {
          setSelectedId(list[0].id);
          setAmount(list[0].maxAmount);
          setTerm(list[0].maxTermMonths);
          setRate(list[0].annualRate);
          setGrace(list[0].graceMonths);
        }
      } catch (err) {
        setError(getApiError(err));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectProgram = (program, scroll = false) => {
    setSelectedId(program.id);
    setAmount(program.maxAmount);
    setTerm(program.maxTermMonths);
    setRate(program.annualRate);
    setGrace(program.graceMonths);
    setShowAll(false);
    if (scroll) {
      setTimeout(() => calcRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    }
  };

  const calc = useMemo(() => {
    const principal = Math.max(0, Number(amount) || 0);
    const totalMonths = Math.min(Math.max(Math.round(Number(term) || 1), 1), 240);
    const annualRate = Math.min(Math.max(Number(rate) || 0, 0), 100);
    const graceMonths = Math.min(Math.max(Math.round(Number(grace) || 0), 0), totalMonths - 1);
    const payMonths = totalMonths - graceMonths;
    const r = annualRate / 100 / 12;

    const monthly =
      r === 0 ? principal / payMonths : (principal * r) / (1 - Math.pow(1 + r, -payMonths));

    const schedule = [];
    let balance = principal;
    for (let m = 1; m <= graceMonths; m += 1) {
      schedule.push({
        month: m,
        payment: 0,
        principalPart: 0,
        interest: 0,
        balance,
        grace: true,
      });
    }
    let totalPaid = 0;
    let totalInterest = 0;
    for (let i = 1; i <= payMonths; i += 1) {
      const interest = balance * r;
      let principalPart = monthly - interest;
      if (i === payMonths) principalPart = balance;
      const payment = principalPart + interest;
      balance = Math.max(0, balance - principalPart);
      totalPaid += payment;
      totalInterest += interest;
      schedule.push({
        month: graceMonths + i,
        payment,
        principalPart,
        interest,
        balance,
        grace: false,
      });
    }

    return {
      principal,
      totalMonths,
      graceMonths,
      payMonths,
      annualRate,
      monthly,
      totalPaid,
      totalInterest,
      schedule,
    };
  }, [amount, term, rate, grace]);

  const visibleSchedule = showAll ? calc.schedule : calc.schedule.slice(0, 12);
  const activeProgram = programs.find((p) => p.id === selectedId);

  return (
    <div className="page-enter space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <Landmark size={27} className="text-emerald-600" />
          Agro-Kredit va Subsidiyalar Markazi
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Fermerlar uchun imtiyozli kredit, subsidiya va grant dasturlari hamda oylik to'lov
          kalkulyatori
        </p>
      </div>

      {error && (
        <p className="flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      {/* Kredit kalkulyatori */}
      <div ref={calcRef} className="card scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20">
              <Calculator size={21} />
            </span>
            Kredit Kalkulyatori
          </h2>
          <span className="badge bg-emerald-50 text-emerald-700">
            <PiggyBank size={14} className="mr-1" /> Oylik to'lov grafigi
          </span>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Kiritishlar */}
          <div className="space-y-3.5">
            <div>
              <label className="label" htmlFor="sub-program">
                Dastur tanlash
              </label>
              <select
                id="sub-program"
                className="input"
                value={selectedId}
                onChange={(e) => {
                  const found = programs.find((p) => p.id === e.target.value);
                  if (found) selectProgram(found);
                }}
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {activeProgram && (
                <p className="mt-1.5 text-xs font-medium text-slate-500">
                  {activeProgram.provider} · {fmtMonths(activeProgram.minTermMonths)} –{' '}
                  {fmtMonths(activeProgram.maxTermMonths)} · yillik {activeProgram.annualRate}%
                </p>
              )}
            </div>

            <div>
              <label className="label" htmlFor="sub-amount">
                Kredit summasi (so'm)
              </label>
              <input
                id="sub-amount"
                type="number"
                min="0"
                step="1000000"
                className="input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <p className="mt-1 text-sm font-bold text-emerald-700">{formatSum(calc.principal)}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label text-sm" htmlFor="sub-term">
                  Muddat (oy)
                </label>
                <input
                  id="sub-term"
                  type="number"
                  min="1"
                  max="240"
                  step="1"
                  className="input"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                />
              </div>
              <div>
                <label className="label text-sm" htmlFor="sub-rate">
                  Yillik foiz %
                </label>
                <input
                  id="sub-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  className="input"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                />
              </div>
              <div>
                <label className="label text-sm" htmlFor="sub-grace">
                  Imtiyozli oy
                </label>
                <input
                  id="sub-grace"
                  type="number"
                  min="0"
                  max={Math.max(0, (Number(term) || 1) - 1)}
                  step="1"
                  className="input"
                  value={grace}
                  onChange={(e) => setGrace(e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/40">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-800 dark:text-amber-200">
                <Percent size={14} /> Hisob natijasi
              </p>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-[11px] font-bold text-amber-800/80 dark:text-amber-300/80">
                    Oylik to'lov
                  </p>
                  <p className="text-xl font-extrabold text-amber-950 dark:text-amber-100">
                    {formatSum(Math.round(calc.monthly))}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold text-amber-800/80 dark:text-amber-300/80">
                    Jami foiz
                  </p>
                  <p className="text-xl font-extrabold text-amber-950 dark:text-amber-100">
                    {formatSum(Math.round(calc.totalInterest))}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-amber-200 pt-2 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:text-amber-200">
                <span>
                  Jami to'lov ({calc.totalMonths} oy, {calc.graceMonths} oy imtiyozli)
                </span>
                <span className="font-extrabold">{formatSum(Math.round(calc.totalPaid))}</span>
              </div>
            </div>
          </div>

          {/* To'lov grafigi */}
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <CalendarDays size={17} className="text-emerald-600" /> Oylik to'lov grafigi
              </p>
              <span className="text-xs font-medium text-slate-500">
                {calc.graceMonths > 0 ? `1–${calc.graceMonths}-oy imtiyozli` : 'Imtiyozsiz'}
              </span>
            </div>

            <div className="mt-2 overflow-hidden rounded-2xl border border-emerald-100 dark:border-emerald-900">
              <div className="max-h-[330px] overflow-y-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="sticky top-0 bg-emerald-50 text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200">
                    <tr>
                      <th className="px-3 py-2.5">Oy</th>
                      <th className="px-3 py-2.5 text-right">To'lov</th>
                      <th className="hidden px-3 py-2.5 text-right sm:table-cell">Asosiy qarz</th>
                      <th className="hidden px-3 py-2.5 text-right sm:table-cell">Foiz</th>
                      <th className="px-3 py-2.5 text-right">Qoldiq</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSchedule.map((row) => (
                      <tr
                        key={row.month}
                        className={`border-t border-emerald-50 transition hover:bg-emerald-50/60 dark:border-emerald-950 ${
                          row.grace ? 'bg-amber-50/60 dark:bg-amber-950/20' : ''
                        }`}
                      >
                        <td className="px-3 py-2 font-bold text-slate-700">
                          {row.month}
                          {row.grace && (
                            <span className="ml-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-800">
                              imtiyoz
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-right font-extrabold text-slate-900">
                          {row.grace ? '0' : formatSum(Math.round(row.payment))}
                        </td>
                        <td className="hidden px-3 py-2 text-right font-medium text-slate-600 sm:table-cell">
                          {row.grace ? '—' : formatSum(Math.round(row.principalPart))}
                        </td>
                        <td className="hidden px-3 py-2 text-right font-medium text-rose-600 sm:table-cell">
                          {row.grace ? '—' : formatSum(Math.round(row.interest))}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-emerald-700">
                          {formatSum(Math.round(row.balance))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {calc.schedule.length > 12 && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="mt-2 inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-emerald-50 px-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300"
              >
                {showAll
                  ? 'Faqat birinchi 12 oyni ko\'rsatish'
                  : `Barcha ${calc.schedule.length} oylik grafikni ko'rsatish`}
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500 dark:bg-slate-900/60">
          <Info size={16} className="mt-0.5 shrink-0" />
          Kalkulyator natijalari taxminiy ma'lumot uchun. Yakuniy shartlar bank yoki dastur
          operatori tomonidan tasdiqlanadi. Bugungi sana: {todayInput().split('-').reverse().join('.')}.
        </p>
      </div>

      {/* Dasturlar ro'yxati */}
      <div>
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
          <Briefcase size={22} className="text-emerald-600" /> Mavjud dasturlar
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Dastur kartochkasidagi tugma orqali summa va shartlarni kalkulyatorga o'tkazing.
        </p>
      </div>

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Dasturlar yuklanmoqda...
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {programs.map((p) => {
            const isActive = p.id === selectedId;
            return (
              <div
                key={p.id}
                className={`card space-y-3 ${isActive ? 'ring-2 ring-emerald-500' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-slate-900">{p.name}</h3>
                  <span className={`badge shrink-0 ${CATEGORY_STYLES[p.category] || 'bg-emerald-100 text-emerald-700'}`}>
                    {p.category}
                  </span>
                </div>
                <p className="text-sm font-semibold text-emerald-700">{p.provider}</p>
                <p className="text-sm text-slate-600">{p.description}</p>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-950/40">
                    <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">Summa</p>
                    <p className="font-extrabold text-slate-900">
                      {formatSum(p.minAmount)} – {formatSum(p.maxAmount)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-950/40">
                    <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      Muddat
                    </p>
                    <p className="font-extrabold text-slate-900">
                      {fmtMonths(p.minTermMonths)} – {fmtMonths(p.maxTermMonths)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-sky-50 px-3 py-2 dark:bg-sky-950/40">
                    <p className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                      Yillik foiz
                    </p>
                    <p className="font-extrabold text-slate-900">{p.annualRate}%</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 px-3 py-2 dark:bg-amber-950/40">
                    <p className="text-[11px] font-bold text-amber-800 dark:text-amber-200">
                      Imtiyozli davr
                    </p>
                    <p className="font-extrabold text-slate-900">{fmtMonths(p.graceMonths)}</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {p.requirements.map((req) => (
                    <p key={req} className="flex items-start gap-1.5 text-xs font-medium text-slate-600">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-emerald-600" /> {req}
                    </p>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-emerald-50 pt-3 text-xs font-semibold text-slate-500 dark:border-emerald-950">
                  <span>Qabul muddati: {p.deadline}</span>
                </div>

                <button
                  type="button"
                  onClick={() => selectProgram(p, true)}
                  className={isActive ? 'btn-secondary w-full' : 'btn-primary w-full'}
                >
                  {isActive ? 'Kalkulyatorda tanlangan' : 'Kalkulyatorda hisoblash'}
                  <ArrowRight size={18} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <p className="flex items-start gap-2 rounded-2xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
        <Wallet size={18} className="mt-0.5 shrink-0" />
        Dasturlar shartlari va muddatlari har yili o'zgarishi mumkin. Ariza berishdan oldin
        bank yoki tegishli idoradan aniq ma'lumot oling.
      </p>
    </div>
  );
}
