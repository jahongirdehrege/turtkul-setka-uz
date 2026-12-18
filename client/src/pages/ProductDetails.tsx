import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApi } from '../hooks/useApi';
import { useLocalized } from '../hooks/useLocalized';
import { getProduct } from '../services/catalog.service';
import { Seo } from '../components/Seo';
import { Breadcrumb } from '../components/Breadcrumb';
import { Gallery } from '../components/Gallery';
import { ContactButtons } from '../components/ContactButtons';
import { ProductGrid } from '../components/ProductGrid';
import { Reveal } from '../components/Reveal';
import { ErrorState } from '../components/ErrorState';
import { formatDate, formatNumber } from '../utils/format';
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  Headset,
  Shield,
  Truck,
} from '../components/Icons';

export default function ProductDetails() {
  const { slug = '' } = useParams();
  const { t } = useTranslation();
  const { pick, productName, productDescription, categoryName, unitLabel, locale } = useLocalized();
  const [copied, setCopied] = useState(false);

  const { data, loading, error, reload } = useApi(() => getProduct(slug), [slug]);

  const product = data?.product ?? null;
  const related = data?.related ?? [];

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <section className="section product-detail product-detail--loading">
        <div className="container">
          <div className="product-detail__skeleton">
            <div className="skeleton-block" style={{ aspectRatio: '1 / 1', borderRadius: 26 }} />
            <div className="product-detail__skeleton-info">
              <span className="skeleton-block" style={{ width: '30%', height: 14 }} />
              <span className="skeleton-block" style={{ width: '82%', height: 48 }} />
              <span className="skeleton-block" style={{ width: '45%', height: 32 }} />
              <span className="skeleton-block" style={{ width: '100%', height: 90 }} />
              <span className="skeleton-block" style={{ width: '60%', height: 48 }} />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="section">
        <div className="container">
          <ErrorState
            title={t('product.notFound')}
            message={t('product.notFoundText')}
            onRetry={reload}
          />
          <div className="product-detail__back">
            <Link to="/catalog" className="btn btn--ghost">
              {t('product.backToCatalog')}
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const name = productName(product);
  const description = productDescription(product);
  const category = product.category;
  const specs = (product.specs ?? [])
    .map((spec) => ({ key: pick(spec.key), value: pick(spec.value) }))
    .filter((spec) => spec.key && spec.value);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    image: product.images.map((image) => (image.url.startsWith('http') ? image.url : `${window.location.origin}${image.url}`)),
    sku: product.id,
    category: category ? categoryName(category) : undefined,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'UZS',
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: window.location.href,
    },
  };

  return (
    <>
      <Seo
        title={name}
        description={description ? description.slice(0, 180) : undefined}
        image={product.images[0]?.url}
        type="article"
        jsonLd={jsonLd}
      />

      <section className="section product-detail">
        <div className="container">
          <Breadcrumb
            items={[
              { label: t('common.home'), to: '/' },
              { label: t('nav.catalog'), to: '/catalog' },
              ...(category
                ? [{ label: categoryName(category), to: `/catalog?category=${encodeURIComponent(category.slug)}` }]
                : []),
              { label: name },
            ]}
          />

          <div className="product-detail__grid">
            <Reveal className="product-detail__media" direction="left" distance={64}>
              <Gallery images={product.images} name={name} />
            </Reveal>

            <Reveal delay={0.1} className="product-detail__info" direction="right" distance={64}>
              <div className="product-detail__eyebrow">
                {category ? (
                  <Link to={`/catalog?category=${encodeURIComponent(category.slug)}`} className="chip chip--accent">
                    {categoryName(category)}
                  </Link>
                ) : null}
                {product.isNew ? <span className="chip">{t('common.new')}</span> : null}
                {product.isFeatured ? <span className="chip">{t('common.featured')}</span> : null}
              </div>

              <h1 className="product-detail__title">{name}</h1>

              <div className="product-detail__price-row">
                <div className="product-detail__price">
                  <span>{formatNumber(product.price)}</span>
                  <em>{t('common.currency')}</em>
                  <small>/ {unitLabel(product.unit)}</small>
                </div>
                <span className={`chip ${product.inStock ? 'chip--success' : 'chip--danger'}`}>
                  {product.inStock ? t('common.inStock') : t('common.outOfStock')}
                </span>
              </div>

              {description ? <p className="product-detail__lead">{description}</p> : null}

              <ContactButtons product={product} className="product-detail__actions" />

              <button type="button" className="product-detail__share" onClick={() => void share()}>
                <Copy size={15} />
                {copied ? t('common.copied') : t('product.shareText')}
              </button>

              <dl className="product-detail__meta">
                <div>
                  <dt>{t('product.unit')}</dt>
                  <dd>{unitLabel(product.unit)}</dd>
                </div>
                <div>
                  <dt>{t('product.category')}</dt>
                  <dd>{category ? categoryName(category) : '—'}</dd>
                </div>
                <div>
                  <dt>{t('product.views')}</dt>
                  <dd className="product-detail__views">
                    <Eye size={14} />
                    {product.views}
                  </dd>
                </div>
                <div>
                  <dt>{t('product.availability')}</dt>
                  <dd>{product.inStock ? t('common.inStock') : t('common.outOfStock')}</dd>
                </div>
                <div>
                  <dt>ID</dt>
                  <dd className="product-detail__id">{product.id.slice(0, 12)}</dd>
                </div>
                <div>
                  <dt>{t('admin.dashboard.updated')}</dt>
                  <dd>{formatDate(product.updatedAt, locale)}</dd>
                </div>
              </dl>

              <div className="product-detail__trust">
                <div>
                  <Shield size={18} />
                  <span>
                    <strong>{t('product.warranty')}</strong>
                    {t('product.warrantyText')}
                  </span>
                </div>
                <div>
                  <Truck size={18} />
                  <span>
                    <strong>{t('product.delivery')}</strong>
                    {t('product.deliveryText')}
                  </span>
                </div>
                <div>
                  <Headset size={18} />
                  <span>
                    <strong>{t('product.advice')}</strong>
                    {t('product.adviceText')}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section--tight product-info">
        <div className="container product-info__grid">
          <Reveal className="product-info__block">
            <span className="eyebrow">{t('product.description')}</span>
            <h2>{name}</h2>
            <p className="product-info__text">{description || t('product.notFoundText')}</p>
            <ul className="product-info__bullets">
              <li>
                <Check size={13} />
                {t('product.warrantyText')}
              </li>
              <li>
                <Check size={13} />
                {t('product.deliveryText')}
              </li>
              <li>
                <Check size={13} />
                {t('product.adviceText')}
              </li>
            </ul>
          </Reveal>

          {specs.length ? (
            <Reveal delay={0.1} className="product-info__block product-info__specs">
              <span className="eyebrow">{t('product.specs')}</span>
              <h2>{t('product.specs')}</h2>
              <div className="spec-table">
                {specs.map((spec) => (
                  <div className="spec-table__row" key={`${spec.key}-${spec.value}`}>
                    <span>{spec.key}</span>
                    <strong>{spec.value}</strong>
                  </div>
                ))}
              </div>
            </Reveal>
          ) : null}
        </div>
      </section>

      {related.length ? (
        <section className="section">
          <div className="container">
            <div className="product-related__head">
              <div>
                <span className="eyebrow">{t('product.related')}</span>
                <h2>{t('product.related')}</h2>
              </div>
              <Link to="/catalog" className="section-heading__action">
                {t('common.viewAll')}
                <ArrowRight size={17} />
              </Link>
            </div>
            <ProductGrid products={related} skeletonCount={4} />
          </div>
        </section>
      ) : null}
    </>
  );
}
