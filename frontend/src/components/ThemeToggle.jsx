// ============================================================
// THEME TOGGLE — Tungi va Kunduzgi rejim tugmasi
// ============================================================
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const THEME_KEY = 'yaqinda_theme';

export const applyTheme = (theme) => {
  const root = document.documentElement;
  if (theme === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');
};

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === 'dark';
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    applyTheme(dark ? 'dark' : 'light');
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // localStorage ishlamasa ham davom etamiz
    }
  }, [dark]);

  return (
    <button
      type="button"
      onClick={() => setDark((v) => !v)}
      aria-label={dark ? 'Kunduzgi rejimga o\'tish' : 'Tungi rejimga o\'tish'}
      title={dark ? 'Kunduzgi rejim' : 'Tungi rejim'}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100 active:scale-95 dark:bg-emerald-900/40 dark:text-emerald-300"
    >
      {dark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  );
}
