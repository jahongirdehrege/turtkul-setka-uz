import { useEffect, useRef } from 'react';

export function Marquee({ items }: { items: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  // Only run the marquee while it is actually on screen.
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      node?.classList.add('is-visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => node.classList.toggle('is-visible', entries[0]?.isIntersecting ?? false),
      { rootMargin: '40px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const loop = [...items, ...items];
  return (
    <div className="marquee" ref={ref} aria-hidden="true">
      <div className="marquee__track">
        {loop.map((item, index) => (
          <span className="marquee__item" key={`${item}-${index}`}>
            {item}
            <span className="marquee__dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
