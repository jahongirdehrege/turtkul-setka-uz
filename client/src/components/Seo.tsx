import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { useLocalized } from '../hooks/useLocalized';

interface SeoProps {
  title?: string;
  description?: string;
  image?: string | null;
  type?: 'website' | 'article';
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const FALLBACK_IMAGE = '/images/seed/category-qurilish-setkalari.webp';

export function Seo({ title, description, image, type = 'website', noIndex, jsonLd }: SeoProps) {
  const { settings } = useSettings();
  const { pick, locale } = useLocalized();
  const { t } = useTranslation();

  const siteName = settings.siteName || 'TURTKUL SETKA UZ';
  const fullTitle = title ? `${title} — ${siteName}` : pick(settings.seo.title, siteName);
  const desc = description ?? pick(settings.seo.description, t('footer.tagline'));
  const keywords = pick(settings.seo.keywords);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const canonical = typeof window !== 'undefined' ? `${origin}${window.location.pathname}` : '';
  const imageUrl = image ? (image.startsWith('http') ? image : `${origin}${image}`) : `${origin}${FALLBACK_IMAGE}`;

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteName,
    url: origin || undefined,
    telephone: settings.phone,
    email: settings.email || undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Turtkul',
      addressRegion: 'Karakalpakstan',
      addressCountry: 'UZ',
      streetAddress: pick(settings.address),
    },
    sameAs: [settings.telegram, settings.instagram, settings.facebook, settings.youtube, settings.tiktok].filter(Boolean),
  };

  return (
    <Helmet htmlAttributes={{ lang: locale }}>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      {keywords ? <meta name="keywords" content={keywords} /> : null}
      {noIndex ? <meta name="robots" content="noindex, nofollow" /> : <meta name="robots" content="index, follow" />}
      {canonical ? <link rel="canonical" href={canonical} /> : null}

      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:image" content={imageUrl} />
      {canonical ? <meta property="og:url" content={canonical} /> : null}
      <meta property="og:locale" content={locale === 'uz' ? 'uz_UZ' : locale === 'ru' ? 'ru_RU' : 'en_US'} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={imageUrl} />

      <script type="application/ld+json">{JSON.stringify(organization)}</script>
      {jsonLd ? <script type="application/ld+json">{JSON.stringify(jsonLd)}</script> : null}
    </Helmet>
  );
}
