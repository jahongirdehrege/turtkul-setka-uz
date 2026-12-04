import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/http.js';
import { allowedOrigins } from '../config/env.js';

/** Lightweight CSRF guard: mutating requests must come from an allowed origin. */
export function originGuard(req: Request, _res: Response, next: NextFunction) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin) return next();
  try {
    const originHost = new URL(origin).host;
    if (originHost === req.headers.host || allowedOrigins.includes(origin)) return next();
  } catch {
    /* invalid origin */
  }
  return next(ApiError.forbidden('So‘rov manbasi ruxsat etilmagan'));
}
