import { z } from 'zod';
import { localizedOptional, localizedRequired, text } from './common.js';

const localizedSeo = (max: number) =>
  z.object({
    uz: text(max),
    ru: text(max),
    en: text(max),
  });

const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .refine((value) => value === '' || /^\+?[0-9\s()-]{7,30}$/.test(value), 'Telefon raqam formati noto‘g‘ri');

const urlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === '' || /^https?:\/\//.test(value), 'Havola http(s):// bilan boshlanishi kerak');

export const settingsSchema = z.object({
  siteName: text(80),
  phone: phoneSchema,
  phone2: phoneSchema,
  telegram: urlSchema,
  instagram: urlSchema,
  facebook: urlSchema,
  youtube: urlSchema,
  tiktok: urlSchema,
  email: z.string().trim().max(120).refine((value) => value === '' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value), 'Email noto‘g‘ri'),
  address: localizedRequired(300),
  workHours: localizedRequired(200),
  mapEmbedUrl: urlSchema,
  hero: z.object({
    badge: localizedOptional(150),
    title: localizedOptional(160),
    accent: localizedOptional(80),
    subtitle: localizedOptional(600),
    ctaPrimary: localizedOptional(60),
    ctaSecondary: localizedOptional(60),
  }),
  about: z.object({
    title: localizedOptional(200),
    text: localizedOptional(3000),
    points: z.array(localizedRequired(300)).max(8),
  }),
  stats: z
    .array(
      z.object({
        value: text(20),
        label: localizedRequired(120),
      }),
    )
    .max(6),
  seo: z.object({
    title: localizedSeo(160),
    description: localizedSeo(400),
    keywords: localizedSeo(500),
  }),
});
