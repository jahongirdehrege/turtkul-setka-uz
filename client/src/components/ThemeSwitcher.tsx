import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { Moon, Sun } from './Icons';

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <button
      type="button"
      className="theme-switch"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? t('common.lightMode', { defaultValue: 'Light mode' }) : t('common.darkMode', { defaultValue: 'Dark mode' })}
      title={theme === 'dark' ? 'Light' : 'Dark'}
    >
      <span className={`theme-switch__icon ${theme === 'dark' ? 'is-moon' : 'is-sun'}`}>
        <Moon size={18} />
        <Sun size={18} />
      </span>
    </button>
  );
}
