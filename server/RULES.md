# Backend Engineering Rules

Concise rules for `server/` (Node.js + TypeScript + Express + MongoDB/Mongoose).

## 1. Error Handling
- **Explicit `try / catch` only**: Every controller and service method must handle errors with an explicit `try / catch` block. Controllers handle HTTP error responses directly or forward unexpected errors via `next(error)`.
- **No `asyncHandler` or custom `ApiError` class**: Keep error handling direct and simple.

## 2. Architecture & Code Style
- **Functional Programming**: Use plain functions and modules across services, controllers, and middlewares (no unnecessary classes). Keep helpers minimal and readable.
- **Controller Style**: Write controller handlers as arrow functions (`export const handlerName = async (req, res, next) => { ... }`).
- **TypeScript Strict Mode**: Keep `strict: true` clean (`npm run typecheck` must pass with 0 errors).
- **Layered Modules**: Separate each feature into `model` -> `service` -> `controller` -> `routes`, keeping business logic inside services and HTTP handling inside controllers.
- **Database**: Use MongoDB via Mongoose ODM (`versionKey: false`, `timestamps: true`).

## 3. Auth & Access Control
- **Admin-Only Identity**: Use a dedicated `Admin` collection (single seeded owner account). No public user registration or `User` table.
- **JWT Protection**: Protect all mutating and analytics-read endpoints with JWT middleware.

## 4. Scope & Storage
- **Focused Backend**: Keep modules lean—no WebSockets, no announcements, no unnecessary abstractions.
- **Media Storage**: Parse uploads in memory with Multer (`memoryStorage`) and store all files in **Backblaze B2** via `storage.service.ts` (no local disk uploads).
