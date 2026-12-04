import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';
import { ErrorState } from './ErrorState';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  skeletonCount?: number;
  empty?: ReactNode;
}

export function ProductGrid({
  products,
  loading = false,
  error = null,
  onRetry,
  skeletonCount = 8,
  empty,
}: ProductGridProps) {
  const { t } = useTranslation();

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} compact />;
  }

  if (loading && products.length === 0) {
    return (
      <div className="product-grid" aria-busy="true" aria-label={t('common.loading')}>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div className="product-card product-card--skeleton" key={`skeleton-${index}`}>
            <div className="skeleton-block product-card__skeleton-image" />
            <div className="product-card__skeleton-body">
              <span className="skeleton-block" style={{ width: '38%', height: 10 }} />
              <span className="skeleton-block" style={{ width: '82%', height: 18 }} />
              <span className="skeleton-block" style={{ width: '52%', height: 14 }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!loading && products.length === 0) {
    return <>{empty}</>;
  }

  return (
    <div className="product-grid">
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
}
