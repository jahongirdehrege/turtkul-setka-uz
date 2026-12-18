let observer: IntersectionObserver | null = null;
const callbacks = new WeakMap<Element, () => void>();

function getObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const callback = callbacks.get(entry.target);
        if (!callback) continue;
        callbacks.delete(entry.target);
        observer?.unobserve(entry.target);
        callback();
      }
    },
    { rootMargin: '0px 0px -48px 0px', threshold: 0.01 },
  );
  return observer;
}

/** Reveal helper backed by one shared IntersectionObserver (instead of one per element). */
export function observeReveal(element: Element, onEnter: () => void) {
  const instance = getObserver();
  if (!instance) {
    onEnter();
    return () => {};
  }
  callbacks.set(element, onEnter);
  instance.observe(element);
  return () => {
    callbacks.delete(element);
    instance.unobserve(element);
  };
}
