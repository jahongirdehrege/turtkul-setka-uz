import { useTranslation } from 'react-i18next';
import type { Category } from '../types';
import { useLocalized } from '../hooks/useLocalized';
import { formatNumber } from '../utils/format';

export interface FilterValues {
  category: string;
  minPrice: string;
  maxPrice: string;
  inStock: boolean;
  sort: string;
}

interface CatalogFiltersProps {
  categories: Category[];
  values: FilterValues;
  priceBounds: { min: number; max: number } | null;
  onChange: (patch: Partial<FilterValues>) => void;
  onReset: () => void;
  variant?: 'sidebar' | 'panel';
}

export function CatalogFilters({ categories, values, priceBounds, onChange, onReset, variant = 'sidebar' }: CatalogFiltersProps) {
  const { t } = useTranslation();
  const { categoryName } = useLocalized();

  return (
    <div className={`filters filters--${variant}`}>
      <div className="filters__head">
        <span className="filters__title">{t('catalog.filters')}</span>
        <button type="button" className="filters__reset" onClick={onReset}>
          {t('catalog.reset')}
        </button>
      </div>

      <fieldset className="filters__group">
        <legend>{t('catalog.category')}</legend>
        <div className="filters__categories">
          <button
            type="button"
            className={`filters__category ${values.category === '' ? 'is-active' : ''}`}
            onClick={() => onChange({ category: '' })}
            aria-pressed={values.category === ''}
          >
            <span>{t('common.all')}</span>
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`filters__category ${values.category === category.slug ? 'is-active' : ''}`}
              onClick={() => onChange({ category: category.slug })}
              aria-pressed={values.category === category.slug}
            >
              <span>{categoryName(category)}</span>
              <em>{category.productCount}</em>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="filters__group">
        <span className="filters__legend">{t('catalog.price')}</span>
        <div className="filters__price">
          <label>
            <span>{t('common.min')}</span>
            <input
              className="input"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder={priceBounds ? formatNumber(priceBounds.min) : '0'}
              value={values.minPrice}
              onChange={(event) => onChange({ minPrice: event.target.value })}
            />
          </label>
          <span className="filters__dash" aria-hidden="true" />
          <label>
            <span>{t('common.max')}</span>
            <input
              className="input"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder={priceBounds ? formatNumber(priceBounds.max) : '0'}
              value={values.maxPrice}
              onChange={(event) => onChange({ maxPrice: event.target.value })}
            />
          </label>
        </div>
      </div>

      <div className="filters__group">
        <span className="filters__legend">{t('catalog.availability')}</span>
        <label className="filters__check">
          <input
            type="checkbox"
            checked={values.inStock}
            onChange={(event) => onChange({ inStock: event.target.checked })}
          />
          <span>{t('catalog.onlyInStock')}</span>
        </label>
      </div>

      <div className="filters__group">
        <span className="filters__legend">{t('catalog.sort')}</span>
        <select className="select" value={values.sort} onChange={(event) => onChange({ sort: event.target.value })}>
          <option value="newest">{t('catalog.sortNewest')}</option>
          <option value="popular">{t('catalog.sortPopular')}</option>
          <option value="price_asc">{t('catalog.sortPriceAsc')}</option>
          <option value="price_desc">{t('catalog.sortPriceDesc')}</option>
        </select>
      </div>
    </div>
  );
}
