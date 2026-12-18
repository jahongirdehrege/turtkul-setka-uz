import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useIntroReady } from '../utils/intro';
import { EASE_IN, EASE_OUT_EXPO } from '../utils/motion';

export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const ready = useIntroReady();

  if (reduced) return <div className="page">{children}</div>;

  const hidden = { opacity: 0, y: 18, scale: 0.994 };

  return (
    <motion.div
      className="page"
      initial={hidden}
      animate={ready ? { opacity: 1, y: 0, scale: 1 } : hidden}
      exit={{ opacity: 0, y: -12, scale: 0.996, transition: { duration: 0.2, ease: EASE_IN } }}
      transition={{ duration: 0.62, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
