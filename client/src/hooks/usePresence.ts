import { useEffect, useState } from 'react';

/** Keeps an overlay mounted long enough to play its CSS exit animation. */
export function usePresence(open: boolean, duration = 220) {
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    const timer = window.setTimeout(() => setMounted(false), duration);
    return () => window.clearTimeout(timer);
  }, [open, mounted, duration]);

  return { mounted: open || mounted, closing: !open && mounted };
}
