import { env } from '../config/env.js';
import { asyncHandler } from '../utils/http.js';
import { buildSitemap } from '../services/sitemap.service.js';

export const sitemap = asyncHandler(async (_req, res) => {
  const base = env.SITE_URL.replace(/\/$/, '');
  const xml = await buildSitemap(base);
  res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(xml);
});

export function robots(_req: unknown, res: import('express').Response) {
  const base = env.SITE_URL.replace(/\/$/, '');
  res
    .type('text/plain')
    .set('Cache-Control', 'public, max-age=86400')
    .send(['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /api', `Sitemap: ${base}/sitemap.xml`, ''].join('\n'));
}
