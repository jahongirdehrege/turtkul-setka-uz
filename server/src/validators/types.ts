import { z } from 'zod';
import type { SiteSettingsData } from '../config/defaults.js';

/** Types inferred from validators for controllers. */
export type CategoryInput = {
  slug?: string;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
  translations: {
    uz: { name: string; description: string };
    ru: { name: string; description: string };
    en: { name: string; description: string };
  };
};

export type SettingsInput = z.infer<typeof import('../validators/settings.validator.js').settingsSchema>;

export type SettingsData = SiteSettingsData;
