import { useTranslation } from 'react-i18next';
import { LOCALES, LOCALE_LABELS } from '../i18n';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { i18n, t } = useTranslation();
  const current = i18n.resolvedLanguage === 'ru' || i18n.resolvedLanguage === 'en' ? i18n.resolvedLanguage : 'uz';

  return (
    <div className={`lang-switch ${compact ? 'lang-switch--compact' : ''}`} role="group" aria-label="Language">
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          className={current === code ? 'is-active' : ''}
          onClick={() => void i18n.changeLanguage(code)}
          aria-pressed={current === code}
          aria-label={code.toUpperCase()}
          title={t(`lang.${code}`, { defaultValue: code.toUpperCase() })}
        >
          {LOCALE_LABELS[code]}
        </button>
      ))}
    </div>
  );
}
