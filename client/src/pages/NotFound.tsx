import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Seo } from '../components/Seo';
import { ArrowRight } from '../components/Icons';

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <>
      <Seo title={t('notFound.subtitle')} noIndex />
      <section className="not-found">
        <div className="not-found__grid" aria-hidden="true" />
        <div className="container not-found__inner">
          <span className="not-found__code" aria-hidden="true">
            {t('notFound.title')}
          </span>
          <span className="eyebrow">TURTKUL SETKA UZ</span>
          <h1>{t('notFound.subtitle')}</h1>
          <p>{t('notFound.text')}</p>
          <Link to="/" className="btn btn--primary btn--lg">
            {t('notFound.home')}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
