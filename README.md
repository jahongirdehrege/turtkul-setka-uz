# TURTKUL SETKA UZ

Premium trilingual (UZ / RU / EN) catalog platform for **TURTKUL SETKA UZ** — construction,
reinforcement, welded, fence and agricultural mesh manufacturer in To‘rtko‘l, Uzbekistan.

No cart, no checkout, no customer accounts. The site is a fast, SEO-ready product catalog with a
secure single-admin back office.

---

## Stack

| Layer      | Technology                                                                 |
| ---------- | -------------------------------------------------------------------------- |
| Frontend   | React 18, TypeScript, Vite 6, SCSS, Ant Design 5, Framer Motion, GSAP, R3F  |
| Backend    | Node.js 20+, Express 4, TypeScript, Prisma 6                               |
| Database   | PostgreSQL 17                                                              |
| Auth       | JWT in httpOnly cookie + Bearer fallback, bcrypt (12 rounds)               |
| Images     | Sharp → WebP, local disk storage, optional Cloudinary                      |
| Deployment | Single service: Express serves the Vite build, the REST API and `/uploads` |

## Features

- **Public site** — Home, Catalog, Categories, Product Details, About, Contact, 404.
- **Catalog** — server-side search, category / price / availability filters, 5 sort modes,
  infinite "load more", shareable query state.
- **Trilingual content** — every category and product stores UZ / RU / EN name, description and
  spec values in the database. UI language persists in `localStorage`.
- **Design** — dark / light theme, glassmorphism, mesh/industrial motif, animated 3D wireframe hero
  (React Three Fiber), GSAP + Framer Motion reveals, custom cursor, branded loading screen,
  page transitions, scroll progress. All motion respects `prefers-reduced-motion`.
- **Admin panel** (`/admin`) — dashboard stats, full product CRUD with drag-free image uploads and
  tri-lingual spec editor, category CRUD, site settings (contacts, home copy, SEO), profile and
  password management. Protected by JWT + origin guard.
- **SEO** — per-page metadata, canonical URLs, Open Graph, JSON-LD, dynamic `sitemap.xml`,
  `robots.txt`, semantic headings, lazy images.
- **Security** — Helmet, CORS allow-list, rate limiting (global / login / upload), Zod validation,
  Prisma parameterized queries, httpOnly cookies, bcrypt, XSS-safe rendering.
- **Performance** — route-level code splitting (Ant Design and Three.js never load on the public
  landing page), long-lived immutable asset caching, WebP images, lazy loading.

## Project structure

```
setka/
├─ client/                 Vite + React app
│  ├─ public/images/seed/  Committed seed artwork (survives redeploys)
│  └─ src/
│     ├─ admin/            Admin route tree (lazy chunk)
│     ├─ components/       Shared UI (Navbar, Footer, ProductCard, HeroScene, …)
│     ├─ contexts/         Theme, Settings, Auth
│     ├─ hooks/            useApi, useLocalized, useReducedMotion, …
│     ├─ locales/          uz.json, ru.json, en.json
│     ├─ pages/            Public pages + pages/admin/*
│     ├─ services/         Typed API clients
│     └─ styles/           SCSS design system (_tokens, _base, _components, _pages, _admin)
├─ server/                 Express + Prisma API
│  ├─ prisma/              schema, migrations, seed data, seed image generator
│  └─ src/
│     ├─ config/           env, prisma, defaults
│     ├─ controllers/      auth, product, category, settings, stats, upload, seo
│     ├─ middlewares/      auth, validate, rateLimit, origin, upload, error
│     ├─ routes/           public + admin routers
│     ├─ services/         business logic, storage, settings
│     └─ validators/       Zod schemas
├─ scripts/pg.ts           Portable local PostgreSQL helper
└─ .env.example
```

## Local development

### 1. Requirements

- Node.js **20+**
- npm **10+**
- No global PostgreSQL needed — the repo ships a portable PostgreSQL 17 helper in `.pgbin`.

