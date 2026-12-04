import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/http.js';

const DUMMY_HASH = bcrypt.hashSync('timing-protection-dummy-value', 10);

export type PublicAdmin = { id: string; name: string; email: string; role: string; lastLoginAt: Date | null };

function toPublic(admin: { id: string; name: string; email: string; role: string; lastLoginAt: Date | null }): PublicAdmin {
  return { id: admin.id, name: admin.name, email: admin.email, role: admin.role, lastLoginAt: admin.lastLoginAt };
}

export async function authenticate(email: string, password: string) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw ApiError.unauthorized('Email yoki parol noto‘g‘ri');
  }
  const matches = await bcrypt.compare(password, admin.passwordHash);
  if (!matches) throw ApiError.unauthorized('Email yoki parol noto‘g‘ri');

  const updated = await prisma.admin.update({
    where: { id: admin.id },
    data: { lastLoginAt: new Date() },
  });
  return { admin: toPublic(updated), tokenAdmin: updated };
}

export async function changePassword(adminId: string, currentPassword: string, newPassword: string) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) throw ApiError.notFound('Administrator topilmadi');
  const matches = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!matches) throw ApiError.badRequest('Joriy parol noto‘g‘ri');
  if (await bcrypt.compare(newPassword, admin.passwordHash)) {
    throw ApiError.badRequest('Yangi parol joriy parol bilan bir xil bo‘lmasligi kerak');
  }
  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.admin.update({ where: { id: adminId }, data: { passwordHash } });
}

export async function updateProfile(adminId: string, name: string) {
  const admin = await prisma.admin.update({ where: { id: adminId }, data: { name } });
  return toPublic(admin);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}
