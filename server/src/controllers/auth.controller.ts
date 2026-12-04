import { asyncHandler } from '../utils/http.js';
import { authenticate, changePassword, updateProfile } from '../services/auth.service.js';
import { clearAuthCookie, setAuthCookie, signAdminToken, ADMIN_COOKIE, verifyAdminToken } from '../middlewares/auth.js';
import { prisma } from '../config/prisma.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  const { admin, tokenAdmin } = await authenticate(email, password);
  const token = signAdminToken(tokenAdmin);
  setAuthCookie(res, token);
  res.json({ admin, token });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ admin: req.admin });
});

export const session = asyncHandler(async (req, res) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ')
    ? header.slice(7).trim()
    : (req as typeof req & { cookies?: Record<string, string> }).cookies?.[ADMIN_COOKIE];
  if (!token) {
    res.json({ admin: null });
    return;
  }
  try {
    const payload = verifyAdminToken(token);
    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, lastLoginAt: true },
    });
    res.json({ admin: admin ?? null });
  } catch {
    res.json({ admin: null });
  }
});

export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body as { currentPassword: string; newPassword: string };
  await changePassword(req.admin!.id, currentPassword, newPassword);
  res.json({ success: true });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const { name } = req.body as { name: string };
  const admin = await updateProfile(req.admin!.id, name);
  res.json({ admin });
});
