import { prisma } from '../config/prisma.js';
import { serializeProduct } from '../utils/serialize.js';

const include = {
  translations: true,
  images: { orderBy: { sortOrder: 'asc' } },
  category: { include: { translations: true } },
} as const;

export async function getAdminStats() {
  const [
    totalProducts,
    activeProducts,
    outOfStock,
    featuredProducts,
    newProducts,
    totalCategories,
    activeCategories,
    views,
    recentProducts,
    categories,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { inStock: false } }),
    prisma.product.count({ where: { isFeatured: true } }),
    prisma.product.count({ where: { isNew: true } }),
    prisma.category.count(),
    prisma.category.count({ where: { isActive: true } }),
    prisma.product.aggregate({ _sum: { views: true } }),
    prisma.product.findMany({ include, orderBy: { updatedAt: 'desc' }, take: 5 }),
    prisma.category.findMany({
      include: {
        translations: true,
        _count: { select: { products: true } },
      },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  return {
    products: {
      total: totalProducts,
      active: activeProducts,
      inactive: totalProducts - activeProducts,
      outOfStock,
      featured: featuredProducts,
      new: newProducts,
    },
    categories: {
      total: totalCategories,
      active: activeCategories,
    },
    views: views._sum.views ?? 0,
    recentProducts: recentProducts.map(serializeProduct),
    categoryBreakdown: categories.map((category) => ({
      id: category.id,
      slug: category.slug,
      isActive: category.isActive,
      productCount: category._count.products,
      name: category.translations.find((item) => item.locale === 'UZ')?.name ?? category.slug,
    })),
  };
}
