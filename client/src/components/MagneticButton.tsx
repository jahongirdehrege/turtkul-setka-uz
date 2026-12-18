import type { ReactNode } from 'react';

interface MagneticButtonProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Wrapper for primary actions. Kept as a plain compositor-friendly element:
 * hover/press feedback comes from the child button's own CSS transforms.
 */
export function MagneticButton({ children, strength: _strength = 0.22, className }: MagneticButtonProps) {
  return <div className={`magnetic${className ? ` ${className}` : ''}`}>{children}</div>;
}
