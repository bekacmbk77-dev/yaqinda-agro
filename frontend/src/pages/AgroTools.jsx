// ============================================================
// AGRO-YORDAMCHI — Ko'chat/o'g'it kalkulyatori va 12 oylik kalendar
// ============================================================
import { useState } from 'react';
import {
  Calculator,
  CalendarDays,
  Sprout,
  Ruler,
  TreePine,
  Package,
  Sparkles,
} from 'lucide-react';
import { formatNumber } from '../utils/format';

// Daraxt turlari: oraliqlar (metr) va har bir ko'chatga o'g'it (kg)
const TREE_TYPES = [
  {
    value: 'olma',
    label: 'Olma',
    rowSpacing: 5,
    treeSpacing: 4,
    fertilizerPerTree: 20,
    note: "Qator orasi 5 m, ko'chat orasi 4 m",
  },
  {
    value: 'gilos',
    label: 'Gilos',
    rowSpacing: 5,
    treeSpacing: 4,
    fertilizerPerTree: 25,
    note: "Qator orasi 5 m, ko'chat orasi 4 m",
  },
  {
    value: 'uzum',
    label: 'Uzum',
    rowSpacing: 3,
    treeSpacing: 2,
    fertilizerPerTree: 8,
    note: "Qator orasi 3 m, tok orasi 2 m",
  },
  {
    value: 'terak',
    label: 'Terak',
    rowSpacing: 5,
    treeSpacing: 5,
    fertilizerPerTree: 15,
    note: "Qator orasi 5 m, ko'chat orasi 5 m",
  },
  {
    value: 'archa',
    label: 'Archa',
    rowSpacing: 2,
    treeSpacing: 2,
    fertilizerPerTree: 5,
    note: "Qator orasi 2 m, ko'chat orasi 2 m",
  },
];

// 12 oylik agro-kalendar
const CALENDAR = [
  {
    month: 'Yanvar',
    season: 'Qish',
    tone: 'bg-sky-50 border-sky-200 text-sky-800',
    tasks: [
      "Ko'chatlarni sovuqdan himoyalash, qishki sug'orishni to'xtatish",
      "Bog'larni qor bilan qoplash, kemiruvchilarga qarshi choralar",
      "Urug' va o'g'it zaxirasini rejalashtirish",
    ],
  },
  {
    month: 'Fevral',
    season: 'Qish',
    tone: 'bg-sky-50 border-sky-200 text-sky-800',
    tasks: [
      'Quruq va kasal shoxlarni butash (sanitar butash)',
      "Bog' atrofini tozalash, daraxt tanasini oqlash",
      "Issiqxonada ko'chat ekishga tayyorgarlik",
    ],
  },
  {
    month: 'Mart',
    season: 'Bahor',
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    tasks: [
      "Ko'chat ekish va ko'chirib o'tkazish (olma, gilos, terak)",
      "Birinchi azotli o'g'itlash va sug'orish",
      "Mevali daraxtlarni shakllantirish uchun kesish",
    ],
  },
  {
    month: 'Aprel',
    season: 'Bahor',
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    tasks: [
      "Kasallik va zararkunandalarga qarshi birinchi dori sepish",
      "Uzum tokini ko'tarish va bog'lash",
      "Ko'chatlarni muntazam sug'orish va begona o'tlardan tozalash",
    ],
  },
  {
    month: 'May',
    season: 'Bahor',
    tone: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    tasks: [
      "Gullash davrida o'g'itlash (fosfor va kaliy)",
      "Zararkunandalarni kuzatish, kerak bo'lsa dori sepish",
      "Sovuq tushishi mumkin bo'lgan kechalarda himoya qilish",
    ],
  },
  {
    month: 'Iyun',
    season: 'Yoz',
    tone: 'bg-amber-50 border-amber-200 text-amber-800',
    tasks: [
      "Sug'orishni kuchaytirish (ertalab yoki kechqurun)",
      "Mevali daraxtlar ostini mulch qilish",
      "Bog'larni shakllantirish va ortiqcha shoxlarni olib tashlash",
    ],
  },
  {
    month: 'Iyul',
    season: 'Yoz',
    tone: 'bg-amber-50 border-amber-200 text-amber-800',
    tasks: [
      "Issiqda ko'chatlarni soyadan himoyalash",
      "Uzum va mevali daraxtlarni kaliyli o'g'it bilan oziqlantirish",
      "Kasallik belgilari paydo bo'lsa dori sepish",
    ],
  },
  {
    month: 'Avgust',
    season: 'Yoz',
    tone: 'bg-amber-50 border-amber-200 text-amber-800',
    tasks: [
      "Hosilni yig'ib olish va saqlashga tayyorgarlik",
      "Sug'orishni bosqichma-bosqich kamaytirish",
      "Kuzgi ekish uchun tuproqni tayyorlash",
    ],
  },
  {
    month: 'Sentabr',
    season: 'Kuz',
    tone: 'bg-orange-50 border-orange-200 text-orange-800',
    tasks: [
      "Kuzgi ko'chat ekish boshlanishi (olma, gilos)",
      "Fosfor-kaliyli o'g'itlash",
      "Bog'ni tozalash, kasal barglarni yo'q qilish",
    ],
  },
  {
    month: 'Oktabr',
    season: 'Kuz',
    tone: 'bg-orange-50 border-orange-200 text-orange-800',
    tasks: [
      "Kuzgi sug'orish va ko'chatlarni qishga tayyorlash",
      "Daraxt tanasini oqlash va sovuqdan himoyalash",
      "Yangi ko'chatlar uchun chuqur qazish",
    ],
  },
  {
    month: 'Noyabr',
    season: 'Kuz',
    tone: 'bg-orange-50 border-orange-200 text-orange-800',
    tasks: [
      "Sanitar butash va shakllantirish ishlarini yakunlash",
      "Ko'chatlarni somon, barg yoki agrofibre bilan yopish",
      "Issiqxonalarni ta'mirlash va isitishni tekshirish",
    ],
  },
  {
    month: 'Dekabr',
    season: 'Qish',
    tone: 'bg-sky-50 border-sky-200 text-sky-800',
    tasks: [
      "Ko'chatlarni qishki dam olishga qo'yish",
      "Bog'ni qordan tozalash, qor qatlamini saqlash",
      "Keyingi yil uchun urug' va ko'chat rejasini tuzish",
    ],
  },
];

