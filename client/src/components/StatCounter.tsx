import { useEffect, useRef } from 'react';
import { formatNumber } from '../utils/format';
import { observeReveal } from '../utils/reveal';

/** Count-up stat that writes directly to the DOM once in view (no per-frame React renders). */
export function StatCounter({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const initial =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? value
      : '0';

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.textContent = value;
      return;
    }

    const numeric = Number.parseFloat(value.replace(/[^\d.,]/g, '').replace(/\s/g, '').replace(',', '.'));
    if (!Number.isFinite(numeric)) {
      node.textContent = value;
      return;
    }

    const suffix = value.replace(/[\d\s.,]/g, '');
    let raf = 0;
    const stopObserving = observeReveal(node, () => {
      const start = performance.now();
      const duration = 1300;
      const frame = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = `${formatNumber(Math.round(numeric * eased))}${suffix}`;
        if (progress < 1) raf = window.requestAnimationFrame(frame);
      };
      raf = window.requestAnimationFrame(frame);
    });

    return () => {
      stopObserving();
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <div className="stat">
      <span ref={ref} className="stat__value">
        {initial}
      </span>
      <span className="stat__label">{label}</span>
    </div>
  );
}
