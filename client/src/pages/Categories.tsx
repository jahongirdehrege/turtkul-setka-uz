import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApi } from '../hooks/useApi';
import { useLocalized } from '../hooks/useLocalized';
import { getCategories } from '../services/catalog.service';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { SmartImage } from '../components/SmartImage';
import { Reveal } from '../components/Reveal';
import { ArrowRight, ArrowUpRight } from '../components/Icons';

export default function Categories() {
  const { t } = useTranslation();
  const { locale, categoryName } = useLocalized();
  const { data, loading, error, reload } = useApi(() => getCategories(), []);
  const categories = data ?? [];
  const totalProducts = categories.reduce((sum, category) => sum + category.productCount, 0);

  return (
    <>
      <Seo title={t('categories.title')} description={t('categories.subtitle')} />

      <PageHero
        eyebrow={t('categories.eyebrow')}
        title={t('categories.title')}
        subtitle={t('categories.subtitle')}
        crumbs={[{ label: t('common.home'), to: '/' }, { label: t('categories.title') }]}
        aside={
          <div className="categories-aside">
            <span className="categories-aside__label">{t('nav.categories')}</span>
            <strong>{categories.length.toString().padStart(2, '0')}</strong>
            <span className="categories-aside__line" aria-hidden="true" />
            <span className="categories-aside__meta">
              {t('common.results', { count: totalProducts })}
            </span>
          </div>
        }
      />

      <section className="section">
        <div className="container">
          {loading ? (
            <div className="category-grid category-grid--tiles">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="category-tile category-tile--skeleton" key={index}>
                  <div className="skeleton-block" style={{ height: 240 }} />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="error-state">
              <h3>{t('common.error')}</h3>
              <p>{t('common.errorText')}</p>
              <button type="button" className="btn btn--sm" onClick={reload}>
                {t('common.retry')}
              </button>
            </div>
          ) : (
            <div className="category-grid category-grid--tiles">
              {categories.map((category, index) => {
                const description = category.translations[locale]?.description || category.translations.uz.description;
                return (
                  <Reveal
                    key={category.id}
                    delay={Math.min(index * 0.05, 0.3)}
                    distance={48}
                    direction={index % 3 === 0 ? 'tilt-left' : index % 3 === 1 ? 'up' : 'tilt-right'}
                  >
                    <Link
                      to={`/catalog?category=${encodeURIComponent(category.slug)}`}
                      className="category-tile"
                    >
                      <div className="category-tile__media">
                        <SmartImage
                          src={category.image ?? `/images/seed/category-${category.slug}.webp`}
                          alt={categoryName(category)}
                          sizes="(max-width: 768px) 90vw, 45vw"
                        />
                        <span className="category-tile__index" aria-hidden="true">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="category-tile__body">
                        <div className="category-tile__top">
                          <h2>{categoryName(category)}</h2>
                          <span className="category-tile__count">
                            {t('categories.productsCount', { count: category.productCount })}
                          </span>
                        </div>
                        {description ? <p>{description}</p> : null}
                        <span className="category-tile__link">
                          {t('categories.viewProducts')}
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          )}

          <Reveal className="categories-cta" direction="scale" distance={40}>
            <div>
              <h3>{t('catalog.title')}</h3>
              <p>{t('catalog.subtitle')}</p>
            </div>
            <Link to="/catalog" className="btn btn--primary">
              {t('common.viewAll')}
              <ArrowRight size={17} />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
