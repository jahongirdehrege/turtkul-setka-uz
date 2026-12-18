import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { observeReveal } from '../utils/reveal';
import { isIntroPending, releaseIntro } from '../utils/intro';

export type RevealDirection = 'up' | 'down' | 'left' | 'right' | 'scale' | 'tilt-left' | 'tilt-right';

interface Pose {
  x: number;
  y: number;
  scale: number;
  rotate: number;
}

function hiddenPose(direction: RevealDirection, distance: number, y: number, scale = 0.94): Pose {
  switch (direction) {
    case 'left':
      return { x: -distance, y: 0, scale: 1, rotate: 0 };
    case 'right':
      return { x: distance, y: 0, scale: 1, rotate: 0 };
    case 'down':
      return { x: 0, y: -distance, scale: 1, rotate: 0 };
    case 'scale':
      return { x: 0, y: y * 0.5, scale, rotate: 0 };
    case 'tilt-left':
      return { x: -distance * 0.72, y: y * 0.6, scale: 1, rotate: -2 };
    case 'tilt-right':
      return { x: distance * 0.72, y: y * 0.6, scale: 1, rotate: 2 };
    case 'up':
    default:
      return { x: 0, y, scale: 1, rotate: 0 };
  }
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

/**
 * Scroll-triggered fly-in reveal.
 * Uses one shared IntersectionObserver and compositor-only CSS transitions
 * (opacity + transform) so scrolling never runs JS animation frames.
 */
export function Reveal({
  children,
  delay = 0,
  y = 30,
  direction = 'up',
  distance = 64,
  className,
  duration = 0.85,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pose = hiddenPose(direction, distance, y);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('is-in');
      return;
    }
    return observeReveal(node, () => node.classList.add('is-in'));
  }, []);

  const style = {
    '--rv-x': `${pose.x}px`,
    '--rv-y': `${pose.y}px`,
    '--rv-r': `${pose.rotate}deg`,
    '--rv-s': `${pose.scale}`,
    '--rv-delay': `${delay}s`,
    '--rv-d': `${duration}s`,
  } as CSSProperties;

  return (
    <div ref={ref} className={`reveal${className ? ` ${className}` : ''}`} style={style}>
      {children}
    </div>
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
 * Opening-scene fly-in. Hidden until the loading curtain starts lifting,
 * then animated purely with CSS transforms/keyframes for a smooth 60/120fps landing.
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
  const pose = hiddenPose(direction, distance, distance * 0.45, 0.97);

  useEffect(() => {
    if (!isIntroPending()) releaseIntro();
  }, []);

  const style = {
    '--in-x': `${pose.x}px`,
    '--in-y': `${pose.y}px`,
    '--in-r': `${pose.rotate + rotate}deg`,
    '--in-s': `${pose.scale}`,
    '--in-delay': `${delay}s`,
    '--in-d': spring ? '1.05s' : '0.98s',
    '--in-ease': spring ? 'cubic-bezier(0.34, 1.56, 0.64, 1)' : 'cubic-bezier(0.16, 1, 0.3, 1)',
  } as CSSProperties;

  return (
    <div className={`intro${className ? ` ${className}` : ''}`} style={style}>
      {children}
    </div>
  );
}
