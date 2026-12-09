# Backend Implementation Plan

A focused, module-by-module roadmap for the portfolio backend (`Node.js + TypeScript + Express + MongoDB`).

---

## Completed

### Module 1: Core Foundation
- Initialized `server/` with TypeScript (`strict: true`), `tsx` dev watcher, and `tsc` build.
- Configured `env.ts` (`.env` loader), `db.ts` (Mongoose connection), and `error.middleware.ts` (`notFoundHandler`, `errorHandler`).
- Created `app.ts` (`trust proxy`, `helmet`, `cors`, `morgan`, `/uploads` static serving, `/api/v1/health`) and `server.ts` (graceful shutdown).

### Module 2: Admin Auth & Database Seeding
- Created `Admin` singleton model ([admin.model.ts](./src/models/admin.model.ts)).
- Added `auth.service.ts`, `auth.controller.ts`, `auth.routes.ts`, and `protectAdmin` JWT middleware ([auth.middleware.ts](./src/middleware/auth.middleware.ts)).
- Created `admin.seed.ts` (`npm run seed:admin`) to seed/update the single admin account from `.env`.
- Endpoints: `POST /api/v1/auth/login`, `GET /api/v1/auth/me`.

### Module 3: Projects
- Created `Project` schema ([project.model.ts](./src/models/project.model.ts)) matching the previous portfolio (`ownerId -> Admin`, `projectType`, `category`, `title`, `description`, `logo`, `images`, `technologies`, `liveUrls`, `gitHubRepoLink`, `featured`, `order`, `isActive`).
- Added local Multer upload middleware ([upload.middleware.ts](./src/middleware/upload.middleware.ts)) for `logo` and `images`.
- Added `project.service.ts`, `project.controller.ts`, and `project.routes.ts`.
- Endpoints: `GET /api/v1/projects`, `GET /api/v1/projects/:id`, `POST/PUT/DELETE /api/v1/projects/:id` (admin).

---

## Upcoming Modules

### Module 4: Analytics Engine *(Primary Focus)*
- **Models**:
  - `VisitorSession` (`sessionId`, `ip`, `geo` `{ country, region, city, timezone }`, `device` `{ type, os, browser }`, `referrer`, `utmSource`, `isBot`, `visitCount`, `lastSeenAt`)
  - `VisitorEvent` (`sessionId`, `eventType`, `path`, `metadata`, `timestamp`)
- **Services**: IP normalization, GeoIP + User-Agent parsing, bot filtering, and MongoDB aggregation pipelines.
- **Endpoints**:
  - `POST /api/v1/analytics/visit` *(public)*
  - `POST /api/v1/analytics/event` *(public)*
  - `GET /api/v1/analytics/overview` *(admin — time-series, top pages, geo, devices, referrers, project clicks, resume downloads)*

### Module 4: Projects
- **Model**: `Project` (aligned with previous portfolio: `ownerId` -> `Admin`, `projectType`, `category`, `title`, `description`, `logo`, `images`, `technologies`, `liveUrls`, `gitHubRepoLink`, `featured`, `order`, `isActive`).
- **Uploads**: Multer middleware for project `logo` and `images`.
- **Endpoints**:
  - `GET /api/v1/projects`, `GET /api/v1/projects/:id` *(public)*
  - `POST/PUT/DELETE /api/v1/projects/:id` *(admin)*

### Module 5: Profile, Resume & Inquiries
- **Models**: `Profile` (singleton bio/links/resumeUrl) & `Inquiry` (`name`, `email`, `subject`, `message`, `status`).
- **Endpoints**:
  - `GET /api/v1/profile`, `POST /api/v1/inquiries` *(public)*
  - `PUT /api/v1/profile`, `POST /api/v1/profile/resume`, `GET/PATCH/DELETE /api/v1/inquiries` *(admin)*

### Module 6: Cloud Object Storage Migration *(Deferred)*
- **Storage**: Migrate project images/logos and resume PDF from local `/uploads` to **Cloudflare R2** or **AWS S3** (whichever offers the better free tier / lower cost).
- **Data**: Upload/backfill missing project images for the records imported from the previous portfolio.

---

## Changes Log
- **2026-12-09**: Removed `asyncHandler.ts` and standardized on explicit `try / catch` blocks across all services and controllers (see [RULES.md](./RULES.md)).
- **2026-12-09**: Removed `ApiError.ts` as well; controllers and services use explicit `try / catch` directly with a minimal `error.middleware.ts` and direct `app` export from `app.ts`.
- **2026-12-10**: Completed Projects module ahead of Analytics; updated `RULES.md` to standardize arrow-function controllers.
- **2026-12-10**: Switched frontend project views to live MongoDB APIs; deferred project image migration (Cloudflare R2 vs AWS S3) to Module 6.
- **2026-12-10**: Added GitHub Actions CI workflow ([ci.yml](../.github/workflows/ci.yml)) to run `client` build and `server` typecheck/build on pushes and PRs to `main`.
