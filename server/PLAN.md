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

### Module 4: Analytics Engine *(Primary Focus)*
- Created `VisitorVisit` ([visitorVisit.model.ts](./src/models/visitorVisit.model.ts)) and `VisitorEvent` ([visitorEvent.model.ts](./src/models/visitorEvent.model.ts)) with compound indexes.
- Added [visitorParser.ts](./src/utils/visitorParser.ts) for real IP extraction, offline GeoIP lookup (`geoip-lite`), User-Agent parsing (`ua-parser-js`), bot detection, and referrer normalization.
- Added `analytics.service.ts`, `analytics.controller.ts`, and `analytics.routes.ts` with parallel MongoDB aggregations (`summary`, `byCountry`, `byBrowser`, `byDevice`, `byReferrer`, `topPages`, `topProjects`, `dailyTrend`, `recentVisits`).
- Endpoints: `POST /api/v1/analytics/visit`, `POST /api/v1/analytics/event` *(public)*; `GET /api/v1/analytics/overview` *(admin)*.

---

### Module 5: Profile, Resume & Inquiries
- Created singleton `Profile` ([profile.model.ts](./src/models/profile.model.ts)) and `Inquiry` ([inquiry.model.ts](./src/models/inquiry.model.ts)) models.
- Added `uploadResumePdf` (`application/pdf`, `memoryStorage`) in [upload.middleware.ts](./src/middleware/upload.middleware.ts) and Backblaze B2 resume storage in [profile.service.ts](./src/services/profile.service.ts).
- Added `profile.controller.ts`, `profile.routes.ts`, `inquiry.service.ts`, `inquiry.controller.ts`, and `inquiry.routes.ts`.
- Endpoints: `GET /api/v1/profile`, `POST /api/v1/inquiries` *(public)*; `PUT /api/v1/profile`, `POST /api/v1/profile/resume`, `GET/PATCH/DELETE /api/v1/inquiries` *(admin)*.

### Module 6: Cloud Object Storage (Backblaze B2)
- Integrated **Backblaze B2** S3-compatible storage (`s3.us-east-005.backblazeb2.com`, bucket `my-project-storage`) using `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`.
- Switched Multer to `memoryStorage` and added `storage.service.ts` (`uploadFileToB2`, `getFileUrl` with presigned URLs for private buckets, `deleteFileFromB2`) for both Projects and Resume PDFs.

---

## Remaining Tasks
- Backfill/upload missing project images from previous portfolio via Admin console.
- Finalize any Admin Panel UI tweaks and deploy to AWS EC2 (`ENABLE_DEPLOY=true`).

---

## Changes Log
- **2026-12-09**: Removed `asyncHandler.ts` and standardized on explicit `try / catch` blocks across all services and controllers (see [RULES.md](./RULES.md)).
- **2026-12-09**: Removed `ApiError.ts` as well; controllers and services use explicit `try / catch` directly with a minimal `error.middleware.ts` and direct `app` export from `app.ts`.
- **2026-12-10**: Completed Projects module ahead of Analytics; updated `RULES.md` to standardize arrow-function controllers.
- **2026-12-10**: Switched frontend project views to live MongoDB APIs; deferred project image migration (Cloudflare R2 vs AWS S3) to Module 6.
- **2026-12-10**: Added GitHub Actions CI workflow ([ci.yml](../.github/workflows/ci.yml)) to run `client` build and `server` typecheck/build on pushes and PRs to `main`.
- **2026-12-10**: Added `deploy` job (SCP + SSH + PM2) to [ci.yml](../.github/workflows/ci.yml) gated by `vars.ENABLE_DEPLOY == 'true'`, plus [DEPLOY_EC2.md](../DEPLOY_EC2.md) setup guide.
- **2026-12-10**: Integrated Backblaze B2 S3-compatible storage (`storage.service.ts` + Multer `memoryStorage`) for project image/logo uploads and presigned download URLs.
- **2026-12-14**: Implemented Analytics Engine (`VisitorVisit`, `VisitorEvent`, `geoip-lite`, `ua-parser-js`, bot filtering, and `/overview` aggregations).
- **2026-12-17**: Completed Module 5 (Profile, Resume PDF upload to Backblaze B2, and Inquiries CRUD).
