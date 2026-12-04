import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { Category, Locale, LocalizedText, Product, ProductTranslations, Settings } from '../types';

export function useLocalized() {
  const { i18n, t } = useTranslation();
  const resolved = i18n.resolvedLanguage;
  const locale: Locale = resolved === 'ru' || resolved === 'en' ? resolved : 'uz';

  const pick = useCallback(
    (value: LocalizedText | null | undefined, fallback = ''): string => {
      if (!value) return fallback;
      return value[locale] || value.uz || fallback;
    },
    [locale],
  );

  const productName = useCallback(
    (product: Product | null | undefined) => (product ? product.translations[locale]?.name || product.translations.uz.name : ''),
    [locale],
  );

  const productDescription = useCallback(
    (product: Product | null | undefined) =>
      product ? product.translations[locale]?.description || product.translations.uz.description : '',
    [locale],
  );

  const categoryName = useCallback(
    (category: { translations: ProductTranslations } | null | undefined) => {
      if (!category) return '';
      return category.translations[locale]?.name || category.translations.uz.name;
    },
    [locale],
  );

  const unitLabel = useCallback(
    (unit: string) => {
      const translated = t(`units.${unit}`);
      return translated === `units.${unit}` ? unit : translated;
    },
    [t],
  );

  const settingsText = useCallback(
    (selector: (settings: Settings) => LocalizedText, settings: Settings | null): string => {
      if (!settings) return '';
      return pick(selector(settings));
    },
    [pick],
  );

  return { locale, pick, productName, productDescription, categoryName, unitLabel, settingsText };
}
