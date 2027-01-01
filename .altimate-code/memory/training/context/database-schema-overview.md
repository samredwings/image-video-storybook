---
id: training/context/database-schema-overview
scope: project
created: 2027-01-01T12:42:55.029Z
updated: 2027-01-01T14:52:26.179Z
tags: ["training","context"]
citations: [{"file":"apps/api/prisma/schema.prisma","line":1,"note":"Verified all 12 Prisma models"}]
---

<!-- training
kind: context
source: apps/api/prisma/schema.prisma
applied: 4
-->
# Database Schema Overview

All 12 Prisma models in `apps/api/prisma/schema.prisma` (PostgreSQL):
- **User**: Authentication and roles (Admin/Creator/User); optional `dateOfBirth`, `termsAcceptedAt`, `privacyAcceptedAt`
- **Storyboard**: Project organization
- **Character**: Character profiles and traits
- **Story**: Generated stories (rating, NSFW score metadata)
- **Scene**: Video scene records and prompts
- **SceneCharacter**: Join model linking scenes and characters
- **GenerationJob**: Async video processing queue records (Bull + Redis)
- **NSFWCheck**: Permissive audit trail (always ALLOW)
- **AuditLog**: User activity logging
- **ApiKey**: API authentication key management
- **UserApiKey**: Per-user stored provider API keys (BYOK)
- **MediaAsset**: Uploaded/generated media assets (optional `mimeType`, `sizeBytes`, `storageKind`)
