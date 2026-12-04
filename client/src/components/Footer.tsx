import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { useLocalized } from '../hooks/useLocalized';
import { phoneHref, telegramHref } from '../utils/format';
import { ArrowUpRight, Facebook, Instagram, MapPin, Phone, Send, Youtube } from './Icons';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Footer() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { pick } = useLocalized();
  const year = new Date().getFullYear();

  const socials = [
    { href: settings.instagram, label: 'Instagram', Icon: Instagram },
    { href: settings.facebook, label: 'Facebook', Icon: Facebook },
    { href: settings.youtube, label: 'YouTube', Icon: Youtube },
  ].filter((item) => item.href);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Link to="/" className="brand brand--footer">
              <span className="brand__text">
                TURTKUL <b>SETKA</b>
                <em>UZ</em>
              </span>
            </Link>
            <p className="footer__tagline">{t('footer.tagline')}</p>
            <LanguageSwitcher compact />
          </div>

          <nav className="footer__nav" aria-label="Footer navigation">
            <h3>{t('footer.navigation')}</h3>
            <Link to="/">{t('nav.home')}</Link>
            <Link to="/catalog">{t('nav.catalog')}</Link>
            <Link to="/categories">{t('nav.categories')}</Link>
            <Link to="/about">{t('nav.about')}</Link>
            <Link to="/contact">{t('nav.contact')}</Link>
          </nav>

          <div className="footer__contact">
            <h3>{t('footer.contacts')}</h3>
            <a href={phoneHref(settings.phone)}>
              <Phone size={16} />
              {settings.phone}
            </a>
            {settings.phone2 ? (
              <a href={phoneHref(settings.phone2)}>
                <Phone size={16} />
                {settings.phone2}
              </a>
            ) : null}
            <a href={telegramHref(settings.telegram)} target="_blank" rel="noopener noreferrer">
              <Send size={16} />
              {t('contact.telegram')}
            </a>
            <span className="footer__address">
              <MapPin size={16} />
              {pick(settings.address)}
            </span>
          </div>
        </div>

        {socials.length ? (
          <div className="footer__socials">
            <h3>{t('footer.socials')}</h3>
            <div className="footer__social-links">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                  <Icon size={18} />
                  {label}
                  <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          </div>
        ) : null}

        <div className="footer__bottom">
          <span>
            © {year} TURTKUL SETKA UZ. {t('footer.rights')}
          </span>
          <span className="footer__made">{t('footer.madeIn')}</span>
          <Link to="/admin" className="footer__admin">
            {t('footer.admin')}
          </Link>
        </div>
      </div>
      <div className="footer__watermark" aria-hidden="true">
        SETKA
      </div>
    </footer>
  );
}
