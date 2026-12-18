import { useEffect, useState } from 'react';

let introReleased = false;

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** True while the first-visit loading curtain is still covering the page. */
export function isIntroPending() {
  if (introReleased) return false;
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;
  try {
    return sessionStorage.getItem('ts-greeted') !== '1';
  } catch {
    return true;
  }
}

/** Called by the loading screen as soon as the curtain starts lifting. */
export function releaseIntro() {
  if (introReleased) return;
  introReleased = true;
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('is-intro-ready');
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('ts:intro-ready'));
  }
}

/** React binding that flips to true when the opening choreography may begin. */
export function useIntroReady() {
  const [ready, setReady] = useState(() => !isIntroPending());

  useEffect(() => {
    if (ready) return;
    const onReady = () => setReady(true);
    window.addEventListener('ts:intro-ready', onReady);
    if (!isIntroPending()) {
      releaseIntro();
      setReady(true);
    }
    return () => window.removeEventListener('ts:intro-ready', onReady);
  }, [ready]);

  return ready;
}
