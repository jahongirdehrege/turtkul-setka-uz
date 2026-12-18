import { useEffect, useRef, useState } from 'react';
import { releaseIntro } from '../utils/intro';

export function LoadingScreen() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const rafRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let greeted = false;
    try {
      greeted = sessionStorage.getItem('ts-greeted') === '1';
    } catch {
      greeted = false;
    }
    if (greeted) {
      releaseIntro();
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 240 : 1350;
    setVisible(true);
    document.body.style.overflow = 'hidden';
    const start = performance.now();

    // Paint the progress bar directly through refs instead of re-rendering every frame.
    const paint = (value: number) => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${(value / 100).toFixed(4)})`;
      if (percentRef.current) percentRef.current.textContent = Math.round(value).toString().padStart(3, '0');
    };
    paint(0);

    const frame = (now: number) => {
      const value = Math.min(100, ((now - start) / duration) * 100);
      paint(value);
      if (value < 100) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        try {
          sessionStorage.setItem('ts-greeted', '1');
        } catch {
          /* ignore */
        }
        timersRef.current.push(
          window.setTimeout(() => {
            setLeaving(true);
            releaseIntro();
          }, reduced ? 40 : 160),
        );
        timersRef.current.push(
          window.setTimeout(() => {
            setVisible(false);
            document.body.style.overflow = '';
          }, reduced ? 340 : 840),
        );
      }
    };
    rafRef.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      document.body.style.overflow = '';
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={`loader ${leaving ? 'is-leaving' : ''}`} role="status" aria-live="polite">
      <div className="loader__grid" aria-hidden="true" />
      <div className="loader__glow" aria-hidden="true" />
      <div className="loader__sweep" aria-hidden="true" />
      <div className="loader__content">
        <div className="loader__eyebrow">TURTKUL · QORAQALPOG‘ISTON</div>
        <div className="loader__brand" aria-hidden="true">
          <span className="loader__word">TURTKUL</span>
          <span className="loader__word loader__word--accent">SETKA</span>
          <em className="loader__word">UZ</em>
        </div>
        <div className="loader__bar">
          <span ref={barRef} />
        </div>
        <div className="loader__meta">
          <span>PREMIUM MESH</span>
          <span className="loader__percent" ref={percentRef}>
            000
          </span>
        </div>
      </div>
      <div className="loader__corner loader__corner--tl" aria-hidden="true" />
      <div className="loader__corner loader__corner--br" aria-hidden="true" />
      <span className="sr-only">Sayt yuklanmoqda</span>
    </div>
  );
}
