import { z } from 'zod';
import { imageUrlSchema, localizedRequired, slugSchema, text, translationsSchema } from './common.js';

export const categorySchema = z.object({
  slug: slugSchema.optional(),
  image: imageUrlSchema.nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  translations: translationsSchema,
});

export const categoryUpdateSchema = categorySchema;

export const categoryQuerySchema = z.object({
  includeInactive: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
});
