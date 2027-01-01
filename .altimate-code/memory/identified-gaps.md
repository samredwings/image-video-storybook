---
id: identified-gaps
scope: project
created: 2026-07-07T22:48:24.321Z
updated: 2027-01-01T00:00:00.000Z
tags: ["gaps","todo","issues"]
---

# Known Gaps (updated Jan 2027)

## Resolved
- **Roleplay safety guard** (`looksLikeExplicitSexRequest()`): Removed in commit `55bda0d`.
- **`generateStoryFromImageAnalyses()` auto-routing**: Routes `BANGLA_INCEST_CHOTI` to Bangla generator (`apps/api/src/utils/ai-provider.ts:860-862`).
- **Publishing stubs**: `/api/export/story` and `/api/publish/story` updated in commit `55bda0d`.
- **Dashboard tile**: Added in commit `55bda0d`.
- **Unrestricted image/video & offline generation stubs**: Wired `image-with-face`, `video-with-face`, `generateUnrestrictedVideo`, and `POST /api/offline/generate` to `ai-provider.ts` with `503` when no provider is configured (no fake placeholder URLs).
- **API TypeScript & full monorepo build errors**: Installed `express-rate-limit`, `rate-limit-redis`, `multer`, `@types/multer` in `@storybook/api`; replaced top-level `await` in `src/lib/rate-limit.ts` with lazy initialization; added optional schema fields (`User.dateOfBirth`, `User.termsAcceptedAt`, `User.privacyAcceptedAt`, `MediaAsset.mimeType`, `MediaAsset.sizeBytes`, `MediaAsset.storageKind`) to `apps/api/prisma/schema.prisma` and regenerated Prisma Client; fixed `src/lib/security.ts`, `src/routes/build-story.ts`, `src/routes/sex-game.ts`, and `src/utils/sex-game-engine.ts`. All 6/6 packages type-check and build green.
- **ESLint errors**: Fixed 2 `no-useless-escape` errors in `apps/api/src/routes/auth.ts` (`PASSWORD_RE`) and removed unused imports in `auth.ts` (`jwt`, `SignOptions`, `AuthRequest`) and `media-assets.ts` (`config`). `npm run lint` now passes with 0 errors across the monorepo.
- **Offline video model**: Added `cogvideox-5b-q4` (`type: "video"`, `ramRequired: "8GB"`) to `OFFLINE_MODELS` in `apps/api/src/routes/offline.ts` with listing, RAM compatibility, generation, and 503 unit tests in `offline.test.ts`.
- **Sex-game Redis fallback bug**: Fixed `getRedis()` in `apps/api/src/utils/sex-game-engine.ts` where a failed initial Redis connection left the rejected `connecting` promise cached forever, breaking the in-memory fallback on all subsequent calls.
- **Unit test coverage expanded**: Added `security.test.ts` (5 tests), `rate-limit.test.ts` (2 tests), `sex-game-engine.test.ts` (4 tests), and 4 video model tests in `offline.test.ts` (6 test files, 30 tests passing total).

## Still Open
1. **Prisma migration for new optional columns**: `apps/api/prisma/schema.prisma` now includes `User.dateOfBirth`, `User.termsAcceptedAt`, `User.privacyAcceptedAt`, `MediaAsset.mimeType`, `MediaAsset.sizeBytes`, `MediaAsset.storageKind`. Run `npx prisma migrate dev --name add_user_dob_and_media_metadata` in `apps/api/` once PostgreSQL is running and `apps/api/.env` is configured.
2. **Dedicated face-embedding preservation backend**: `image-with-face` and `video-with-face` now call `generateImage`/`generateVideo`, returning `facePreservationApplied: false` with a note when `faceImageUrl` is provided because no IP-Adapter/face-swap backend is configured.
3. **Additional route test coverage & warnings**: Other routes (e.g., `auth`, `stories`, `roleplay`, `media-assets`) still lack dedicated unit tests; `npm run lint` has 56 pre-existing warnings (34 API, 22 web) and `express-rate-limit` logs deprecation/`ERR_ERL_KEY_GEN_IPV6` warnings in `rate-limit.ts`.
