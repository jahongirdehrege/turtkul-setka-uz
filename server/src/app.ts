import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import apiRoutes from './routes/index.js';
import { allowedOrigins, env, isProd } from './config/env.js';
import { errorHandler } from './middlewares/error.js';
import { originGuard } from './middlewares/origin.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { notFoundHandler } from './utils/http.js';
import { sitemap, robots } from './controllers/seo.controller.js';
import { UPLOAD_ROOT } from './services/storage.service.js';

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const isAllowed =
        allowedOrigins.includes(origin) ||
        /^http:\/\/localhost:\d+$/.test(origin) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(origin) ||
        (isProd && origin === env.SITE_URL);
      return callback(null, isAllowed);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    maxAge: 86400,
  }),
);

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(originGuard);

fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
app.use(
  '/uploads',
  express.static(UPLOAD_ROOT, {
    maxAge: '365d',
    immutable: true,
    fallthrough: true,
    index: false,
  }),
);

app.use('/api', apiLimiter, apiRoutes);

app.get('/sitemap.xml', sitemap);
app.get('/robots.txt', robots);

// Serve the built SPA (single-service production deployment).
// Resolve from this module so the path works regardless of the process cwd.
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const clientDist = path.join(repoRoot, 'client', 'dist');
const indexHtml = path.join(clientDist, 'index.html');
if (fs.existsSync(indexHtml)) {
  app.use(
    express.static(clientDist, {
      maxAge: '1h',
      setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    }),
  );
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path === '/sitemap.xml' ||
      req.path === '/robots.txt'
    ) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(indexHtml);
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      name: 'TURTKUL SETKA UZ API',
      status: 'running',
      docs: '/api/health',
      hint: 'Build the client (npm run build) to serve the website from this server.',
    });
  });
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