### 2. Install

```bash
npm install
```

### 3. Environment

Copy `.env.example` to `server/.env` and fill in the values:

```bash
cp .env.example server/.env
```

Local defaults already work with the portable database:

```dotenv
DATABASE_URL="postgresql://postgres@127.0.0.1:55432/turtkul_setka?schema=public"
JWT_SECRET="<at least 32 random characters>"
SITE_URL="http://localhost:5173"
ADMIN_EMAIL="admin@turtkulsetka.uz"
ADMIN_PASSWORD="SetkaAdmin2026!"
```

> The portable database has no password and only listens on `127.0.0.1:55432`.

### 4. Database

```bash
npm run db:init      # first time: initdb + start + create database
npm run db:start     # subsequent runs: start the server
npm run db:status
```

Apply schema and seed demo content:

```bash
npm run prisma:generate
npm run db:migrate
npm run db:seed
```

Seed content: **9 categories**, **27 products** (26 public), **84 WebP renders**, admin user and
default site settings. Seeding is idempotent.

### 5. Run

```bash
npm run dev
```

- Site: <http://localhost:5173>
- API: <http://localhost:4000/api>
- Admin: <http://localhost:5173/admin>

The Vite dev server proxies `/api` and `/uploads` to port 4000.

### 6. Production build (single service)

```bash
npm run build        # client → client/dist, server → server/dist
npm start            # Express serves the SPA, API and uploads on :4000
```

Open <http://localhost:4000>.

## Admin

| URL            | Credentials                                  |
| -------------- | -------------------------------------------- |
| `/admin/login` | `ADMIN_EMAIL` / `ADMIN_PASSWORD` from the env |

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are **required** by the seed (no built-in defaults). Set them in
`server/.env` before running `npm run db:seed`, and change the password after the first production
login in **Admin → Settings → Account**.

## API overview

| Method | Endpoint                       | Auth | Description                              |
| ------ | ------------------------------ | ---- | ---------------------------------------- |
| GET    | `/api/health`                  | —    | Health + database check                  |
| GET    | `/api/categories`              | —    | Active categories with product counts    |
| GET    | `/api/categories/:slug`        | —    | Category + its products                  |
| GET    | `/api/products`                | —    | List: `q`, `category`, `minPrice`, `maxPrice`, `inStock`, `sort`, `page`, `limit` |
| GET    | `/api/products/featured`       | —    | Featured products                        |
| GET    | `/api/products/new`            | —    | New products                             |
| GET    | `/api/products/:slug`          | —    | Product detail + related products        |
| GET    | `/api/settings`                | —    | Public site settings                     |
| POST   | `/api/auth/login`              | —    | Admin login (sets httpOnly cookie)       |
| POST   | `/api/auth/logout`             | —    | Clear cookie                             |
| GET    | `/api/auth/me`                 | JWT  | Current admin                            |
| PUT    | `/api/auth/profile`            | JWT  | Update own name                          |
| PUT    | `/api/auth/password`           | JWT  | Change password                          |
| GET    | `/api/admin/stats`             | JWT  | Dashboard counters and breakdowns        |
| *      | `/api/admin/products`          | JWT  | Product CRUD                             |
| *      | `/api/admin/categories`        | JWT  | Category CRUD                            |
| GET    | `/api/admin/settings`          | JWT  | Full settings                            |
| PUT    | `/api/admin/settings`          | JWT  | Update settings                          |
| POST   | `/api/admin/uploads`           | JWT  | Multipart image upload (max 10 files)    |
| GET    | `/sitemap.xml`, `/robots.txt`  | —    | Dynamic SEO files                        |

Error shape: `{ "error": { "message": string, "code": string, "details"?: unknown } }`.

## Production deployment

The app is designed as **one Node service + one managed PostgreSQL database**.

### Environment variables

