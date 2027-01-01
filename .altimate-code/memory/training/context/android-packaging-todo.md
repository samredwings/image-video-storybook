---
id: training/context/android-packaging-todo
scope: project
created: 2027-01-01T12:42:58.908Z
updated: 2027-01-01T15:28:45.524Z
tags: ["training","context"]
citations: [{"file":"TODO.md","line":1,"note":"Capacitor Android packaging checklist"}]
---

<!-- training
kind: context
source: TODO.md
applied: 6
-->
# Android Packaging Plan (from TODO.md)

Planned Capacitor Android wrapper steps for `apps/web`:
- Install Capacitor tooling + add scripts in `apps/web`
- Add `apps/web/capacitor.config.*` pointing to Next.js build output
- Optional: minimal web app manifest/icons
- Generate `apps/web/android/` via `npx cap add android`
- Sync web assets via `npx cap sync`
- Build release APK via `npx cap build android` and verify under `apps/web/android/app/build/outputs/apk/...`
