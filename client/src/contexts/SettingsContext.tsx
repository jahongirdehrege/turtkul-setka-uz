import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { getSettings } from '../services/catalog.service';
import type { Settings } from '../types';

interface SettingsContextValue {
  settings: Settings;
  refresh: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getSettings();
      setSettings(data);
    } catch {
      setError(t('errors.network'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const value = useMemo(
    () => (settings ? { settings, refresh: load } : null),
    [settings, load],
  );

  if (!settings) {
    return (
      <div className="boot">
        <div className="boot__inner">
          <div className="boot__brand">
            TURTKUL <span>SETKA</span> UZ
          </div>
          {loading ? (
            <div className="boot__bar" aria-label={t('common.loading')}>
              <span />
            </div>
          ) : (
            <div className="boot__error">
              <p>{error ?? t('errors.generic')}</p>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => void load()}>
                {t('common.retry')}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return <SettingsContext.Provider value={value!}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
