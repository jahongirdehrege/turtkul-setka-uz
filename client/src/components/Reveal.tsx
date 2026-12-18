import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useIntroReady } from '../utils/intro';
import { EASE_OUT_EXPO, SPRING_LAND } from '../utils/motion';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'tilt-left' | 'tilt-right';

interface Pose {
  opacity: number;
  x: number;
  y: number;
  scale: number;
  rotate: number;
  [key: `--${string}`]: string | number;
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  direction?: RevealDirection;
  distance?: number;
  className?: string;
  once?: boolean;
  duration?: number;
}

function hiddenState(direction: RevealDirection, distance: number, y: number): Pose {
  const base: Pose = { opacity: 0, x: 0, y, scale: 1, rotate: 0 };
  switch (direction) {
    case 'left':
      return { ...base, x: -distance, y: 0 };
    case 'right':
      return { ...base, x: distance, y: 0 };
    case 'down':
      return { ...base, y: -distance };
    case 'scale':
      return { ...base, y: y * 0.5, scale: 0.92 };
    case 'tilt-left':
      return { ...base, x: -distance, y: y * 0.6, rotate: -2.2 };
    case 'tilt-right':
      return { ...base, x: distance, y: y * 0.6, rotate: 2.2 };
    case 'up':
    default:
      return base;
  }
}

const shownState: Pose = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 };

/** Scroll-triggered fly-in reveal. Animates transform and opacity only. */
export function Reveal({
  children,
  delay = 0,
  y = 30,
  direction = 'up',
  distance = 64,
  className,
  once = true,
  duration = 0.85,
}: RevealProps) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={hiddenState(direction, distance, y)}
      whileInView={shownState}
      viewport={{ once, margin: '-60px 0px -40px 0px' }}
      transition={{
        duration,
        delay,
        ease: EASE_OUT_EXPO,
      }}
    >
      {children}
    </motion.div>
  );
}

interface IntroProps {
  children: ReactNode;
  delay?: number;
  direction?: RevealDirection;
  distance?: number;
  rotate?: number;
  spring?: boolean;
  className?: string;
}

/**
 * Opening-scene fly-in. Holds its hidden pose until the loading curtain starts lifting,
 * then lands with an expo-out curve or a soft spring.
 */
export function Intro({
  children,
  delay = 0,
  direction = 'up',
  distance = 80,
  rotate = 0,
  spring = false,
  className,
}: IntroProps) {
  const reduced = useReducedMotion();
  const ready = useIntroReady();

  if (reduced) return <div className={className}>{children}</div>;

  const hidden: Pose = { ...hiddenState(direction, distance, distance * 0.45), rotate };
  const transition = spring
    ? { ...SPRING_LAND, delay }
    : { duration: 1, delay, ease: EASE_OUT_EXPO };

  return (
    <motion.div
      className={className}
      initial={hidden}
      animate={ready ? shownState : hidden}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