| Variable                | Required | Notes                                              |
| ----------------------- | -------- | -------------------------------------------------- |
| `NODE_ENV`              | yes      | `production`                                       |
| `PORT`                  | yes      | Most hosts inject this automatically               |
| `DATABASE_URL`          | yes      | Managed Postgres URL (`?sslmode=require`)          |
| `JWT_SECRET`            | yes      | ≥ 32 random chars (`openssl rand -base64 48`)      |
| `JWT_EXPIRES_IN`        | no       | Default `12h`                                      |
| `SITE_URL`              | yes      | Public HTTPS origin, e.g. `https://example.com`    |
| `ADMIN_EMAIL`           | seed     | First admin email                                  |
| `ADMIN_PASSWORD`        | seed     | First admin password (≥ 8 chars)                   |
| `ADMIN_NAME`            | seed     | Display name                                       |
| `CLOUDINARY_*`          | no       | Enables Cloudinary image storage                   |
| `UPLOAD_DIR`            | no       | Persistent upload path (e.g. `/var/data/uploads`)  |
| `SUPABASE_*`            | no       | Supabase Storage for uploads (public bucket)       |

> **Supabase:** copy the **Session pooler** connection string (port `5432`) and append
> `?sslmode=require`. The transaction pooler (port `6543`) needs `?pgbouncer=true`, which is meant
> for serverless hosts; a long-running Render service should use the session pooler.

### Steps

1. Create a PostgreSQL database (Supabase, Neon, Render, Railway, …).
2. Deploy this repository as a Node web service.
   - Build: `npm ci --include=dev && npx prisma generate --schema server/prisma/schema.prisma && npm run build`
   - Start: `npx prisma migrate deploy --schema server/prisma/schema.prisma && node server/dist/server.js`
   - Health check: `/api/health`
3. Set the environment variables above.
4. Run migrations and the seed once:

   ```bash
   npx prisma migrate deploy --schema server/prisma/schema.prisma
   npm run db:seed
   ```

5. Point the host at the service and set `SITE_URL` to the final HTTPS origin.
6. Log in at `/admin`, change the password, update contact details and SEO copy in Settings.

### Notes

- **Free Render instance**: the current `free` plan spins down after ~15 minutes of inactivity.
  A Supabase `pg_cron` job pings `/api/health` every 10 minutes so the service and the Supabase
  project stay active. For guaranteed 24/7 uptime, upgrade the service to the `starter` plan in
  Render.
- **Uploads**: with `SUPABASE_*` configured, admin uploads are stored in the public Supabase
  Storage bucket `product-images`, so they survive redeploys. Without it, local disk storage needs a
  persistent volume. Seed artwork is committed to the repo and always available.
- **Cookies**: the admin session is an httpOnly cookie scoped to the site origin. Single-service
  deployment avoids cross-origin cookie issues.
- **Migrations**: always use `prisma migrate deploy` in production (never `migrate dev`).

## Scripts

| Command               | Description                                        |
| --------------------- | -------------------------------------------------- |
| `npm run dev`         | API + Vite dev server concurrently                 |
| `npm run dev:server`  | API only (tsx watch)                               |
| `npm run dev:client`  | Vite only                                          |
| `npm run build`       | Build client and server                            |
| `npm start`           | Run the production server                          |
| `npm run db:init`     | Initialise portable PostgreSQL + database          |
| `npm run db:start`    | Start portable PostgreSQL                          |
| `npm run db:stop`     | Stop portable PostgreSQL                           |
| `npm run db:status`   | Check portable PostgreSQL status                   |
| `npm run prisma:generate` | Generate Prisma client                        |
| `npm run db:migrate`  | Apply migrations (development)                     |
| `npm run db:seed`     | Seed categories, products, images, admin, settings |
| `npm run db:reset`    | Reset database and reseed                          |

## License

Proprietary — © TURTKUL SETKA UZ. All rights reserved.
