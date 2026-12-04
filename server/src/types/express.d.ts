import 'express';

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: string;
        name: string;
        email: string;
        role: string;
        lastLoginAt: Date | null;
      };
    }
  }
}

export {};
