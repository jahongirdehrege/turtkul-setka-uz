import { Locale, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/http.js';
import { serializeProduct } from '../utils/serialize.js';
import { uniqueSlug } from '../utils/slug.js';
import { deleteStoredImage } from './storage.service.js';

type LocalizedInput = { uz: string; ru: string; en: string };
export type TranslationsInput = {
  uz: { name: string; description: string };
  ru: { name: string; description: string };
  en: { name: string; description: string };
};
type ImageInput = { url: string; publicId?: string; alt?: string; isPrimary?: boolean };

export type ProductInput = {
  slug?: string;
  categoryId: string;
  price: number;
  currency: string;
  unit: string;
  isActive: boolean;
  inStock: boolean;
  isFeatured: boolean;
  isNew: boolean;
  sortOrder: number;
  translations: TranslationsInput;
  specs: Array<{ key: LocalizedInput; value: LocalizedInput }>;
  images: ImageInput[];
};

export type PublicProductQuery = {
  page: number;
  limit: number;
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort: 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'name_asc';
  featured?: 'true' | 'false';
  isNew?: 'true' | 'false';
  inStock?: 'true' | 'false';
};

export type AdminProductQuery = {
  page: number;
  limit: number;
  q?: string;
  category?: string;
  status: 'all' | 'active' | 'inactive' | 'out_of_stock';
};

const LOCALES: Array<{ code: Locale; key: keyof TranslationsInput }> = [
  { code: Locale.UZ, key: 'uz' },
  { code: Locale.RU, key: 'ru' },
  { code: Locale.EN, key: 'en' },
];

const include = {
  translations: true,
  images: { orderBy: { sortOrder: 'asc' } },
  category: { include: { translations: true } },
} satisfies Prisma.ProductInclude;

function translationRows(translations: TranslationsInput) {
  return LOCALES.map(({ code, key }) => ({
    locale: code,
    name: translations[key].name,
    description: translations[key].description,
  }));
}

function normalizeImages(images: ImageInput[]) {
  const primaryIndex = images.findIndex((image) => image.isPrimary);
  return images.map((image, index) => ({
    url: image.url,
    publicId: image.publicId ?? null,
    alt: image.alt ?? '',
    sortOrder: index,
    isPrimary: primaryIndex === -1 ? index === 0 : index === primaryIndex,
  }));
}

function publicWhere(query: PublicProductQuery): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (query.category) where.category = { slug: query.category };
  if (query.q) {
    where.OR = [
      {
        translations: {
          some: {
            OR: [
              { name: { contains: query.q, mode: 'insensitive' } },
              { description: { contains: query.q, mode: 'insensitive' } },
            ],
          },
        },
      },
      { category: { translations: { some: { name: { contains: query.q, mode: 'insensitive' } } } } },
    ];
  }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.price = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
    };
  }
  if (query.featured === 'true') where.isFeatured = true;
  if (query.isNew === 'true') where.isNew = true;
  if (query.inStock === 'true') where.inStock = true;
  return where;
}

function publicOrderBy(sort: PublicProductQuery['sort']): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case 'price_asc':
      return [{ price: 'asc' }, { createdAt: 'desc' }];
    case 'price_desc':
      return [{ price: 'desc' }, { createdAt: 'desc' }];
    case 'popular':
      return [{ isFeatured: 'desc' }, { views: 'desc' }, { createdAt: 'desc' }];
    case 'name_asc':
      return [{ sortOrder: 'asc' }, { createdAt: 'desc' }];
    default:
      return [{ createdAt: 'desc' }];
  }
}

export async function listPublicProducts(query: PublicProductQuery) {
  const where = publicWhere(query);
  const skip = (query.page - 1) * query.limit;

  const [total, items, bounds] = await prisma.$transaction([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, include, orderBy: publicOrderBy(query.sort), skip, take: query.limit }),
    prisma.product.aggregate({ where: { isActive: true }, _min: { price: true }, _max: { price: true } }),
  ]);

  return {
    items: items.map(serializeProduct),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
    priceBounds: {
      min: bounds._min.price ? Number(bounds._min.price) : 0,
      max: bounds._max.price ? Number(bounds._max.price) : 0,
    },
  };
}

export async function getPublicProduct(slug: string) {
  const product = await prisma.product.findUnique({ where: { slug }, include });
  if (!product || !product.isActive) throw ApiError.notFound('Mahsulot topilmadi');
  void prisma.product.update({ where: { id: product.id }, data: { views: { increment: 1 } } }).catch(() => undefined);
  return serializeProduct(product);
}