export default function AgroTools() {
  const [tab, setTab] = useState('calculator');

  // Kalkulyator holati
  const [area, setArea] = useState('10');
  const [areaUnit, setAreaUnit] = useState('sotix');
  const [tree, setTree] = useState('olma');

  const treeInfo = TREE_TYPES.find((t) => t.value === tree) || TREE_TYPES[0];
  const areaNumber = Number(area);
  const validArea = Number.isFinite(areaNumber) && areaNumber > 0;
  const areaM2 = validArea ? areaNumber * (areaUnit === 'gektar' ? 10000 : 100) : 0;
  const spotSize = treeInfo.rowSpacing * treeInfo.treeSpacing;
  const treeCount = validArea ? Math.floor(areaM2 / spotSize) : 0;
  const fertilizerKg = treeCount * treeInfo.fertilizerPerTree;

  const currentMonth = new Date().getMonth();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <Sparkles size={26} className="text-emerald-600" />
          Agro-Yordamchi
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Ekish hisob-kitobi va mavsumiy ishlar kalendari
        </p>
      </div>

      {/* Tab tanlash */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => setTab('calculator')}
          className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition sm:text-base ${
            tab === 'calculator'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'text-slate-600 hover:bg-emerald-50'
          }`}
        >
          <Calculator size={20} />
          Ko'chat kalkulyatori
        </button>
        <button
          type="button"
          onClick={() => setTab('calendar')}
          className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition sm:text-base ${
            tab === 'calendar'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
              : 'text-slate-600 hover:bg-emerald-50'
          }`}
        >
          <CalendarDays size={20} />
          Agro-kalendar
        </button>
      </div>

      {tab === 'calculator' && (
        <div className="space-y-4">
          <div className="card space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Ko'chat va o'g'it kalkulyatori
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="area">
                  Yer maydoni
                </label>
                <input
                  id="area"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  className="input"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="areaUnit">
                  O'lchov birligi
                </label>
                <select
                  id="areaUnit"
                  className="input"
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value)}
                >
                  <option value="sotix">Sotix (1 sotix = 100 m²)</option>
                  <option value="gektar">Gektar (1 ga = 100 sotix)</option>
                </select>
              </div>
            </div>

            <div>
              <span className="label">Daraxt turi</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {TREE_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTree(t.value)}
                    className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2 text-sm font-bold transition ${
                      tree === t.value
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-emerald-100 bg-white text-slate-600 hover:border-emerald-300'
                    }`}
                  >
                    <Sprout size={20} />
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-500">{treeInfo.note}</p>
            </div>
          </div>

          {/* Natijalar */}
          {validArea ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-emerald-600 p-4 text-white shadow-md shadow-emerald-600/20">
                <div className="flex items-center gap-2 text-emerald-50">
                  <Ruler size={20} />
                  <p className="text-sm font-semibold">Ekish oralig'i</p>
                </div>
                <p className="mt-2 text-2xl font-extrabold">
                  {treeInfo.treeSpacing} × {treeInfo.rowSpacing} m
                </p>
                <p className="mt-1 text-xs text-emerald-50">ko'chat orasi × qator orasi</p>
              </div>
              <div className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-emerald-700">
                  <TreePine size={20} />
                  <p className="text-sm font-semibold text-slate-500">Jami ko'chat</p>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {formatNumber(treeCount)} ta
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {formatNumber(areaM2)} m² maydonga
                </p>
              </div>
              <div className="rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-amber-600">
                  <Package size={20} />
                  <p className="text-sm font-semibold text-slate-500">O'g'it sarfi</p>
                </div>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">
                  {formatNumber(Math.round(fertilizerKg * 10) / 10)} kg
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  har bir ko'chatga {treeInfo.fertilizerPerTree} kg
                </p>
              </div>
            </div>
          ) : (
            <div className="card text-center text-sm text-slate-500">
              Maydonni noldan katta son bilan kiriting
            </div>
          )}

          <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-slate-600">
            Hisob: maydon (m²) ÷ (ko'chat orasi × qator orasi) = ko'chatlar soni. O'g'it
            miqdori har bir ko'chat uchun me'yorga ko'paytiriladi. Natija taxminiy.
          </p>
        </div>
      )}

      {tab === 'calendar' && (
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            Har oyda bog'bon va fermer bajaradigan asosiy ishlar. Joriy oy ajratib
            ko'rsatilgan.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CALENDAR.map((item, index) => {
              const isCurrent = index === currentMonth;
              return (
                <div
                  key={item.month}
                  className={`rounded-3xl border-2 p-4 shadow-sm ${
                    isCurrent ? 'border-emerald-500 bg-white ring-4 ring-emerald-100' : item.tone
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-lg font-extrabold text-slate-900">{item.month}</h3>
                    <span
                      className={`badge ${
                        isCurrent ? 'bg-emerald-600 text-white' : 'bg-white/70 text-slate-700'
                      }`}
                    >
                      {isCurrent ? 'Joriy oy' : item.season}
                    </span>
                  </div>
                  <ul className="space-y-2 text-sm font-medium text-slate-700">
                    {item.tasks.map((task) => (
                      <li key={task} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
