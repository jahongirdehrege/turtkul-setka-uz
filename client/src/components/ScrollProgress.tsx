import { useEffect, useRef } from 'react';

/** Thin reading-progress bar fixed to the top of the page (rAF driven, cached height, zero re-renders). */
export function ScrollProgress() {
  const barRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  const maxScrollRef = useRef(0);

  useEffect(() => {
    const measure = () => {
      maxScrollRef.current = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const paint = () => {
      rafRef.current = 0;
      const node = barRef.current;
      if (!node) return;
      const max = maxScrollRef.current;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      node.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const schedule = () => {
      if (!rafRef.current) rafRef.current = window.requestAnimationFrame(paint);
    };

    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    paint();

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure();
            schedule();
          })
        : null;
    observer?.observe(document.body);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="scroll-progress" aria-hidden="true">
      <span ref={barRef} />
    </div>
  );
}
