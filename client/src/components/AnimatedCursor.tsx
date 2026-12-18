import { useEffect, useRef } from 'react';

/** Custom desktop cursor: a precise dot plus a lagging ring that reacts to UI. */
export function AnimatedCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    document.documentElement.classList.add('has-custom-cursor');

    const RING_HALF = 19;
    const DOT_HALF = 3;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;
    let hovered = false;
    let down = false;

    const paintDot = () => {
      dot.style.transform = `translate3d(${mouseX - DOT_HALF}px, ${mouseY - DOT_HALF}px, 0)`;
    };

    const paintRing = () => {
      ring.style.transform = `translate3d(${ringX - RING_HALF}px, ${ringY - RING_HALF}px, 0)`;
    };

    // The rAF loop only runs while the ring is catching up with the pointer,
    // so an idle pointer costs zero frames.
    const loop = () => {
      raf = 0;
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      if (Math.abs(mouseX - ringX) < 0.2 && Math.abs(mouseY - ringY) < 0.2) {
        ringX = mouseX;
        ringY = mouseY;
        paintRing();
        return;
      }
      paintRing();
      raf = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!raf) raf = window.requestAnimationFrame(loop);
    };

    const onMove = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      paintDot();
      startLoop();
    };

    const onOver = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const next = Boolean(
        target?.closest('a, button, [role="button"], input, textarea, select, [data-cursor="hover"]'),
      );
      if (next === hovered) return;
      hovered = next;
      ring.classList.toggle('is-hover', hovered);
    };

    const onDown = () => {
      if (down) return;
      down = true;
      ring.classList.add('is-down');
    };

    const onUp = () => {
      if (!down) return;
      down = false;
      ring.classList.remove('is-down');
    };

    const onLeave = () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
    };

    const onEnter = () => {
      dot.style.opacity = '1';
      ring.style.opacity = '1';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    paintDot();
    paintRing();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
