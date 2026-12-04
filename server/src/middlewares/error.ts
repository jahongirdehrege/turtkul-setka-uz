import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import multer from 'multer';
import { ApiError } from '../utils/http.js';
import { env } from '../config/env.js';

export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction) {
  let status = 500;
  let message = 'Serverda xatolik yuz berdi';
  let code = 'INTERNAL_ERROR';
  let details: unknown;

  if (error instanceof ApiError) {
    status = error.statusCode;
    message = error.message;
    code = error.code;
    details = error.details;
  } else if (error instanceof ZodError) {
    status = 422;
    message = 'Kiritilgan ma’lumotlar noto‘g‘ri';
    code = 'VALIDATION_ERROR';
    details = error.flatten();
  } else if (error instanceof multer.MulterError) {
    status = 400;
    message = error.code === 'LIMIT_FILE_SIZE' ? 'Rasm hajmi 8 MB dan oshmasligi kerak' : 'Fayl yuklashda xatolik';
    code = 'UPLOAD_ERROR';
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      status = 409;
      message = 'Bu qiymat allaqachon mavjud (slug yoki email)';
      code = 'DUPLICATE';
    } else if (error.code === 'P2025') {
      status = 404;
      message = 'Yozuv topilmadi';
      code = 'NOT_FOUND';
    } else if (error.code === 'P2003') {
      status = 409;
      message = 'Bog‘langan yozuvlar mavjud, amalni bajarib bo‘lmaydi';
      code = 'RELATION_CONFLICT';
    } else {
      status = 400;
      message = 'Ma’lumotlar bazasi xatosi';
      code = `DB_${error.code}`;
    }
  } else if (error instanceof Error && error.message.includes('JWT')) {
    status = 401;
    message = 'Avtorizatsiya xatosi';
    code = 'UNAUTHORIZED';
  }

  if (status >= 500) {
    console.error(`[${req.method} ${req.originalUrl}]`, error);
  }

  res.status(status).json({
    error: {
      message,
      code,
      ...(details ? { details } : {}),
      ...(env.NODE_ENV === 'development' && error instanceof Error ? { stack: error.stack } : {}),
    },
  });
}
