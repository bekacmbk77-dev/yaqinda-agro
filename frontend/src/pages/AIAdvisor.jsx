// ============================================================
// AI AGRO-MASLAHATCHI — Fermerlar uchun savol-javob chati
// ============================================================
import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Sprout } from 'lucide-react';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';

// Tez bosiladigan tayyor savollar
const QUICK_QUESTIONS = [
  "Ko'chat ekish qoidalari",
  "Barg sarg'ayishi sababi",
  'Bahorgi o\'g\'itlash',
  "Kasallik va zararkunandalarga qarshi kurash",
  'Daraxtlarni qishga tayyorlash',
  'Ko\'chatni qachon va qanday sug\'orish kerak?',
];

const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    "Assalomu alaykum! Men Yaqinda AI Agro-Maslahatchisiman. " +
    "Ko'chat ekish, parvarishlash, o'g'itlash, sug'orish va kasalliklarga qarshi kurash bo'yicha savolingizni yozing.",
};

export default function AIAdvisor() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Yangi xabar kelganda pastga suramiz
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  const sendQuestion = async (text) => {
    const question = (text ?? input).trim();
    if (!question || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setLoading(true);

    try {
      const { data } = await api.post('/ai/ask', { question });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.answer || 'Javob topilmadi' },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: getApiError(error), isError: true },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendQuestion();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Sarlavha */}
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
          <Sparkles size={22} />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            AI Agro-Maslahatchi
          </h1>
          <p className="text-sm text-slate-600">
            {user?.region ? `${user.region} · ` : ''}Fermerlar uchun aqlli yordamchi
          </p>
        </div>
      </div>

      {/* Tayyor savol tugmalari */}
      <div className="flex flex-wrap gap-2">
        {QUICK_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendQuestion(q)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50 active:scale-[0.98] disabled:opacity-50"
          >
            <Sprout size={16} />
            {q}
          </button>
        ))}
      </div>

      {/* Chat oynasi */}
      <div className="card flex min-h-[60vh] flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={index}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-sm sm:max-w-[75%] ${
                  isUser
                    ? 'rounded-br-md bg-emerald-600 text-white'
                    : msg.isError
                      ? 'rounded-bl-md border border-red-200 bg-red-50 text-red-700'
                      : 'rounded-bl-md border border-emerald-100 bg-emerald-50 text-slate-800'
                }`}
              >
                {msg.content}
              </div>
            </div>
          );
        })}

        {/* Javob kutilmoqda */}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-slate-500">
              <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.2s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.1s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" />
              Javob tayyorlanmoqda...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Xabar yozish maydoni */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-20 z-10 flex items-end gap-2 rounded-3xl border border-emerald-100 bg-white p-2 shadow-md md:bottom-4"
      >
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Savolingizni yozing... masalan: olma bargi sarg'ayib ketyapti"
          className="max-h-32 min-h-12 flex-1 resize-none rounded-2xl bg-transparent px-3 py-3 text-base text-slate-900 outline-none placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Yuborish"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
