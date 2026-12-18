import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Product } from '../types';
import { useLocalized } from '../hooks/useLocalized';
import { formatNumber } from '../utils/format';
import { observeReveal } from '../utils/reveal';
import { SmartImage } from './SmartImage';
import { ArrowUpRight } from './Icons';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { t } = useTranslation();
  const { productName, categoryName, unitLabel } = useLocalized();
  const ref = useRef<HTMLElement>(null);

  const name = productName(product);
  const primary = product.images.find((image) => image.isPrimary) ?? product.images[0];
  const categoryLabel = categoryName(product.category);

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
    '--rv-y': '26px',
    '--rv-s': '0.97',
    '--rv-delay': `${Math.min(index * 0.045, 0.32)}s`,
    '--rv-d': '0.7s',
  } as CSSProperties;

  return (
    <article ref={ref} className="product-card reveal" style={style}>
      <div className="product-card__inner">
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
      </div>
    </article>
  );
}
