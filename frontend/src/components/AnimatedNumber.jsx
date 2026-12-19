// ============================================================
// ANIMATED NUMBER — Raqam 0 dan qiymatga silliq o'sib chiqadi
// ============================================================
import { useEffect, useRef, useState } from 'react';

export default function AnimatedNumber({ value = 0, duration = 900, format = (v) => v, className = '' }) {
  const [display, setDisplay] = useState(0);
  const frameRef = useRef(null);
  const target = Number(value) || 0;

  useEffect(() => {
    const start = performance.now();
    const from = 0;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (target - from) * eased);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      }
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return <span className={className}>{format(display)}</span>;
}
