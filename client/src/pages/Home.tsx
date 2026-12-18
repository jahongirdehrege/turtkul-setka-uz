import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApi } from '../hooks/useApi';
import { useLocalized } from '../hooks/useLocalized';
import { useSettings } from '../contexts/SettingsContext';
import { getCategories, getProducts } from '../services/catalog.service';
import { formatNumber } from '../utils/format';
import { Seo } from '../components/Seo';
import { HeroScene } from '../components/HeroScene';
import { Marquee } from '../components/Marquee';
import { SectionHeading } from '../components/SectionHeading';
import { CategoryCard } from '../components/CategoryCard';
import { ProductGrid } from '../components/ProductGrid';
import { Intro, Reveal } from '../components/Reveal';
import { StatCounter } from '../components/StatCounter';
import { MagneticButton } from '../components/MagneticButton';
import { SmartImage } from '../components/SmartImage';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Factory,
  Headset,
  Shield,
  Truck,
} from '../components/Icons';

const WHY_ICONS = [Factory, Shield, Truck, Headset];

export default function Home() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { pick } = useLocalized();

  const categories = useApi(() => getCategories(), []);
  const featured = useApi(() => getProducts({ limit: 8, sort: 'popular' }), []);
  const fresh = useApi(() => getProducts({ limit: 4, isNew: true, sort: 'newest' }), []);

  const why = t('home.why', { returnObjects: true }) as Array<{ title: string; text: string }>;
  const steps = t('home.steps', { returnObjects: true }) as Array<{ title: string; text: string }>;
  const marquee = t('home.marquee', { returnObjects: true }) as string[];
  const points = settings.about.points.map((point) => pick(point)).filter(Boolean);

  return (
    <>
      <Seo />

      <section className="hero">
        <div className="hero__ambient" aria-hidden="true" />
        <span className="hero__beam" aria-hidden="true" />
        <div className="container hero__inner">
          <div className="hero__copy">
            <Intro direction="left" distance={46} delay={0.02}>
              <span className="hero__badge">
                <i aria-hidden="true" />
                {pick(settings.hero.badge)}
              </span>
            </Intro>
            <Intro direction="left" distance={96} rotate={-1.6} delay={0.08}>
              <h1 className="hero__title">
                {pick(settings.hero.title)}{' '}
                <span className="gradient-text hero__accent">{pick(settings.hero.accent)}</span>
              </h1>
            </Intro>
            <Intro direction="right" distance={70} delay={0.18}>
              <p className="hero__subtitle">{pick(settings.hero.subtitle)}</p>
            </Intro>
            <Intro direction="up" distance={52} delay={0.27} className="hero__actions">
              <MagneticButton>
                <Link to="/catalog" className="btn btn--primary btn--lg">
                  {pick(settings.hero.ctaPrimary)}
                  <ArrowRight size={18} />
                </Link>
              </MagneticButton>
              <Link to="/contact" className="btn btn--ghost btn--lg">
                {pick(settings.hero.ctaSecondary)}
                <ArrowUpRight size={18} />
              </Link>
            </Intro>
            <Intro direction="left" distance={54} delay={0.36} className="hero__trust">
              <div className="hero__trust-item">
                <strong>{categories.data?.length ?? 9}</strong>
                <span>{t('home.statsNote')}</span>
              </div>
              <div className="hero__trust-line" aria-hidden="true" />
              <div className="hero__trust-item">
                <strong>{formatNumber(featured.data?.total ?? 27)}</strong>
                <span>{t('common.products')}</span>
              </div>
              <div className="hero__trust-line" aria-hidden="true" />
              <div className="hero__trust-item">
                <strong>24/7</strong>
                <span>Telegram</span>
              </div>
            </Intro>
          </div>

          <Intro direction="right" distance={110} rotate={2.4} delay={0.12} spring className="hero__visual">
            <HeroScene />
          </Intro>
        </div>

        <div className="hero__scroll" aria-hidden="true">
          <span>{t('home.scroll')}</span>
          <ArrowDown size={16} />
        </div>
      </section>

      <Marquee items={marquee} />

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow={t('home.categoriesEyebrow')}
            title={t('home.categoriesTitle')}
            subtitle={t('home.categoriesSubtitle')}
            action={{ label: t('common.viewAll'), to: '/categories' }}
          />
          <div className="category-grid">
            {(categories.data ?? []).slice(0, 6).map((category, index) => (
              <Reveal
                key={category.id}
                delay={Math.min(index * 0.06, 0.3)}
                distance={46}
                direction={index % 3 === 0 ? 'tilt-left' : index % 3 === 1 ? 'up' : 'tilt-right'}
              >
                <CategoryCard category={category} index={index} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <SectionHeading
            eyebrow={t('home.featuredEyebrow')}
            title={t('home.featuredTitle')}
            subtitle={t('home.featuredSubtitle')}
            action={{ label: t('common.viewAll'), to: '/catalog?sort=popular' }}
          />
          <ProductGrid
            products={featured.data?.items ?? []}
            loading={featured.loading}
            error={featured.error}
            onRetry={featured.reload}
          />
        </div>
      </section>

      <section className="section about-strip">
        <div className="container about-strip__inner">
          <Reveal className="about-strip__visual" direction="left" distance={70}>
            <div className="about-strip__main">
              <SmartImage src="/images/seed/qurilish-setkasi-3mm-1.webp" alt="TURTKUL SETKA UZ" sizes="(max-width: 900px) 90vw, 40vw" />
            </div>
            <div className="about-strip__secondary">
              <SmartImage src="/images/seed/payvandlangan-setka-25x25-1.webp" alt="Payvandlangan setka" sizes="220px" />
            </div>
            <div className="about-strip__badge">
              <strong>To‘rtko‘l</strong>
              <span>Qoraqalpog‘iston</span>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="about-strip__content" direction="right" distance={70}>
            <span className="eyebrow">{t('home.aboutEyebrow')}</span>
            <h2>{pick(settings.about.title)}</h2>
            <p className="about-strip__text">{pick(settings.about.text)}</p>
            <ul className="about-strip__points">
              {points.map((point) => (
                <li key={point}>
                  <span className="about-strip__check">
                    <Check size={13} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <Link to="/about" className="btn btn--ghost">
              {t('home.aboutMore')}
              <ArrowRight size={17} />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow={t('home.whyEyebrow')}
            title={t('home.whyTitle')}
            subtitle={t('home.whySubtitle')}
            align="center"
          />
          <div className="why-grid">
            {why.map((item, index) => {
              const Icon = WHY_ICONS[index] ?? Shield;
              return (
                <Reveal key={item.title} delay={index * 0.07} className="why-card" direction="scale" distance={40}>
                  <span className="why-card__icon">
                    <Icon size={24} />
                  </span>
                  <span className="why-card__index" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="stats-band">
        <div className="container stats-band__inner">
          {settings.stats.map((stat) => (
            <StatCounter key={stat.value} value={stat.value} label={pick(stat.label)} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow={t('home.processEyebrow')}
            title={t('home.processTitle')}
            subtitle={t('home.processSubtitle')}
          />
          <div className="process-grid">
            {steps.map((step, index) => (
              <Reveal
                key={step.title}
                delay={index * 0.08}
                className="process-card"
                direction={index === 1 ? 'up' : index === 0 ? 'left' : 'right'}
                distance={52}
              >
                <span className="process-card__number">0{index + 1}</span>
                <span className="process-card__line" aria-hidden="true" />
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {fresh.data && fresh.data.items.length > 0 ? (
        <section className="section section--tight">
          <div className="container">
            <SectionHeading
              eyebrow={t('home.newEyebrow')}
              title={t('home.newTitle')}
              subtitle={t('home.newSubtitle')}
              action={{ label: t('common.viewAll'), to: '/catalog' }}
            />
            <ProductGrid
              products={fresh.data.items}
              loading={fresh.loading}
              error={fresh.error}
              onRetry={fresh.reload}
            />
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="container">
          <Reveal className="cta-panel" direction="scale" distance={50}>
            <div className="cta-panel__mesh" aria-hidden="true" />
            <div className="cta-panel__text">
              <span className="eyebrow">{t('contact.eyebrow')}</span>
              <h2>{t('home.ctaTitle')}</h2>
              <p>{t('home.ctaText')}</p>
            </div>
            <div className="cta-panel__actions">
              <Link to="/contact" className="btn btn--primary btn--lg">
                {t('contact.callCta')}
                <ArrowUpRight size={18} />
              </Link>
              <Link to="/catalog" className="btn btn--ghost btn--lg">
                {t('nav.catalog')}
                <ArrowRight size={18} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
