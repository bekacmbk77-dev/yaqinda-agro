// ============================================================
// ILOVANI O'RNATISH TUGMASI
// Android/Chrome: beforeinstallprompt orqali o'rnatish oynasini ochadi.
// iPhone/Safari: "Ulashish -> Bosh ekranga qo'shish" yo'riqnomasini ko'rsatadi.
// Ilova allaqachon o'rnatilgan bo'lsa, tugma ko'rinmaydi.
// ============================================================
import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

const isStandalone = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
};

const isIOS = () => {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
};

export default function InstallAppButton() {
  const [promptEvent, setPromptEvent] = useState(null);
  const [installed, setInstalled] = useState(isStandalone);
  const [showIOSHelp, setShowIOSHelp] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setPromptEvent(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  // Android/Chrome o'rnatish oynasini hali bermagan bo'lsa ham tugma ko'rinadi
  // (foydalanuvchi bosganda iOS bo'lsa yo'riqnoma, aks holda brauzer menyusi haqida maslahat chiqadi)
  const handleClick = async () => {
    if (promptEvent) {
      setInstalling(true);
      try {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === 'accepted') setInstalled(true);
        setPromptEvent(null);
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowIOSHelp(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={installing}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-2 border-emerald-200 bg-white px-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50 active:scale-95 disabled:opacity-60"
        title="Ilovani telefonga o'rnatish"
      >
        <Download size={18} />
        <span className="hidden lg:inline">Ilovani telefonga o'rnatish</span>
        <span className="lg:hidden">O'rnatish</span>
      </button>

      {showIOSHelp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setShowIOSHelp(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                Ilovani telefonga o'rnatish
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSHelp(false)}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700"
                aria-label="Yopish"
              >
                <X size={20} />
              </button>
            </div>
            {isIOS() ? (
              <ol className="list-decimal space-y-2 pl-5 text-base text-slate-700">
                <li>Safari brauzerining pastidagi «Ulashish» tugmasini bosing.</li>
                <li>«Bosh ekranga qo'shish» bandini tanlang.</li>
                <li>«Qo'shish» tugmasini bosing.</li>
              </ol>
            ) : (
              <ol className="list-decimal space-y-2 pl-5 text-base text-slate-700">
                <li>Brauzer menyusini oching (uch nuqta).</li>
                <li>«Ilova yoki sahifani o'rnatish» / «Bosh ekranga qo'shish» bandini tanlang.</li>
                <li>«O'rnatish» tugmasini bosing.</li>
              </ol>
            )}
            <p className="mt-3 text-sm text-slate-500">
              Shundan keyin Yaqinda telefonda alohida ilova kabi ochiladi.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
