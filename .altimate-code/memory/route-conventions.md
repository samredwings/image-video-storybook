---
id: route-conventions
scope: project
created: 2026-07-07T22:48:20.057Z
updated: 2027-01-01T12:44:02.270Z
tags: ["conventions","routes","api"]
---

# API Route Conventions

- **Pattern**: Each route file has its own `Router()`, Zod validation schema, and default export
- **Auth**: 19 route modules registered in `apps/api/src/index.ts` — 3 public (`/api/auth`, `/api/models`, `/api/offline`, plus `/health`) and 16 protected by `authMiddleware` (JWT Bearer token); `publishingRoutes` is mounted at both `/api/publish` and `/api/export`
- **Error handling**: Zod validation errors return 400; all other errors return 500 with descriptive messages (with central `errorHandler` at end)
- **Route registration**: Public routes registered before protected ones, 404 + `errorHandler` at end
- **PrismaClient usage**: 3 newer routes (`auth.ts`, `media-assets.ts`, `gdpr.ts`) share `prisma` from `../lib/prisma`; 13 routes still instantiate their own `new PrismaClient()`
- **Zod schemas used for runtime validation** — not just TypeScript types
