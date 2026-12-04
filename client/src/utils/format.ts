import type { Settings } from '../types';

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(value);
}

export function formatPrice(value: number, currency = 'so‘m'): string {
  return `${formatNumber(value)} ${currency}`;
}

export function formatDate(value: string | Date, locale = 'uz'): string {
  try {
    return new Intl.DateTimeFormat(locale === 'uz' ? 'uz-UZ' : locale === 'ru' ? 'ru-RU' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(value));
  } catch {
    return new Date(value).toLocaleDateString();
  }
}

export function phoneHref(phone?: string): string {
  if (!phone) return '#';
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}

export function telegramHref(link?: string, text?: string): string {
  if (!link) return '#';
  let base = link.startsWith('http') ? link : `https://t.me/${link.replace(/^@/, '')}`;
  if (text) {
    base += `${base.includes('?') ? '&' : '?'}text=${encodeURIComponent(text)}`;
  }
  return base;
}

export function buildProductMessage(productName: string, priceLabel: string, url: string): string {
  return `Assalomu alaykum! "${productName}" (${priceLabel}) mahsuloti bo‘yicha ma’lumot olmoqchiman. ${url}`;
}

export function addressText(settings: Settings | null, locale: 'uz' | 'ru' | 'en'): string {
  if (!settings) return '';
  return settings.address[locale] || settings.address.uz || '';
}

export function mapHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

export function truncate(value: string, length = 160): string {
  if (value.length <= length) return value;
  return `${value.slice(0, length).trimEnd()}…`;
}

export function initials(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
