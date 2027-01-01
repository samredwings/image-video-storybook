---
id: training/playbook/dev-and-deploy-commands
scope: project
created: 2027-01-01T12:42:57.931Z
updated: 2027-01-01T15:20:54.690Z
tags: ["training","playbook"]
citations: [{"file":"README.md","line":27,"note":"Setup, dev, and build commands"}]
---

<!-- training
kind: playbook
source: README.md
applied: 5
-->
# Dev, Test & Deployment Commands (from README.md)

- **Setup**:
  - `npm install`
  - `cp .env.example .env.local` (note: `prisma-migration-workflow` requires `apps/api/.env` with `DATABASE_URL`)
  - `docker-compose up -d` (Postgres 16, Redis 7, MinIO)
  - `npm run db:migrate`
  - `npm run dev`
- **Tests**: `npm run test:unit`, `npm run test:integration`, `npm run test:e2e`, `npm run test:coverage`
- **Quality**: `npm run lint`, `npm run format`, `npm run type-check`
- **Build/Deploy**: `npm run build`, `npm run start`, `docker build -t image-video-storybook:latest .`
