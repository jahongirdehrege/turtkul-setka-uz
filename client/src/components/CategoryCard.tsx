import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Category } from '../types';
import { useLocalized } from '../hooks/useLocalized';
import { SmartImage } from './SmartImage';
import { ArrowUpRight } from './Icons';

export function CategoryCard({ category, index = 0 }: { category: Category; index?: number }) {
  const { t } = useTranslation();
  const { categoryName } = useLocalized();
  const name = categoryName(category);

  return (
    <Link
      to={`/catalog?category=${encodeURIComponent(category.slug)}`}
      className="category-card"
      style={{ ['--card-index' as string]: index }}
    >
      <div className="category-card__media">
        <SmartImage
          src={category.image ?? `/images/seed/category-${category.slug}.webp`}
          alt={name}
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
        />
        <span className="category-card__shade" aria-hidden="true" />
        <span className="category-card__index" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="category-card__arrow" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </div>
      <div className="category-card__body">
        <h3>{name}</h3>
        <span className="category-card__count">{t('categories.productsCount', { count: category.productCount })}</span>
      </div>
    </Link>
  );
}
