import { defaultSettings, type SiteSettingsData } from '../config/defaults.js';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Merge stored settings over defaults so older rows never break the UI. */
export function withDefaults(input: unknown): SiteSettingsData {
  const source = isPlainObject(input) ? input : {};
  const merge = (defaults: unknown, value: unknown): unknown => {
    if (Array.isArray(defaults)) return Array.isArray(value) && value.length ? value : defaults;
    if (isPlainObject(defaults)) {
      const result: Record<string, unknown> = { ...defaults };
      if (isPlainObject(value)) {
        for (const key of Object.keys(defaults)) {
          result[key] = merge(defaults[key], value[key]);
        }
      }
      return result;
    }
    return value === undefined || value === null ? defaults : value;
  };
  return merge(defaultSettings, source) as SiteSettingsData;
}
