import type { Category, CategoryTranslation, Product, ProductImage, ProductTranslation } from '@prisma/client';

type TranslationRow = { locale: string; name: string; description?: string | null };

export type LocalizedTranslation = { name: string; description: string };

export function translationsToMap(rows: TranslationRow[]): Record<'uz' | 'ru' | 'en', LocalizedTranslation> {
  const map = {
    uz: { name: '', description: '' },
    ru: { name: '', description: '' },
    en: { name: '', description: '' },
  } as Record<'uz' | 'ru' | 'en', LocalizedTranslation>;
  for (const row of rows) {
    const key = row.locale.toLowerCase() as 'uz' | 'ru' | 'en';
    if (key in map) map[key] = { name: row.name, description: row.description ?? '' };
  }
  return map;
}

export type CategoryWithRelations = Category & {
  translations: CategoryTranslation[];
  _count?: { products: number };
};

export type ProductWithRelations = Product & {
  translations: ProductTranslation[];
  images: ProductImage[];
  category: (Category & { translations: CategoryTranslation[] }) | null;
};

export function serializeCategory(category: CategoryWithRelations) {
  return {
    id: category.id,
    slug: category.slug,
    image: category.image,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    productCount: category._count?.products ?? 0,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
    translations: translationsToMap(category.translations),
  };
}

export function serializeProduct(product: ProductWithRelations) {
  const images = [...product.images]
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder)
    .map((image) => ({
      id: image.id,
      url: image.url,
      publicId: image.publicId,
      alt: image.alt ?? '',
      sortOrder: image.sortOrder,
      isPrimary: image.isPrimary,
    }));

  return {
    id: product.id,
    slug: product.slug,
    categoryId: product.categoryId,
    price: Number(product.price),
    currency: product.currency,
    unit: product.unit,
    isActive: product.isActive,
    inStock: product.inStock,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    specs: Array.isArray(product.specs) ? product.specs : [],
    views: product.views,
    sortOrder: product.sortOrder,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    translations: translationsToMap(product.translations),
    images,
    category: product.category
      ? {
          id: product.category.id,
          slug: product.category.slug,
          image: product.category.image,
          translations: translationsToMap(product.category.translations),
        }
      : null,
  };
}

export type SerializedProduct = ReturnType<typeof serializeProduct>;
export type SerializedCategory = ReturnType<typeof serializeCategory>;
