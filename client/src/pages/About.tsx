import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { useLocalized } from '../hooks/useLocalized';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { SmartImage } from '../components/SmartImage';
import { StatCounter } from '../components/StatCounter';
import { ArrowRight, ArrowUpRight, Check, Quote } from '../components/Icons';

export default function About() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { pick } = useLocalized();
  const values = t('about.values', { returnObjects: true }) as Array<{ title: string; text: string }>;

  return (
    <>
      <Seo title={t('about.title')} description={t('about.subtitle')} />

      <PageHero
        eyebrow={t('about.eyebrow')}
        title={t('about.title')}
        subtitle={t('about.subtitle')}
        crumbs={[{ label: t('common.home'), to: '/' }, { label: t('about.title') }]}
      />

      <section className="section">
        <div className="container about-page">
          <Reveal className="about-page__visual" direction="left" distance={70}>
            <div className="about-page__image about-page__image--main">
              <SmartImage src="/images/seed/rabitsa-rulon-1x10-1.webp" alt="TURTKUL SETKA UZ" eager sizes="(max-width: 900px) 90vw, 45vw" />
            </div>
            <div className="about-page__image about-page__image--small">
              <SmartImage src="/images/seed/armatura-setkasi-100x100-8mm-1.webp" alt="Armatura setkasi" sizes="260px" />
            </div>
            <div className="about-page__stamp">
              <span>TURTKUL</span>
              <strong>UZ</strong>
              <span>EST. 2015</span>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="about-page__story" direction="right" distance={70}>
            <span className="eyebrow">{t('about.eyebrow')}</span>
            <h2>{pick(settings.about.title)}</h2>
            <p>{pick(settings.about.text)}</p>
            <p>{t('about.story1')}</p>
            <p>{t('about.story2')}</p>
            <ul className="about-page__points">
              {settings.about.points.map((point) => (
                <li key={pick(point)}>
                  <span className="about-strip__check">
                    <Check size={13} />
                  </span>
                  {pick(point)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="section-heading">
            <div className="section-heading__text">
              <span className="eyebrow">{t('about.valuesTitle')}</span>
              <h2>{t('about.valuesTitle')}</h2>
              <p className="section-heading__subtitle">{t('about.valuesSubtitle')}</p>
            </div>
          </div>

          <div className="values-grid">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.08} className="value-card" direction="scale" distance={40}>
                <span className="value-card__index">0{index + 1}</span>
                <Quote size={26} className="value-card__quote" />
                <h3>{value.title}</h3>
                <p>{value.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section activity">
        <div className="container activity__inner">
          <Reveal className="activity__content" direction="left" distance={64}>
            <span className="eyebrow">{t('about.activityEyebrow')}</span>
            <h2>{t('about.activityTitle')}</h2>
            <p>{t('about.activityText')}</p>
            <div className="activity__tags">
              {['Qurilish', 'Armatura', 'Payvandlangan', 'Dekorativ', 'Chivin', 'Qishloq xo‘jaligi'].map((tag) => (
                <span className="chip" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <Link to="/catalog" className="btn btn--primary">
              {t('nav.catalog')}
              <ArrowUpRight size={17} />
            </Link>
          </Reveal>
          <Reveal delay={0.1} className="activity__media" direction="right" distance={64}>
            <SmartImage src="/images/seed/panjara-3d-panel-1.webp" alt="3D panel" sizes="(max-width: 900px) 90vw, 45vw" />
            <div className="activity__media-tag">
              <span>01 — 09</span>
              <strong>{t('categories.title')}</strong>
            </div>
          </Reveal>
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
          <Reveal className="cta-panel" direction="scale" distance={40}>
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
