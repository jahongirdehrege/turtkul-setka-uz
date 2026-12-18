import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { useLocalized } from '../hooks/useLocalized';
import { phoneHref, telegramHref, mapHref } from '../utils/format';
import { Seo } from '../components/Seo';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { Clock, Mail, MapPin, Phone, Send, ArrowUpRight } from '../components/Icons';

export default function Contact() {
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { pick } = useLocalized();

  const address = pick(settings.address);

  const cards = [
    {
      key: 'phone',
      label: t('contact.phone'),
      value: settings.phone,
      href: phoneHref(settings.phone),
      icon: Phone,
      external: false,
    },
    ...(settings.phone2
      ? [
          {
            key: 'phone2',
            label: t('contact.phone2'),
            value: settings.phone2,
            href: phoneHref(settings.phone2),
            icon: Phone,
            external: false,
          },
        ]
      : []),
    {
      key: 'telegram',
      label: t('contact.telegram'),
      value: settings.telegram.replace(/^https?:\/\/t\.me\//, '@'),
      href: telegramHref(settings.telegram),
      icon: Send,
      external: true,
    },
    {
      key: 'email',
      label: t('contact.email'),
      value: settings.email,
      href: `mailto:${settings.email}`,
      icon: Mail,
      external: false,
    },
    {
      key: 'address',
      label: t('contact.address'),
      value: address,
      href: mapHref(address),
      icon: MapPin,
      external: true,
    },
    {
      key: 'hours',
      label: t('contact.hours'),
      value: pick(settings.workHours),
      href: '',
      icon: Clock,
      external: false,
    },
  ];

  return (
    <>
      <Seo title={t('contact.title')} description={t('contact.subtitle')} />

      <PageHero
        eyebrow={t('contact.eyebrow')}
        title={t('contact.title')}
        subtitle={t('contact.subtitle')}
        crumbs={[{ label: t('common.home'), to: '/' }, { label: t('contact.title') }]}
      />

      <section className="section contact-page">
        <div className="container">
          <div className="contact-grid">
            {cards.map((card, index) => {
              const Icon = card.icon;
              const content = (
                <>
                  <span className="contact-card__icon">
                    <Icon size={20} />
                  </span>
                  <span className="contact-card__body">
                    <span className="contact-card__label">{card.label}</span>
                    <strong>{card.value || '—'}</strong>
                  </span>
                  {card.href ? (
                    <span className="contact-card__arrow">
                      <ArrowUpRight size={16} />
                    </span>
                  ) : null}
                </>
              );

              return (
                <Reveal
                  key={card.key}
                  delay={Math.min(index * 0.06, 0.3)}
                  distance={40}
                  direction={index % 2 === 0 ? 'tilt-left' : 'tilt-right'}
                >
                  {card.href ? (
                    <a
                      className="contact-card"
                      href={card.href}
                      {...(card.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="contact-card">{content}</div>
                  )}
                </Reveal>
              );
            })}
          </div>

          <div className="contact-layout">
            <Reveal className="contact-map" direction="left" distance={60}>
              <div className="contact-map__head">
                <span className="eyebrow">{t('contact.mapTitle')}</span>
                <a href={mapHref(address)} target="_blank" rel="noopener noreferrer" className="contact-map__link">
                  {t('contact.map')}
                  <ArrowUpRight size={15} />
                </a>
              </div>
              {settings.mapEmbedUrl ? (
                <iframe
                  src={settings.mapEmbedUrl}
                  title={t('contact.mapTitle')}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <div className="contact-map__fallback">{address}</div>
              )}
            </Reveal>

            <Reveal delay={0.1} className="contact-cta" direction="right" distance={60}>
              <span className="eyebrow">{t('contact.eyebrow')}</span>
              <h2>{t('home.ctaTitle')}</h2>
              <p>{t('contact.responseNote')}</p>
              <div className="contact-cta__actions">
                <a href={phoneHref(settings.phone)} className="btn btn--primary btn--lg">
                  <Phone size={18} />
                  {t('contact.callCta')}
                </a>
                <a
                  href={telegramHref(settings.telegram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--ghost btn--lg"
                >
                  <Send size={18} />
                  {t('common.telegram')}
                </a>
              </div>
              <div className="contact-cta__hours">
                <Clock size={16} />
                {pick(settings.workHours)}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
