import { z } from 'zod';

/** Remove any HTML tags / control characters from user supplied strings. */
const clean = (value: string) =>
  value
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();

export const text = (max: number) =>
  z
    .string()
    .max(max, `Matn ${max} belgidan oshmasligi kerak`)
    .transform(clean);

export const requiredText = (max: number) =>
  z
    .string()
    .transform(clean)
    .pipe(z.string().min(1, 'Bu maydon to‘ldirilishi shart').max(max));

export const localizedRequired = (max = 200) =>
  z.object({
    uz: requiredText(max),
    ru: requiredText(max),
    en: requiredText(max),
  });

export const localizedOptional = (max = 4000) =>
  z.object({
    uz: text(max),
    ru: text(max),
    en: text(max),
  });

export const localizedList = (itemMax = 400) =>
  z.array(localizedRequired(itemMax)).max(12);

export const translationsSchema = z.object({
  uz: z.object({ name: requiredText(220), description: requiredText(12000) }),
  ru: z.object({ name: requiredText(220), description: requiredText(12000) }),
  en: z.object({ name: requiredText(220), description: requiredText(12000) }),
});

export const imageUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(
    (value) => value.startsWith('/uploads/') || value.startsWith('/images/') || /^https:\/\//.test(value),
    'Rasm manzili noto‘g‘ri',
  );

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(12),
});

export const idSchema = z.string().min(1).max(64);
export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug faqat kichik lotin harflari, raqamlar va chiziqchadan iborat bo‘lishi kerak');
