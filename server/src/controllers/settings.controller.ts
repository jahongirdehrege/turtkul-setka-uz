import { asyncHandler } from '../utils/http.js';
import { getSettings, updateSettings } from '../services/settings.service.js';
import type { SiteSettingsData } from '../config/defaults.js';

export const publicGet = asyncHandler(async (_req, res) => {
  res.json({ settings: await getSettings() });
});

export const adminGet = asyncHandler(async (_req, res) => {
  res.json({ settings: await getSettings() });
});

export const adminUpdate = asyncHandler(async (req, res) => {
  res.json({ settings: await updateSettings(req.body as SiteSettingsData) });
});
