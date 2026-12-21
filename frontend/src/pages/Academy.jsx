// ============================================================
// AGRO-AKADEMIYA — O'quv qo'llanmalar, video-darslar va
// "Sertifikatlangan Bog'bon" sertifikati
// ============================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  PlayCircle,
  ClipboardCheck,
  Award,
  Download,
  Printer,
  Loader,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  History,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toPng } from 'html-to-image';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

const TABS = [
  { key: 'lessons', label: "O'quv qo'llanmalar", icon: BookOpen },
  { key: 'videos', label: 'Video-darslar', icon: PlayCircle },
  { key: 'exam', label: 'Test va sertifikat', icon: ClipboardCheck },
];

export default function Academy() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('lessons');
  const [openLesson, setOpenLesson] = useState('');

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [myCerts, setMyCerts] = useState([]);
  const [certLoading, setCertLoading] = useState(false);
  const certRef = useRef(null);

  const loadAcademy = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/academy');
      setData(res);
      setError('');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMyCerts = useCallback(async () => {
    if (!user) {
      setMyCerts([]);
      return;
    }
    setCertLoading(true);
    try {
      const { data: res } = await api.get('/academy/certificates/my');
      setMyCerts(res.certificates || []);
    } catch {
      // Sertifikatlar tarixi xatosi sahifani buzmaydi
    } finally {
      setCertLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadAcademy();
  }, [loadAcademy]);

  useEffect(() => {
    loadMyCerts();
  }, [loadMyCerts]);

  useEffect(() => {
    if (user?.fullName) setFullName(user.fullName);
  }, [user?.fullName]);

  const submitQuiz = async (e) => {
    e.preventDefault();
    setError('');
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!fullName.trim() || fullName.trim().length < 3) {
      setError("Ism-familiyani to'liq kiriting");
      return;
    }
    if (!data?.quiz?.length) return;
    const allAnswered = data.quiz.every((q) => answers[q.id] !== undefined);
    if (!allAnswered) {
      setError("Iltimos, barcha 5 ta savolga javob bering");
      return;
    }

    setSubmitting(true);
    try {
      const ordered = data.quiz.map((q) => answers[q.id]);
      const { data: res } = await api.post('/academy/quiz', {
        fullName: fullName.trim(),
        answers: ordered,
      });
      setResult(res);
      setCertificate(res.passed ? res.certificate : null);
      if (res.passed) {
        await loadMyCerts();
        setTimeout(
          () => certRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
          150
        );
      }
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const retake = () => {
    setAnswers({});
    setResult(null);
    setCertificate(null);
    setError('');
  };

  const openCertificate = (cert) => {
    setCertificate(cert);
    setResult(null);
    setTab('exam');
    setError('');
    setTimeout(
      () => certRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      120
    );
  };

  const downloadPng = async () => {
    if (!certRef.current || !certificate) return;
    setDownloading(true);
    setError('');
    try {
      const dataUrl = await toPng(certRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: '#ffffff',
      });
      const link = document.createElement('a');
      link.download = `sertifikat-${certificate.certificateId}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setError("Rasmni yuklab olishda xatolik. Chop etish orqali PDF saqlashingiz mumkin.");
    } finally {
      setDownloading(false);
    }
  };

  const answeredCount = data?.quiz
    ? data.quiz.filter((q) => answers[q.id] !== undefined).length
    : 0;

  return (
    <div className="page-enter space-y-5">
      <div className="no-print">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          <GraduationCap size={28} className="text-emerald-600" />
          Agro-Akademiya
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Bog'dorchilik bo'yicha qo'llanmalar, video-darslar va "Sertifikatlangan Bog'bon"
          sertifikati
        </p>
      </div>

      {error && (
        <p className="no-print flex items-start gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      {/* Tablar */}
      <div className="no-print flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition ${
              tab === t.key
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                : 'border border-emerald-100 bg-white text-slate-600 hover:bg-emerald-50'
            }`}
          >
            <t.icon size={17} /> {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card flex items-center justify-center gap-2 text-slate-500">
          <Loader size={20} className="animate-spin" /> Akademiya yuklanmoqda...
        </div>
      ) : data ? (
        <>
          {/* O'quv qo'llanmalar */}
          {tab === 'lessons' && (
            <div className="no-print grid gap-4 md:grid-cols-2">
              {data.lessons.map((lesson, index) => {
                const open = openLesson === lesson.id;
                return (
                  <div key={lesson.id} className="card space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                          <BookOpen size={22} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                            {index + 1}-dars · {lesson.category}
                          </p>
                          <h2 className="mt-0.5 text-base font-extrabold leading-snug text-slate-900">
                            {lesson.title}
                          </h2>
                        </div>
                      </div>
                      <span className="badge shrink-0 bg-slate-100 text-slate-600">
                        {lesson.duration}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{lesson.summary}</p>
                    {open && (
                      <p className="whitespace-pre-line rounded-2xl bg-emerald-50 p-4 text-sm leading-relaxed text-slate-700 animate-fade-up">
                        {lesson.content}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenLesson(open ? '' : lesson.id)}
                      className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-emerald-50 px-4 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                    >
                      {open ? (
                        <>
                          <ChevronUp size={18} /> Yopish
                        </>
                      ) : (
                        <>
                          <ChevronDown size={18} /> Darsni o'qish
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Video-darslar */}
          {tab === 'videos' && (
            <div className="no-print grid gap-4 md:grid-cols-2">
              {data.videos.map((video, index) => {
                const tones = [
                  'from-emerald-600 via-emerald-500 to-teal-500',
                  'from-teal-600 via-cyan-500 to-sky-500',
                  'from-amber-500 via-orange-500 to-red-500',
                  'from-purple-600 via-fuchsia-500 to-pink-500',
                ];
                return (
                  <div key={video.id} className="card flex flex-col gap-3">
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        video.searchQuery
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`group relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${
                        tones[index % tones.length]
                      } text-white`}
                    >
                      <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                      <div className="pointer-events-none absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-white/10" />
                      <span className="grid h-16 w-16 place-items-center rounded-full bg-white/25 backdrop-blur transition group-hover:scale-110">
                        <PlayCircle size={40} />
                      </span>
                      <span className="absolute bottom-2 right-2 rounded-full bg-black/50 px-2.5 py-1 text-xs font-bold">
                        {video.duration}
                      </span>
                      <span className="absolute left-3 top-3 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-extrabold backdrop-blur">
                        VIDEO-DARS
                      </span>
                    </a>
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-700">
                        {video.category}
                      </p>
                      <h2 className="mt-0.5 text-base font-extrabold text-slate-900">
                        {video.title}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">{video.description}</p>
                    </div>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        video.searchQuery
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary mt-auto w-full"
                    >
                      <PlayCircle size={19} /> Videoni ko'rish
                      <ExternalLink size={16} />
                    </a>
                  </div>
                );
              })}
            </div>
          )}

          {/* Test va sertifikat */}
          {tab === 'exam' && (
            <div className="space-y-5">
              {/* Mening sertifikatlarim */}
              {user && (
                <div className="no-print card">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                    <History size={20} className="text-emerald-600" /> Mening sertifikatlarim
                  </h2>
                  {certLoading ? (
                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                      <Loader size={17} className="animate-spin" /> Yuklanmoqda...
                    </p>
                  ) : myCerts.length === 0 ? (
                    <p className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-slate-600">
                      Hozircha sertifikatlar yo'q. Testdan o'tib, birinchi sertifikatingizni
                      oling!
                    </p>
                  ) : (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {myCerts.map((cert) => (
                        <div
                          key={cert._id}
                          className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5"
                        >
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-500 text-white">
                            <Award size={22} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-extrabold text-slate-900">
                              {cert.fullName}
                            </p>
                            <p className="text-xs font-semibold text-amber-800">
                              {cert.score}/{cert.total} ball · {formatDate(cert.issuedAt)}
                            </p>
                            <p className="truncate text-[11px] font-bold text-amber-700">
                              {cert.certificateId}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => openCertificate(cert)}
                            className="shrink-0 rounded-xl bg-white px-3 py-2 text-xs font-extrabold text-amber-800 shadow-sm transition hover:bg-amber-100"
                          >
                            Ko'rish
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Sertifikat (agar bo'lsa) */}
              {certificate && (
                <div className="space-y-3">
                  <div
                    ref={certRef}
                    className="relative overflow-hidden rounded-3xl border-4 p-6 shadow-2xl sm:p-9"
                    style={{
                      borderColor: '#d97706',
                      background:
                        'radial-gradient(circle at 50% 0%, #fef9c3 0%, #fffbeb 45%, #ffffff 100%)',
                      color: '#451a03',
                      printColorAdjust: 'exact',
                      WebkitPrintColorAdjust: 'exact',
                    }}
                  >
                    <div
                      className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-10"
                      style={{ backgroundColor: '#d97706' }}
                    />
                    <div
                      className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full opacity-10"
                      style={{ backgroundColor: '#16a34a' }}
                    />
                    <div
                      className="relative rounded-2xl border-2 border-dashed p-5 sm:p-7"
                      style={{ borderColor: '#f59e0b' }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="grid h-14 w-14 place-items-center rounded-2xl text-white shadow-md"
                            style={{ backgroundColor: '#16a34a' }}
                          >
                            <GraduationCap size={30} />
                          </span>
                          <div>
                            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-amber-700">
                              Yaqinda Agro-Akademiyasi
                            </p>
                            <h2 className="text-xl font-extrabold tracking-wide text-amber-950 sm:text-2xl">
                              SERTIFIKAT
                            </h2>
                          </div>
                        </div>
                        <span
                          className="grid h-16 w-16 place-items-center rounded-full border-4 text-amber-700"
                          style={{ borderColor: '#f59e0b', backgroundColor: '#fef3c7' }}
                        >
                          <Award size={32} />
                        </span>
                      </div>

                      <div className="mt-6 text-center">
                        <p className="text-sm font-bold text-amber-800">
                          Ushbu sertifikat
                        </p>
                        <p className="mt-2 break-words text-3xl font-extrabold leading-tight text-amber-950 sm:text-4xl">
                          {certificate.fullName}
                        </p>
                        <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-amber-900 sm:text-base">
                          ga <span className="font-extrabold">"Sertifikatlangan Bog'bon"</span>{' '}
                          unvoni berilishi hamda Agro-Akademiya bog'dorchilik kursini
                          muvaffaqiyatli tamomlaganligi tasdiqlanadi.
                        </p>
                      </div>

                      <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <div
                          className="rounded-2xl p-3 text-center"
                          style={{ backgroundColor: 'rgba(254, 243, 199, 0.8)' }}
                        >
                          <p className="text-[10px] font-extrabold uppercase tracking-wide text-amber-700">
                            Test natijasi
                          </p>
                          <p className="mt-0.5 text-lg font-extrabold text-amber-950">
                            {certificate.score}/{certificate.total} ball
                          </p>
                        </div>
                        <div
                          className="rounded-2xl p-3 text-center"
                          style={{ backgroundColor: 'rgba(254, 243, 199, 0.8)' }}
                        >
                          <p className="text-[10px] font-extrabold uppercase tracking-wide text-amber-700">
                            Sertifikat ID
                          </p>
                          <p className="mt-0.5 break-all text-sm font-extrabold text-amber-950">
                            {certificate.certificateId}
                          </p>
                        </div>
                        <div
                          className="rounded-2xl p-3 text-center"
                          style={{ backgroundColor: 'rgba(254, 243, 199, 0.8)' }}
                        >
                          <p className="text-[10px] font-extrabold uppercase tracking-wide text-amber-700">
                            Berilgan sana
                          </p>
                          <p className="mt-0.5 text-lg font-extrabold text-amber-950">
                            {formatDate(certificate.issuedAt)}
                          </p>
                        </div>
                      </div>

                      <div
                        className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t pt-3 text-[11px] font-semibold text-amber-800"
                        style={{ borderColor: '#fde68a' }}
                      >
                        <span>Yaqinda Agro-SuperApp · Agro-Akademiya</span>
                        <span className="italic">Sertifikat raqamli tarzda tasdiqlangan</span>
                      </div>
                    </div>
                  </div>

                  <div className="no-print grid gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={downloadPng}
                      disabled={downloading}
                      className="btn-primary"
                    >
                      {downloading ? (
                        <Loader size={19} className="animate-spin" />
                      ) : (
                        <Download size={19} />
                      )}
                      Rasm (PNG) yuklab olish
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="btn-secondary"
                    >
                      <Printer size={19} /> Chop etish / PDF
                    </button>
                    <button type="button" onClick={retake} className="btn-secondary">
                      <RefreshCw size={18} /> Qayta topshirish
                    </button>
                  </div>
                </div>
              )}

              {/* Test formasi yoki natija */}
              {!certificate && user && !result && (
                <form onSubmit={submitQuiz} className="no-print card space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                      <Sparkles size={20} className="text-emerald-600" /> Qisqa test —{' '}
                      {data.quiz.length} ta savol
                    </h2>
                    <span className="badge bg-emerald-100 text-emerald-700">
                      O'tish balli: {data.passScore}/{data.quizTotal}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    Kamida {data.passScore} ta to'g'ri javob bering — ism-familiyangiz yozilgan
                    "Sertifikatlangan Bog'bon" sertifikatini olasiz.
                  </p>

                  <div>
                    <label className="label" htmlFor="academy-name">
                      Sertifikatga yoziladigan ism-familiya *
                    </label>
                    <input
                      id="academy-name"
                      type="text"
                      className="input"
                      placeholder="Masalan: Aziz Karimov"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      maxLength={120}
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>Javob berildi: {answeredCount} / {data.quiz.length}</span>
                    <span className="h-2 w-32 overflow-hidden rounded-full bg-emerald-50 dark:bg-emerald-950/50">
                      <span
                        className="block h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{
                          width: `${(answeredCount / data.quiz.length) * 100}%`,
                        }}
                      />
                    </span>
                  </div>

                  <div className="space-y-4">
                    {data.quiz.map((q, qIndex) => (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 dark:border-emerald-900 dark:bg-emerald-950/20"
                      >
                        <p className="text-base font-extrabold text-slate-900">
                          {qIndex + 1}. {q.question}
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {q.options.map((option, optIndex) => {
                            const checked = answers[q.id] === optIndex;
                            return (
                              <label
                                key={optIndex}
                                className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-sm font-semibold transition ${
                                  checked
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                                    : 'border-transparent bg-white text-slate-700 hover:border-emerald-200'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name={q.id}
                                  checked={checked}
                                  onChange={() =>
                                    setAnswers((prev) => ({ ...prev, [q.id]: optIndex }))
                                  }
                                  className="h-4 w-4 accent-emerald-600"
                                />
                                {option}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full"
                  >
                    {submitting ? (
                      <Loader size={19} className="animate-spin" />
                    ) : (
                      <ClipboardCheck size={19} />
                    )}
                    {submitting ? 'Tekshirilmoqda...' : 'Testni yakunlash'}
                  </button>
                </form>
              )}

              {/* O'tmagan natija */}
              {result && !result.passed && !certificate && (
                <div className="no-print card space-y-4 animate-fade-up">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
                      <XCircle size={22} className="text-red-500" /> Test natijasi
                    </h2>
                    <span className="badge bg-red-100 text-red-700">
                      {result.score}/{result.total} ball
                    </span>
                  </div>
                  <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                    {result.message}
                  </p>

                  <div className="space-y-2.5">
                    {result.results.map((r, index) => {
                      const q = data.quiz.find((item) => item.id === r.id);
                      return (
                        <div
                          key={r.id}
                          className={`rounded-2xl border p-3.5 ${
                            r.isCorrect
                              ? 'border-emerald-200 bg-emerald-50'
                              : 'border-red-200 bg-red-50'
                          }`}
                        >
                          <p className="flex items-start gap-2 text-sm font-bold text-slate-800">
                            {r.isCorrect ? (
                              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
                            ) : (
                              <XCircle size={18} className="mt-0.5 shrink-0 text-red-500" />
                            )}
                            {index + 1}. {r.question}
                          </p>
                          {!r.isCorrect && q && (
                            <p className="mt-1.5 pl-7 text-xs font-semibold text-red-700">
                              To'g'ri javob: {q.options[r.correct]}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button type="button" onClick={retake} className="btn-primary w-full">
                    <RefreshCw size={18} /> Qayta urinish
                  </button>
                </div>
              )}

              {!user && (
                <div className="no-print card space-y-3 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <ShieldCheck size={28} />
                  </span>
                  <p className="text-base font-semibold text-slate-700">
                    Test topshirish va sertifikat olish uchun tizimga kiring.
                  </p>
                  <Link to="/auth" className="btn-primary w-full">
                    Tizimga kirish
                  </Link>
                </div>
              )}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
