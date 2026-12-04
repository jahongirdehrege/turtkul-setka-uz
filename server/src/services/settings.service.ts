import { prisma } from '../config/prisma.js';
import { defaultSettings, type SiteSettingsData } from '../config/defaults.js';
import { withDefaults } from '../utils/settings.js';

export async function getSettings(): Promise<SiteSettingsData> {
  const row = await prisma.siteSettings.findUnique({ where: { id: 'main' } });
  return withDefaults(row?.data ?? defaultSettings);
}

export async function updateSettings(data: SiteSettingsData): Promise<SiteSettingsData> {
  const row = await prisma.siteSettings.upsert({
    where: { id: 'main' },
    create: { id: 'main', data: data as unknown as object },
    update: { data: data as unknown as object },
  });
  return withDefaults(row.data);
}

export async function ensureSettings() {
  const existing = await prisma.siteSettings.findUnique({ where: { id: 'main' }, select: { id: true } });
  if (!existing) {
    await prisma.siteSettings.create({ data: { id: 'main', data: defaultSettings as unknown as object } });
  }
}
