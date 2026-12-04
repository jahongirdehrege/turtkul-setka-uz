import { z } from 'zod';
import { text } from './common.js';

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email formati noto‘g‘ri'),
  password: z.string().min(1, 'Parolni kiriting').max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z
      .string()
      .min(10, 'Yangi parol kamida 10 belgidan iborat bo‘lishi kerak')
      .max(200)
      .regex(/[A-Za-z]/, 'Parolda kamida bitta harf bo‘lishi kerak')
      .regex(/[0-9]/, 'Parolda kamida bitta raqam bo‘lishi kerak'),
  })
  .strict();

export const updateProfileSchema = z.object({
  name: text(120),
});
