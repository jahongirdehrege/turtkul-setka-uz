import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { formatNumber } from '../utils/format';

export function StatCounter({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(reduced ? value : '0');

  useEffect(() => {
    if (!inView) return;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const numeric = Number.parseFloat(value.replace(/[^\d.,]/g, '').replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(numeric)) {
      setDisplay(value);
      return;
    }
    const suffix = value.replace(/[\d\s.,]/g, '');
    const start = performance.now();
    const duration = 1400;
    let raf = 0;
    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(`${formatNumber(Math.round(numeric * eased))}${suffix}`);
      if (progress < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduced]);

  return (
    <div className="stat">
      <span ref={ref} className="stat__value">
        {display}
      </span>
      <span className="stat__label">{label}</span>
    </div>
  );
}
