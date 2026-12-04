import 'dotenv/config';
import { PrismaClient, Locale } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { seedCategories, seedProducts } from './data.js';
import { ensureSeedImages } from './seed-images.js';
import { defaultSettings } from '../src/config/defaults.js';

const prisma = new PrismaClient();

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Turtkul Admin';

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in the environment before seeding.');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  const existing = await prisma.admin.findUnique({ where: { email } });
  if (existing) {
    console.log(`• Admin already exists: ${email}`);
    return existing;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.admin.create({ data: { name, email, passwordHash, role: 'ADMIN' } });
  console.log(`• Admin created: ${email}`);
  return admin;
}

async function seedSettings() {
  const existing = await prisma.siteSettings.findUnique({ where: { id: 'main' } });
  if (existing) {
    console.log('• Site settings already exist');
    return;
  }
  await prisma.siteSettings.create({ data: { id: 'main', data: defaultSettings as unknown as import('@prisma/client').Prisma.InputJsonValue } });
  console.log('• Default site settings created');
}

async function seedCategoriesData(images: Record<string, string>) {
  const map = new Map<string, string>();
  let order = 0;
  for (const category of seedCategories) {
    order += 1;
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      create: {
        slug: category.slug,
        image: images[category.slug] ?? null,
        sortOrder: order,
        isActive: true,
        translations: {
          create: [
            { locale: Locale.UZ, name: category.translations.uz.name, description: category.translations.uz.description },
            { locale: Locale.RU, name: category.translations.ru.name, description: category.translations.ru.description },
            { locale: Locale.EN, name: category.translations.en.name, description: category.translations.en.description },
          ],
        },
      },
      update: {
        image: images[category.slug] ?? null,
        sortOrder: order,
      },
    });

    for (const [locale, value] of Object.entries(category.translations) as Array<[string, { name: string; description: string }]>) {
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: saved.id, locale: locale.toUpperCase() as Locale } },
        create: { categoryId: saved.id, locale: locale.toUpperCase() as Locale, name: value.name, description: value.description },
        update: { name: value.name, description: value.description },
      });
    }
    map.set(category.slug, saved.id);
  }
  console.log(`• Categories ready: ${map.size}`);
  return map;
}

async function seedProductImages(productId: string, urls: string[], alt: string) {
  await prisma.productImage.deleteMany({ where: { productId } });
  await prisma.productImage.createMany({
    data: urls.map((url, index) => ({
      productId,
      url,
      alt,
      sortOrder: index,
      isPrimary: index === 0,
      publicId: null,
    })),
  });
}

async function seedProductsData(images: Record<string, string[]>, categoryMap: Map<string, string>) {
  let created = 0;
  let updated = 0;
  let order = 0;

  for (const product of seedProducts) {
    order += 1;
    const categoryId = categoryMap.get(product.category);
    if (!categoryId) {
      console.warn(`  ! Skipping ${product.slug}: category ${product.category} not found`);
      continue;
    }
    const urls = images[product.slug] ?? [];

    const existing = await prisma.product.findUnique({ where: { slug: product.slug }, select: { id: true } });

    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          translations: {
            upsert: (Object.entries(product.translations) as Array<[string, { name: string; description: string }]>).map(
              ([locale, value]) => ({
                where: { productId_locale: { productId: existing.id, locale: locale.toUpperCase() as Locale } },
                create: { locale: locale.toUpperCase() as Locale, name: value.name, description: value.description },
                update: { name: value.name, description: value.description },
              }),
            ),
          },
        },
      });
      if (urls.length) await seedProductImages(existing.id, urls, product.translations.uz.name);
      updated += 1;
      continue;
    }

    const saved = await prisma.product.create({
      data: {
        slug: product.slug,
        categoryId,
        price: product.price,
        currency: 'UZS',
        unit: product.unit,
        isActive: product.isActive ?? true,
        inStock: product.inStock ?? true,
        isFeatured: product.isFeatured ?? false,
        isNew: product.isNew ?? true,
        sortOrder: order,
        specs: product.specs,
        translations: {
          create: (Object.entries(product.translations) as Array<[string, { name: string; description: string }]>).map(
            ([locale, value]) => ({
              locale: locale.toUpperCase() as Locale,
              name: value.name,
              description: value.description,
            }),
          ),
        },
      },
    });
    if (urls.length) await seedProductImages(saved.id, urls, product.translations.uz.name);
    created += 1;
  }

  console.log(`• Products ready: ${created} created, ${updated} updated, ${seedProducts.length} total`);
}

async function main() {
  console.log('\n🌱 Seeding TURTKUL SETKA UZ database…\n');
  await seedAdmin();
  await seedSettings();
  console.log('• Rendering catalog artwork…');
  const images = await ensureSeedImages();
  const categoryMap = await seedCategoriesData(images.category);
  await seedProductsData(images.product, categoryMap);

  const [products, categories] = await Promise.all([prisma.product.count(), prisma.category.count()]);
  console.log(`\n✅ Done. ${products} products, ${categories} categories.`);
  console.log(`🔐 Admin: ${(process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()}\n`);
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
