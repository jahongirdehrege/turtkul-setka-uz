import jwt from 'jsonwebtoken';
import type { Request, Response } from 'express';
import { env, isProd } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/http.js';
import type { NextFunction } from 'express';

export const ADMIN_COOKIE = 'ts_admin_token';
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

export type AdminTokenPayload = {
  sub: string;
  email: string;
  name: string;
  role: string;
};

export function signAdminToken(admin: { id: string; email: string; name: string; role: string }): string {
  return jwt.sign({ email: admin.email, name: admin.name, role: admin.role }, env.JWT_SECRET, {
    subject: admin.id,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAdminToken(token: string): AdminTokenPayload {
  try {
    return jwt.verify(token, env.JWT_SECRET) as AdminTokenPayload;
  } catch {
    throw ApiError.unauthorized('Sessiya muddati tugagan. Qaytadan kiring.');
  }
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE_MS,
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(ADMIN_COOKIE, { path: '/' });
}

function readToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7).trim();
  const cookieToken = (req as Request & { cookies?: Record<string, string> }).cookies?.[ADMIN_COOKIE];
  return cookieToken ?? null;
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = readToken(req);
    if (!token) throw ApiError.unauthorized('Avtorizatsiya talab qilinadi');
    const payload = verifyAdminToken(token);
    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, lastLoginAt: true },
    });
    if (!admin) throw ApiError.unauthorized('Administrator topilmadi');
    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}
