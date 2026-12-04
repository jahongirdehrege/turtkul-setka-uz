import { Locale, type Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/http.js';
import { serializeCategory } from '../utils/serialize.js';
import { uniqueSlug } from '../utils/slug.js';

type TranslationsInput = {
  uz: { name: string; description: string };
  ru: { name: string; description: string };
  en: { name: string; description: string };
};

const LOCALES: Array<{ code: Locale; key: keyof TranslationsInput }> = [
  { code: Locale.UZ, key: 'uz' },
  { code: Locale.RU, key: 'ru' },
  { code: Locale.EN, key: 'en' },
];

function translationRows(translations: TranslationsInput) {
  return LOCALES.map(({ code, key }) => ({
    locale: code,
    name: translations[key].name,
    description: translations[key].description,
  }));
}

const include = {
  translations: true,
  _count: { select: { products: { where: { isActive: true } } } },
} satisfies Prisma.CategoryInclude;

export async function listCategories(options: { includeInactive?: boolean } = {}) {
  const categories = await prisma.category.findMany({
    where: options.includeInactive ? {} : { isActive: true },
    include,
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
  return categories.map(serializeCategory);
}

export async function getCategoryBySlug(slug: string, includeInactive = false) {
  const category = await prisma.category.findUnique({ where: { slug }, include });
  if (!category || (!includeInactive && !category.isActive)) throw ApiError.notFound('Kategoriya topilmadi');
  return serializeCategory(category);
}

async function slugExists(slug: string, exceptId?: string) {
  const found = await prisma.category.findFirst({ where: { slug, ...(exceptId ? { id: { not: exceptId } } : {}) }, select: { id: true } });
  return Boolean(found);
}

export async function createCategory(input: {
  slug?: string;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
  translations: TranslationsInput;
}) {
  const slug = input.slug ?? (await uniqueSlug(input.translations.uz.name, (value) => slugExists(value)));
  if (await slugExists(slug)) throw ApiError.conflict('Bunday slug allaqachon mavjud');

  const category = await prisma.category.create({
    data: {
      slug,
      image: input.image || null,
      sortOrder: input.sortOrder,
      isActive: input.isActive,
      translations: { create: translationRows(input.translations) },
    },
    include,
  });
  return serializeCategory(category);
}

export async function updateCategory(
  id: string,
  input: {
    slug?: string;
    image?: string | null;
    sortOrder: number;
    isActive: boolean;
    translations: TranslationsInput;
  },
) {
  const existing = await prisma.category.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw ApiError.notFound('Kategoriya topilmadi');
  if (input.slug && (await slugExists(input.slug, id))) throw ApiError.conflict('Bunday slug allaqachon mavjud');

  await prisma.$transaction([
    prisma.category.update({
      where: { id },
      data: {
        ...(input.slug ? { slug: input.slug } : {}),
        image: input.image || null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    }),
    ...LOCALES.map(({ code, key }) =>
      prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: id, locale: code } },
        create: { categoryId: id, locale: code, name: input.translations[key].name, description: input.translations[key].description },
        update: { name: input.translations[key].name, description: input.translations[key].description },
      }),
    ),
  ]);

  const category = await prisma.category.findUniqueOrThrow({ where: { id }, include });
  return serializeCategory(category);
}

export async function deleteCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    select: { id: true, _count: { select: { products: true } } },
  });
  if (!category) throw ApiError.notFound('Kategoriya topilmadi');
  if (category._count.products > 0) {
    throw ApiError.conflict(
      `Bu kategoriyada ${category._count.products} ta mahsulot bor. Avval mahsulotlarni boshqa kategoriyaga o‘tkazing.`,
    );
  }
  await prisma.category.delete({ where: { id } });
  return { success: true };
}
