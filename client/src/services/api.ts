import axios from 'axios';

const rawBase = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';
export const API_ORIGIN = rawBase.replace(/\/$/, '');

export const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
  timeout: 25_000,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
});

export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { error?: { message?: string } } | undefined;
    if (data?.error?.message) return data.error.message;
    if (error.code === 'ERR_NETWORK') return 'NETWORK_ERROR';
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'UNKNOWN_ERROR';
}

/** Resolve an uploaded asset path to the API origin when the API is separate. */
export function assetUrl(url?: string | null): string {
  if (!url) return '/images/placeholder.svg';
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith('/uploads') && API_ORIGIN) return `${API_ORIGIN}${url}`;
  return url;
}
