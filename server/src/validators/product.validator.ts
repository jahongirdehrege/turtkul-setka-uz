import { z } from 'zod';
import { PRODUCT_UNITS, SORT_OPTIONS } from '../constants.js';
import {
  imageUrlSchema,
  localizedRequired,
  paginationSchema,
  slugSchema,
  text,
  translationsSchema,
} from './common.js';

const priceSchema = z.coerce
  .number({ invalid_type_error: 'Narx raqam bo‘lishi kerak' })
  .positive('Narx 0 dan katta bo‘lishi kerak')
  .max(999_999_999_999, 'Narx juda katta');

const booleanFlag = z.boolean();

export const productSchema = z.object({
  slug: slugSchema.optional(),
  categoryId: z.string().min(1, 'Kategoriyani tanlang').max(64),
  price: priceSchema,
  currency: z.literal('UZS').default('UZS'),
  unit: z.enum(PRODUCT_UNITS),
  isActive: booleanFlag.default(true),
  inStock: booleanFlag.default(true),
  isFeatured: booleanFlag.default(false),
  isNew: booleanFlag.default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  translations: translationsSchema,
  specs: z
    .array(
      z.object({
        key: localizedRequired(120),
        value: localizedRequired(400),
      }),
    )
    .max(40)
    .default([]),
  images: z
    .array(
      z.object({
        url: imageUrlSchema,
        publicId: z.string().max(500).optional(),
        alt: text(300).optional(),
        isPrimary: z.boolean().optional(),
      }),
    )
    .max(12)
    .default([]),
});

export const productQuerySchema = paginationSchema.extend({
  q: text(120).optional(),
  category: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(SORT_OPTIONS).default('newest'),
  featured: z.enum(['true', 'false']).optional(),
  isNew: z.enum(['true', 'false']).optional(),
  inStock: z.enum(['true', 'false']).optional(),
});

export const adminProductQuerySchema = paginationSchema.extend({
  q: text(120).optional(),
  category: z.string().trim().max(100).optional(),
  status: z.enum(['all', 'active', 'inactive', 'out_of_stock']).default('all'),
});

export const productIdSchema = z.object({ id: z.string().min(1).max(64) });
