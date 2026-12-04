import rateLimit from 'express-rate-limit';

const message = (text: string) => ({ error: { message: text, code: 'RATE_LIMITED' } });

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 900,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('So‘rovlar soni juda ko‘p. Birozdan so‘ng qayta urinib ko‘ring.'),
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: message('Kirish urinishlari juda ko‘p. 15 daqiqadan so‘ng qayta urinib ko‘ring.'),
});

export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('Rasm yuklash limiti oshib ketdi. Keyinroq urinib ko‘ring.'),
});
