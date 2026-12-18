import type { ReactNode } from 'react';

/** Lightweight CSS entrance for route changes (no exit wait, no JS animation loop). */
export function PageTransition({ children }: { children: ReactNode }) {
  return <div className="page page-transition">{children}</div>;
}
