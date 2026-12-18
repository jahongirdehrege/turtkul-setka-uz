import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { phoneHref } from '../utils/format';
import { Phone } from './Icons';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Fixed circular call button with a magnetic, GPU-composited animation stack. */
export function CallFab() {
  const { settings } = useSettings();
  const { t } = useTranslation();
  const fabRef = useRef<HTMLDivElement>(null);
  const magnetRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const reducedRef = useRef(false);
  const targetRef = useRef({ x: 0, y: 0 });

  const paintMagnet = useCallback(() => {
    rafRef.current = 0;
    const node = magnetRef.current;
    if (!node) return;
    node.style.setProperty('--fab-x', `${targetRef.current.x}px`);
    node.style.setProperty('--fab-y', `${targetRef.current.y}px`);
  }, []);

  const resetMagnet = useCallback(() => {
    const node = magnetRef.current;
    if (!node) return;
    node.classList.remove('is-tracking');
    targetRef.current = { x: 0, y: 0 };
    if (!rafRef.current) rafRef.current = window.requestAnimationFrame(paintMagnet);
  }, [paintMagnet]);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = media.matches;
    const onChange = () => {
      reducedRef.current = media.matches;
      if (media.matches) resetMagnet();
    };
    media.addEventListener('change', onChange);
    return () => {
      media.removeEventListener('change', onChange);
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [resetMagnet]);

  const handleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || reducedRef.current) return;
    const fab = fabRef.current;
    const node = magnetRef.current;
    if (!fab || !node) return;
    const rect = fab.getBoundingClientRect();
    targetRef.current = {
      x: clamp((event.clientX - (rect.left + rect.width / 2)) * 0.24, -9, 9),
      y: clamp((event.clientY - (rect.top + rect.height / 2)) * 0.28, -9, 9),
    };
    node.classList.add('is-tracking');
    if (!rafRef.current) rafRef.current = window.requestAnimationFrame(paintMagnet);
  };

  const phone = settings.phone;

  return (
    <div className="call-fab" ref={fabRef}>
      <span className="call-fab__glow" aria-hidden="true" />
      <span className="call-fab__ripple" aria-hidden="true">
        <i />
        <i />
      </span>
      <div
        className="call-fab__magnet"
        ref={magnetRef}
        onPointerMove={handleMove}
        onPointerLeave={resetMagnet}
        onPointerCancel={resetMagnet}
      >
        <span className="call-fab__halo" aria-hidden="true" />
        <a
          className="call-fab__btn"
          href={phoneHref(phone)}
          aria-label={`${t('common.call')}: ${phone}`}
        >
          <span className="call-fab__shine" aria-hidden="true" />
          <span className="call-fab__icon">
            <Phone size={25} />
          </span>
        </a>
        <span className="call-fab__label" aria-hidden="true">
          <span>{t('common.call')}</span>
          <strong>{phone}</strong>
        </span>
      </div>
    </div>
  );
}
