import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { useApi, useDebouncedValue, useLockBodyScroll } from '../hooks/useApi';
import { useLocalized } from '../hooks/useLocalized';
import { getCategories, getProducts } from '../services/catalog.service';
import type { Product } from '../types';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { CatalogFilters, type FilterValues } from '../components/CatalogFilters';
import { ProductGrid } from '../components/ProductGrid';
import { EmptyState } from '../components/ErrorState';
import { Close, Filter, Search } from '../components/Icons';

const PAGE_SIZE = 9;

const SORTS = ['newest', 'popular', 'price_asc', 'price_desc'];

export default function Catalog() {
  const { t } = useTranslation();
  const { categoryName } = useLocalized();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') ?? '';
  const initialSort = SORTS.includes(searchParams.get('sort') ?? '') ? (searchParams.get('sort') as string) : 'newest';

  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const debouncedSearch = useDebouncedValue(search, 400);
  const [filters, setFilters] = useState<FilterValues>({
    category: initialCategory,
    minPrice: '',
    maxPrice: '',
    inStock: false,
    sort: initialSort,
  });
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Product[]>([]);
  const [meta, setMeta] = useState<{ total: number; totalPages: number; priceBounds: { min: number; max: number } } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const requestRef = useRef(0);

  useLockBodyScroll(drawer);

  const categories = useApi(() => getCategories(), []);

  useEffect(() => {
    const next = new URLSearchParams();
    if (filters.category) next.set('category', filters.category);
    if (filters.sort && filters.sort !== 'newest') next.set('sort', filters.sort);
    if (debouncedSearch.trim()) next.set('q', debouncedSearch.trim());
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.sort, debouncedSearch]);

  useEffect(() => {
    const requestId = ++requestRef.current;
    setError(null);
    if (page === 1) {
      setLoading(true);
      setItems([]);
    } else {
      setLoadingMore(true);
    }

    const min = filters.minPrice === '' ? undefined : Number(filters.minPrice);
    const max = filters.maxPrice === '' ? undefined : Number(filters.maxPrice);

    getProducts({
      page,
      limit: PAGE_SIZE,
      q: debouncedSearch.trim() || undefined,
      category: filters.category || undefined,
      minPrice: Number.isFinite(min) ? min : undefined,
      maxPrice: Number.isFinite(max) ? max : undefined,
      inStock: filters.inStock || undefined,
      sort: filters.sort,
    })
      .then((response) => {
        if (requestId !== requestRef.current) return;
        setItems((current) => (page === 1 ? response.items : [...current, ...response.items]));
        setMeta({ total: response.total, totalPages: response.totalPages, priceBounds: response.priceBounds });
      })
      .catch(() => {
        if (requestId !== requestRef.current) return;
        setError(t('errors.network'));
      })
      .finally(() => {
        if (requestId !== requestRef.current) return;
        setLoading(false);
        setLoadingMore(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.category, filters.minPrice, filters.maxPrice, filters.inStock, filters.sort, debouncedSearch, reloadTick]);

  const updateFilters = (patch: Partial<FilterValues>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const reset = () => {
    setSearch('');
    setFilters({ category: '', minPrice: '', maxPrice: '', inStock: false, sort: 'newest' });
    setPage(1);
  };

  const activeCategory = useMemo(
    () => categories.data?.find((category) => category.slug === filters.category),
    [categories.data, filters.category],
  );

  const hasFilters =
    filters.category !== '' || filters.minPrice !== '' || filters.maxPrice !== '' || filters.inStock || search.trim() !== '';

  const canLoadMore = meta ? page < meta.totalPages : false;

  return (
    <>
      <Seo title={t('catalog.title')} description={t('catalog.subtitle')} />

      <PageHero
        eyebrow={t('catalog.eyebrow')}
        title={t('catalog.title')}
        subtitle={t('catalog.subtitle')}
        crumbs={[{ label: t('common.home'), to: '/' }, { label: t('catalog.title') }]}
      />

      <section className="section catalog-section">
        <div className="container">
          <div className="catalog-toolbar">
            <label className="catalog-search">
              <Search size={18} />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder={t('catalog.searchPlaceholder')}
                aria-label={t('common.search')}
              />
              {search ? (
                <button type="button" onClick={() => setSearch('')} aria-label={t('common.clear')}>
                  <Close size={16} />
                </button>
              ) : null}
            </label>

            <div className="catalog-toolbar__right">
              <span className="catalog-toolbar__count">
                {t('catalog.results', { count: meta?.total ?? 0 })}
              </span>
              <select
                className="select catalog-toolbar__sort"
                value={filters.sort}
                onChange={(event) => updateFilters({ sort: event.target.value })}
                aria-label={t('catalog.sort')}
              >
                <option value="newest">{t('catalog.sortNewest')}</option>
                <option value="popular">{t('catalog.sortPopular')}</option>
                <option value="price_asc">{t('catalog.sortPriceAsc')}</option>
                <option value="price_desc">{t('catalog.sortPriceDesc')}</option>
              </select>
              <button type="button" className="btn btn--sm catalog-toolbar__filter" onClick={() => setDrawer(true)}>
                <Filter size={16} />
                {t('common.showFilters')}
              </button>
            </div>
          </div>

          {hasFilters ? (
            <div className="active-filters">
              <span className="active-filters__label">{t('catalog.activeFilters')}:</span>
              {activeCategory ? (
                <button type="button" className="active-filters__chip" onClick={() => updateFilters({ category: '' })}>
                  {categoryName(activeCategory)}
                  <Close size={12} />
                </button>
              ) : null}
              {filters.minPrice !== '' || filters.maxPrice !== '' ? (
                <button
                  type="button"
                  className="active-filters__chip"
                  onClick={() => updateFilters({ minPrice: '', maxPrice: '' })}
                >
                  {filters.minPrice || '0'} — {filters.maxPrice || '∞'}
                  <Close size={12} />
                </button>
              ) : null}
              {filters.inStock ? (
                <button type="button" className="active-filters__chip" onClick={() => updateFilters({ inStock: false })}>
                  {t('catalog.onlyInStock')}
                  <Close size={12} />
                </button>
              ) : null}
              {search.trim() ? (
                <button type="button" className="active-filters__chip" onClick={() => setSearch('')}>
                  “{search.trim()}”
                  <Close size={12} />
                </button>
              ) : null}
              <button type="button" className="active-filters__clear" onClick={reset}>
                {t('catalog.reset')}
              </button>
            </div>
          ) : null}

          <div className="catalog-layout">
            <aside className="catalog-sidebar">
              <CatalogFilters
                categories={categories.data ?? []}
                values={filters}
                priceBounds={meta?.priceBounds ?? null}
                onChange={updateFilters}
                onReset={reset}
              />
            </aside>

            <div className="catalog-results">
              <ProductGrid
                products={items}
                loading={loading}
                error={error}
                onRetry={() => setReloadTick((value) => value + 1)}
                empty={
                  <EmptyState
                    title={t('catalog.empty')}
                    message={t('catalog.emptyHint')}
                    action={
                      <button type="button" className="btn btn--sm" onClick={reset}>
                        {t('catalog.reset')}
                      </button>
                    }
                  />
                }
              />

              {items.length > 0 ? (
                <div className="catalog-more">
                  {canLoadMore ? (
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => setPage((value) => value + 1)}
                      disabled={loadingMore}
                    >
                      {loadingMore ? t('common.loading') : t('catalog.loadMore')}
                    </button>
                  ) : (
                    <span className="catalog-more__done">{t('catalog.allLoaded')}</span>
                  )}
                  {meta ? (
                    <span className="catalog-more__meta">
                      {t('catalog.page')} {page} / {meta.totalPages}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {drawer ? (
          <motion.div
            className="filters-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button type="button" className="filters-drawer__backdrop" onClick={() => setDrawer(false)} aria-label={t('common.close')} />
            <motion.div
              className="filters-drawer__panel"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={t('catalog.filters')}
            >
              <div className="filters-drawer__head">
                <span>{t('catalog.filters')}</span>
                <button type="button" className="icon-btn" onClick={() => setDrawer(false)} aria-label={t('common.close')}>
                  <Close size={18} />
                </button>
              </div>
              <div className="filters-drawer__body">
                <CatalogFilters
                  categories={categories.data ?? []}
                  values={filters}
                  priceBounds={meta?.priceBounds ?? null}
                  onChange={updateFilters}
                  onReset={reset}
                  variant="panel"
                />
              </div>
              <div className="filters-drawer__foot">
                <button type="button" className="btn btn--primary btn--block" onClick={() => setDrawer(false)}>
                  {t('common.apply')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
