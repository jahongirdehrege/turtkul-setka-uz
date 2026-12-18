import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { phoneHref } from '../utils/format';
import { Phone } from './Icons';

/** Fixed circular call button. All motion is CSS-only; no pointer JS or continuous ripple stack. */
export function CallFab() {
  const { settings } = useSettings();
  const { t } = useTranslation();
  const phone = settings.phone;

  return (
    <div className="call-fab">
      <span className="call-fab__glow" aria-hidden="true" />
      <span className="call-fab__ripple" aria-hidden="true">
        <i />
        <i />
      </span>
      <div className="call-fab__magnet">
        <span className="call-fab__halo" aria-hidden="true" />
        <a
          className="call-fab__btn"
          href={phoneHref(phone)}
          aria-label={`${t('common.call')}: ${phone}`}
        >
          <span className="call-fab__shine" aria-hidden="true" />
          <span className="call-fab__icon">
            <Phone size={25} />
          </span>
        </a>
        <span className="call-fab__label" aria-hidden="true">
          <span>{t('common.call')}</span>
          <strong>{phone}</strong>
        </span>
      </div>
    </div>
  );
}
