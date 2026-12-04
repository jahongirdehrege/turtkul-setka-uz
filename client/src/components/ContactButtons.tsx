import { useTranslation } from 'react-i18next';
import { useSettings } from '../contexts/SettingsContext';
import { useLocalized } from '../hooks/useLocalized';
import { formatPrice, phoneHref, telegramHref } from '../utils/format';
import { Phone, Send } from './Icons';
import type { Product } from '../types';

interface ContactButtonsProps {
  product?: Product;
  className?: string;
  compact?: boolean;
}

export function ContactButtons({ product, className = '', compact = false }: ContactButtonsProps) {
  const { settings } = useSettings();
  const { t } = useTranslation();
  const { productName } = useLocalized();

  const message = product
    ? `Assalomu alaykum! "${productName(product)}" (${formatPrice(product.price, t('common.currency'))}) mahsuloti bo‘yicha ma’lumot olmoqchiman.`
    : undefined;

  return (
    <div className={`contact-buttons ${className}`}>
      <a className={`btn btn--primary ${compact ? 'btn--sm' : ''}`} href={phoneHref(settings.phone)}>
        <Phone size={17} />
        {t('product.callNow')}
      </a>
      <a
        className={`btn btn--ghost ${compact ? 'btn--sm' : ''}`}
        href={telegramHref(settings.telegram, message)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Send size={17} />
        {t('product.writeTelegram')}
      </a>
    </div>
  );
}
