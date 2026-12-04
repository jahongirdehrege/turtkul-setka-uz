import { useEffect, useRef, useState } from 'react';

export function LoadingScreen() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(0);

  useEffect(() => {
    let greeted = false;
    try {
      greeted = sessionStorage.getItem('ts-greeted') === '1';
    } catch {
      greeted = false;
    }
    if (greeted) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 260 : 1500;
    setVisible(true);
    document.body.style.overflow = 'hidden';
    const start = performance.now();

    const frame = (now: number) => {
      const value = Math.min(100, ((now - start) / duration) * 100);
      setProgress(value);
      if (value < 100) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        try {
          sessionStorage.setItem('ts-greeted', '1');
        } catch {
          /* ignore */
        }
        window.setTimeout(() => setLeaving(true), 180);
        window.setTimeout(() => {
          setVisible(false);
          document.body.style.overflow = '';
        }, 800);
      }
    };
    rafRef.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafRef.current);
      document.body.style.overflow = '';
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`loader ${leaving ? 'is-leaving' : ''}`} role="status" aria-live="polite">
      <div className="loader__grid" aria-hidden="true" />
      <div className="loader__content">
        <div className="loader__eyebrow">TURTKUL · QORAQALPOG‘ISTON</div>
        <div className="loader__brand">
          TURTKUL <span>SETKA</span> <em>UZ</em>
        </div>
        <div className="loader__bar">
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="loader__meta">
          <span>PREMIUM MESH</span>
          <span className="loader__percent">{Math.round(progress).toString().padStart(3, '0')}</span>
        </div>
      </div>
      <div className="loader__corner loader__corner--tl" aria-hidden="true" />
      <div className="loader__corner loader__corner--br" aria-hidden="true" />
      <span className="sr-only">Sayt yuklanmoqda</span>
    </div>
  );
}