export async function getRelatedProducts(productId: string, categoryId: string, limit = 4) {
  const related = await prisma.product.findMany({
    where: { categoryId, isActive: true, id: { not: productId } },
    include,
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    take: limit,
  });
  if (related.length >= limit) return related.map(serializeProduct);

  const fallback = await prisma.product.findMany({
    where: { isActive: true, id: { notIn: [productId, ...related.map((item) => item.id)] } },
    include,
    orderBy: [{ views: 'desc' }, { createdAt: 'desc' }],
    take: limit - related.length,
  });
  return [...related, ...fallback].map(serializeProduct);
}

export async function listAdminProducts(query: AdminProductQuery) {
  const where: Prisma.ProductWhereInput = {};
  if (query.q) {
    where.OR = [
      { translations: { some: { name: { contains: query.q, mode: 'insensitive' } } } },
      { slug: { contains: query.q, mode: 'insensitive' } },
    ];
  }
  if (query.category) where.categoryId = query.category;
  if (query.status === 'active') where.isActive = true;
  if (query.status === 'inactive') where.isActive = false;
  if (query.status === 'out_of_stock') where.inStock = false;

  const skip = (query.page - 1) * query.limit;
  const [total, items] = await prisma.$transaction([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, include, orderBy: [{ createdAt: 'desc' }], skip, take: query.limit }),
  ]);

  return {
    items: items.map(serializeProduct),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
}

export async function getAdminProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id }, include });
  if (!product) throw ApiError.notFound('Mahsulot topilmadi');
  return serializeProduct(product);
}

async function assertCategory(categoryId: string) {
  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) throw ApiError.badRequest('Tanlangan kategoriya mavjud emas');
}

async function slugExists(slug: string, exceptId?: string) {
  const found = await prisma.product.findFirst({ where: { slug, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } });
  return Boolean(found);
}

export async function createProduct(input: ProductInput) {
  await assertCategory(input.categoryId);
  const slug = input.slug ?? (await uniqueSlug(input.translations.uz.name, (value) => slugExists(value)));
  if (await slugExists(slug)) throw ApiError.conflict('Bunday slug allaqachon mavjud');

  const product = await prisma.product.create({
    data: {
      slug,
      categoryId: input.categoryId,
      price: input.price,
      currency: input.currency,
      unit: input.unit,
      isActive: input.isActive,
      inStock: input.inStock,
      isFeatured: input.isFeatured,
      isNew: input.isNew,
      sortOrder: input.sortOrder,
      specs: input.specs as unknown as Prisma.InputJsonValue,
      translations: { create: translationRows(input.translations) },
      images: { create: normalizeImages(input.images) },
    },
    include,
  });
  return serializeProduct(product);
}

export async function updateProduct(id: string, input: ProductInput) {
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true, images: { select: { publicId: true } } },
  });
  if (!existing) throw ApiError.notFound('Mahsulot topilmadi');
  await assertCategory(input.categoryId);
  if (input.slug && (await slugExists(input.slug, id))) throw ApiError.conflict('Bunday slug allaqachon mavjud');

  const newPublicIds = new Set(input.images.map((image) => image.publicId).filter(Boolean));
  const removedPublicIds = existing.images
    .map((image) => image.publicId)
    .filter((value): value is string => typeof value === 'string' && !newPublicIds.has(value));

  await prisma.$transaction([
    prisma.product.update({
      where: { id },
      data: {
        ...(input.slug ? { slug: input.slug } : {}),
        categoryId: input.categoryId,
        price: input.price,
        currency: input.currency,
        unit: input.unit,
        isActive: input.isActive,
        inStock: input.inStock,
        isFeatured: input.isFeatured,
        isNew: input.isNew,
        sortOrder: input.sortOrder,
        specs: input.specs as unknown as Prisma.InputJsonValue,
        images: { deleteMany: {}, create: normalizeImages(input.images) },
      },
    }),
    ...LOCALES.map(({ code, key }) =>
      prisma.productTranslation.upsert({
        where: { productId_locale: { productId: id, locale: code } },
        create: { productId: id, locale: code, name: input.translations[key].name, description: input.translations[key].description },
        update: { name: input.translations[key].name, description: input.translations[key].description },
      }),
    ),
  ]);

  await Promise.all(removedPublicIds.map((publicId) => deleteStoredImage(publicId)));

  const product = await prisma.product.findUniqueOrThrow({ where: { id }, include });
  return serializeProduct(product);
}

export async function deleteProduct(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { images: { select: { publicId: true } } },
  });
  if (!product) throw ApiError.notFound('Mahsulot topilmadi');
  await prisma.product.delete({ where: { id } });
  await Promise.all(product.images.map((image) => deleteStoredImage(image.publicId)));
  return { success: true };
}
