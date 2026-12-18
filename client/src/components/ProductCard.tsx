import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { MouseEvent } from 'react';
import type { Product } from '../types';
import { useLocalized } from '../hooks/useLocalized';
import { formatNumber } from '../utils/format';
import { SmartImage } from './SmartImage';
import { ArrowUpRight } from './Icons';
import { EASE_OUT_EXPO } from '../utils/motion';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { t } = useTranslation();
  const { productName, categoryName, unitLabel } = useLocalized();
  const reduced = useReducedMotion();

  const name = productName(product);
  const primary = product.images.find((image) => image.isPrimary) ?? product.images[0];
  const categoryLabel = categoryName(product.category);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 180, damping: 18, mass: 0.35 });
  const springY = useSpring(rotateY, { stiffness: 180, damping: 18, mass: 0.35 });

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(y * -7);
    rotateY.set(x * 9);
  };

  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.article
      className="product-card"
      initial={reduced ? false : { opacity: 0, y: 36, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.78, delay: Math.min(index * 0.055, 0.42), ease: EASE_OUT_EXPO }}
    >
      <motion.div
        className="product-card__inner"
        style={{ rotateX: springX, rotateY: springY }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        <Link to={`/product/${product.slug}`} className="product-card__link">
          <div className="product-card__media">
            <SmartImage src={primary?.url} alt={primary?.alt || name} sizes="(max-width: 640px) 90vw, 25vw" />
            <span className="product-card__gradient" aria-hidden="true" />
            <span className="product-card__badges">
              {product.isNew ? <span className="chip chip--accent">{t('common.new')}</span> : null}
              {product.isFeatured ? <span className="chip">{t('common.featured')}</span> : null}
            </span>
            {!product.inStock ? <span className="product-card__stock">{t('common.outOfStock')}</span> : null}
            <span className="product-card__go" aria-hidden="true">
              <ArrowUpRight size={18} />
            </span>
          </div>
          <div className="product-card__body">
            <span className="product-card__category">{categoryLabel}</span>
            <h3 className="product-card__title">{name}</h3>
            <div className="product-card__foot">
              <span className="product-card__price">
                {formatNumber(product.price)}{' '}
                <em>{t('common.currency')}</em>
              </span>
              <span className="product-card__unit">/ {unitLabel(product.unit)}</span>
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.article>
  );
}
