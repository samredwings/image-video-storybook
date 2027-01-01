---
id: training/context/api-endpoints-catalog
scope: project
created: 2027-01-01T12:42:53.999Z
updated: 2027-01-01T15:20:54.689Z
tags: ["training","context"]
citations: [{"file":"FEATURES.md","line":78,"note":"Base API endpoint catalog"},{"file":"apps/api/src/index.ts","line":88,"note":"Verified mounted route prefixes (19 modules)"}]
---

<!-- training
kind: context
source: FEATURES.md + apps/api/src/index.ts
applied: 5
-->
# API Endpoints Catalog

From `FEATURES.md`, verified against `apps/api/src/index.ts` (19 route modules: 3 public + 16 protected):
- **Public**: `/health`, `/api/auth`, `/api/models` (`GET /uncensored`, `POST /generate-uncensored`), `/api/offline` (`GET /models`, `GET /models/compatible`, `POST /generate`, `POST /stream`)
- **Stories**: `/api/stories` (`POST /generate`, `GET /`, `GET/PUT/DELETE /:id`; also mounts `buildStoryRoutes`)
- **Characters**: `/api/characters` (`GET/POST /`, `GET/PUT/DELETE /:id`)
- **Roleplay**: `/api/roleplay` (`POST /respond`, `POST /generate-from-chat`)
- **Videos**: `/api/videos` (`POST /generate`, `GET /job/:jobId`, `GET /providers`)
- **Unrestricted**: `/api/unrestricted` (`POST /generate`, `/generate/image-with-face`, `/generate/video-with-face`)
- **Creative**: `/api/creative` (`POST /enhance`, `/generate-scenes`, `/style-transfer`, `/character-voice`)
- **Content check**: `/api/content` (`POST /nsfw/check` — always returns ALLOW)
- **Additional mounted protected prefixes**: `/api/dashboard`, `/api/storyboards`, `/api/scenes`, `/api/publish`, `/api/export`, `/api/user/keys`, `/api/media-assets`, `/api/sex-game`, `/api/me` (GDPR)
