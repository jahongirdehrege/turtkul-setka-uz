import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { ProductImage } from '../types';
import { assetUrl } from '../services/api';
import { SmartImage } from './SmartImage';
import { ChevronLeft, ChevronRight, Close } from './Icons';

interface GalleryProps {
  images: ProductImage[];
  name: string;
}

export function Gallery({ images, name }: GalleryProps) {
  const { t } = useTranslation();
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const reduced = useReducedMotion();
  const swipeRef = useRef<{ x: number; y: number; pointerId: number; active: boolean } | null>(null);
  const suppressClickRef = useRef(false);

  const safeImages = images.length ? images : [{ id: 'placeholder', url: '/images/placeholder.svg', alt: name, isPrimary: true, sortOrder: 0 }];
  const current = safeImages[Math.min(active, safeImages.length - 1)];

  const go = useCallback(
    (direction: number) => {
      setActive((value) => (value + direction + safeImages.length) % safeImages.length);
    },
    [safeImages.length],
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(false);
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, go]);

  const onStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (safeImages.length < 2) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipeRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId, active: true };
  };

  const onStagePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const swipe = swipeRef.current;
    if (!swipe || !swipe.active) return;
    swipe.active = false;
    swipeRef.current = null;
    if (event.pointerId !== swipe.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      suppressClickRef.current = true;
      go(dx < 0 ? 1 : -1);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
    }
  };

  const onStagePointerCancel = () => {
    swipeRef.current = null;
  };

  return (
    <div className="gallery">
      <div
        className={`gallery__stage ${safeImages.length > 1 ? 'gallery__stage--swipe' : ''}`}
        onPointerDown={onStagePointerDown}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerCancel}
      >
        <button
          type="button"
          className="gallery__main"
          onClick={() => {
            if (suppressClickRef.current) return;
            setLightbox(true);
          }}
          aria-label={`${name} — ${t('common.details')}`}
        >
          <SmartImage key={current.url} src={current.url} alt={current.alt || name} eager sizes="(max-width: 900px) 94vw, 46vw" />
          <span className="gallery__zoom" aria-hidden="true">
            +
          </span>
        </button>
        {safeImages.length > 1 ? (
          <>
            <button type="button" className="gallery__nav gallery__nav--prev" onClick={() => go(-1)} aria-label={t('common.back')}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" className="gallery__nav gallery__nav--next" onClick={() => go(1)} aria-label={t('common.details')}>
              <ChevronRight size={18} />
            </button>
          </>
        ) : null}
        <span className="gallery__counter" aria-hidden="true">
          {String(active + 1).padStart(2, '0')} / {String(safeImages.length).padStart(2, '0')}
        </span>
      </div>

      {safeImages.length > 1 ? (
        <div className="gallery__thumbs" role="tablist" aria-label={name}>
          {safeImages.map((image, index) => (
            <button
              key={image.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              className={`gallery__thumb ${index === active ? 'is-active' : ''}`}
              onClick={() => setActive(index)}
            >
              <SmartImage src={image.url} alt={`${name} ${index + 1}`} sizes="90px" />
            </button>
          ))}
        </div>
      ) : null}

      <AnimatePresence>
        {lightbox ? (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={name}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
          >
            <button type="button" className="lightbox__close" onClick={() => setLightbox(false)} aria-label={t('common.close')}>
              <Close size={22} />
            </button>
            <motion.img
              key={current.url}
              src={assetUrl(current.url)}
              alt={current.alt || name}
              initial={reduced ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
            />
            {safeImages.length > 1 ? (
              <div className="lightbox__controls" onClick={(event) => event.stopPropagation()}>
                <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label={t('common.back')}>
                  <ChevronLeft size={20} />
                </button>
                <span>
                  {active + 1} / {safeImages.length}
                </span>
                <button type="button" className="icon-btn" onClick={() => go(1)} aria-label={t('common.details')}>
                  <ChevronRight size={20} />
                </button>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
