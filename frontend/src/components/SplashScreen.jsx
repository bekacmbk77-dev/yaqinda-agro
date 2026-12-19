// ============================================================
// SPLASH SCREEN — Sayt ochilganda yashil nihol o'sish animatsiyasi
// ============================================================
import { useEffect, useState } from 'react';

export default function SplashScreen() {
  const [hiding, setHiding] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hideTimer = setTimeout(() => setHiding(true), 1200);
    const removeTimer = setTimeout(() => setVisible(false), 1550);
    return () => {
      clearTimeout(hideTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`splash-screen ${hiding ? 'splash-hide' : ''}`}
      role="status"
      aria-label="Yaqinda yuklanmoqda"
    >
      <div className="splash-tree">
        <span className="splash-stem" />
        <span className="splash-leaf left" />
        <span className="splash-leaf right" />
        <span className="splash-leaf top" />
      </div>
      <p className="text-2xl font-extrabold tracking-tight text-green-700 dark:text-green-300">
        Yaqinda
      </p>
      <div className="splash-bar">
        <div className="splash-bar-fill" />
      </div>
      <p className="text-sm font-semibold text-green-700/70 dark:text-green-300/70">
        Yashil makon sari birinchi qadam
      </p>
    </div>
  );
}
