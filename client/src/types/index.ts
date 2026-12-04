export type Locale = 'uz' | 'ru' | 'en';

export type LocalizedText = Record<Locale, string>;

export type TranslationText = { name: string; description: string };
export type ProductTranslations = Record<Locale, TranslationText>;

export interface Category {
  id: string;
  slug: string;
  image: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string;
  translations: ProductTranslations;
}

export interface ProductImage {
  id: string;
  url: string;
  publicId?: string | null;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductSpec {
  key: LocalizedText;
  value: LocalizedText;
}

export interface Product {
  id: string;
  slug: string;
  categoryId: string;
  price: number;
  currency: string;
  unit: string;
  isActive: boolean;
  inStock: boolean;
  isFeatured: boolean;
  isNew: boolean;
  specs: ProductSpec[];
  views: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  translations: ProductTranslations;
  images: ProductImage[];
  category: {
    id: string;
    slug: string;
    image: string | null;
    translations: ProductTranslations;
  } | null;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  priceBounds: { min: number; max: number };
}

export interface Settings {
  siteName: string;
  phone: string;
  phone2: string;
  telegram: string;
  instagram: string;
  facebook: string;
  youtube: string;
  tiktok: string;
  email: string;
  address: LocalizedText;
  workHours: LocalizedText;
  mapEmbedUrl: string;
  hero: {
    badge: LocalizedText;
    title: LocalizedText;
    accent: LocalizedText;
    subtitle: LocalizedText;
    ctaPrimary: LocalizedText;
    ctaSecondary: LocalizedText;
  };
  about: {
    title: LocalizedText;
    text: LocalizedText;
    points: LocalizedText[];
  };
  stats: Array<{ value: string; label: LocalizedText }>;
  seo: {
    title: LocalizedText;
    description: LocalizedText;
    keywords: LocalizedText;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  lastLoginAt: string | null;
}

export interface AdminStats {
  products: {
    total: number;
    active: number;
    inactive: number;
    outOfStock: number;
    featured: number;
    new: number;
  };
  categories: { total: number; active: number };
  views: number;
  recentProducts: Product[];
  categoryBreakdown: Array<{ id: string; slug: string; isActive: boolean; productCount: number; name: string }>;
}

export interface AdminProductListResponse {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UploadedImage {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
}
