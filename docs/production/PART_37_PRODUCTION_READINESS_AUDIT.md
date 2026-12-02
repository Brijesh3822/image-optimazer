# Part 37 — Shopify Image Optimizer Full Production Readiness Audit

**Audit Date:** November 28, 2026  
**Repository / Branch:** `D:\project\image-optimazer` (`develop` at commit `55e4913888aa31fd98909c77a985d0b428ecbd2b`)  
**Scope:** Strict read-only full-stack production & Shopify App Store readiness audit (code, architecture, security, Shopify integration, image engine, bulk queue, auto-optimization, Prisma/PostgreSQL, billing, UI/UX, performance, Render deployment, testing, and App Store launch readiness).  
**Production Verdict:** **`NOT READY FOR PRODUCTION OR APP STORE SUBMISSION (41 / 100)`**

---

## 1. Executive Summary

The **Shopify Image Optimizer** repository contains a substantial full-stack React Router v7 + TypeScript + Prisma + Sharp application with genuine SSRF defenses, Shopify App Bridge v4 integration, 2026-07 Admin GraphQL staged uploads (`stagedUploadsCreate` + `fileUpdate`), GDPR compliance webhook endpoints, a 3-tier billing structure (`FREE`, `PRO`, `GROWTH`), deterministic SEO scoring, analytics charts, and public legal/support pages.

However, deep static code inspection contradicts earlier optimistic internal reports ([`PART_22_COMPLETION_REPORT.md`](file:///d:/project/image-optimazer/docs/app-store/PART_22_COMPLETION_REPORT.md), [`PART_22_LAUNCH_READINESS_CHECKLIST.md`](file:///d:/project/image-optimazer/docs/app-store/PART_22_LAUNCH_READINESS_CHECKLIST.md)) and exposes **5 release-blocking (`P0`) defects** alongside **8 critical (`P1`) defects**, **5 (`P2`) defects**, and **3 (`P3`) improvements**:

1. **Incomplete Prisma Migrations (`P0-01`):** [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations) covers only 6 of 10 models, 2 of 5 enums, 5 of 6 foreign keys, and 22 of 47 constraints/indexes in [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma). Running `prisma migrate deploy` on a new staging or production database leaves missing tables (`ImageOptimization`, `Subscription`, etc.) and fails runtime queries.
2. **Ephemeral In-Memory Background Queue (`P0-02`):** [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts) runs unawaited fire-and-forget worker promises guarded by in-memory `Set`/`Map` structures inside the single Render web process, resulting in killed jobs, orphaned `PROCESSING` states, and memory pressure on deploy/restart/sleep/scaling.
3. **Critical Monthly Billing & Feature Quota Bypasses (`P0-03`):** `POST /api/sync-products`, the `/app` SSR loader auto-queue path, and the background queue worker (`executeOptimizationJob`) create and execute `OptimizationJob` rows **without checking monthly image credits or AVIF/automation permissions**; downgrades also leave `ShopSettings.autoOptimize` and `enableAvif` active.
4. **Auto-Optimize Loop & Irreversible In-Place Overwrite (`P0-04`):** Shopify `fileUpdate` mutates `MediaImage` in-place with no backup/restore capability (`RESTORED` enum is misused for larger-than-original skips), and `products/update` webhooks detect the resulting CDN URL change, overwrite `Image.originalUrl`, reset `status: "PENDING"`, and re-queue already-optimized images.
5. **Unprovisioned Staging Infrastructure & Template Configuration (`P0-05`):** [`shopify.app.toml`](file:///d:/project/image-optimazer/shopify.app.toml) points to `https://example.com` with demo template metafields/metaobjects, [`shopify.app.staging.toml`](file:///d:/project/image-optimazer/shopify.app.staging.toml) holds `<YOUR_STAGING_*>` placeholders, template UI routes (`/` and `/app/additional`) remain live, legal contact env vars are unset in [`render.yaml`](file:///d:/project/image-optimazer/render.yaml), and zero live Shopify dev-store E2E checks have executed.

---

## 2. Current Architecture

- **Framework & Runtime:** Node.js `>=20.19 <22 || >=22.12` (`node:22-bookworm-slim` in [`Dockerfile`](file:///d:/project/image-optimazer/Dockerfile)), React Router v7 (`@react-router/serve` v7.12.0), React 18.3.1, Vite 6.3.6, TypeScript 5.9.3 ([`package.json`](file:///d:/project/image-optimazer/package.json)).
- **Shopify Integration:** `@shopify/shopify-app-react-router` v1.2.1 with `AppDistribution.AppStore`, `ApiVersion.July26` (`2026-07`), `future.expiringOfflineAccessTokens: true`, `PrismaSessionStorage` ([`app/shopify.server.ts`](file:///d:/project/image-optimazer/app/shopify.server.ts)), and `@shopify/app-bridge-react` v4.2.4 ([`app/routes/app.tsx`](file:///d:/project/image-optimazer/app/routes/app.tsx)).
- **Database:** PostgreSQL (Neon Serverless) via Prisma 6.16.3 (`output = "../app/generated/prisma"`, CommonJS shim via [`scripts/ensure-prisma-commonjs.cjs`](file:///d:/project/image-optimazer/scripts/ensure-prisma-commonjs.cjs), singleton client in [`app/db.server.ts`](file:///d:/project/image-optimazer/app/db.server.ts)).
- **Image Engine:** In-memory buffer download + SSRF checks (`validateSafeDownloadUrl`) + `sharp` v0.35.3 (`libvips`) conversion (`webp`, `avif`, `jpeg`, `png`) + Shopify Staged Uploads (`stagedUploadsCreate` -> HTTP `PUT`/`POST` -> `fileUpdate` -> `node` polling) ([`app/services/imageOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts), [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts)).
- **Queue & Async Processing:** In-process `triggerOptimizationQueue()` reading FIFO `PENDING` rows from PostgreSQL `OptimizationJob` table, guarded only by process-local `activeWorkers` (`Map`) and `activeJobIds` (`Set`) ([`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts)).
- **Frontend UI:** Custom inline-styled & CSS-token React dashboard (`app/routes/app._index.tsx`, `app/styles/theme.css`, `app/components/*`) — zero `@shopify/polaris` runtime dependency.
- **Deployment Target:** Single Render Starter web service (`render.yaml`) connecting to external Neon PostgreSQL via `DATABASE_URL` (pooled) and `DIRECT_URL` (direct).

---

## 3. Architecture Diagram

```mermaid
flowchart TB
    Merchant["Merchant Browser (Shopify Admin Iframe)"] -->|"App Bridge v4 + Embedded Session"| AppLayout["app/routes/app.tsx"]
    AppLayout --> Dashboard["app/routes/app._index.tsx (SSR Loader + 6-Tab SPA)"]

    Dashboard -->|"GET /app (SSR Loader)"| GQLRead["Shopify Admin GraphQL 2026-07 (files paginated + products first:50)"]
    Dashboard -->|"GET /app if autoOptimize (Quota Bypass!)"| PG[(Neon PostgreSQL)]
    Dashboard -->|"POST /api/optimize-image"| ImgOpt["imageOptimizer.server.ts (Sharp In-Memory)"]
    Dashboard -->|"POST /api/optimize-file (hardcoded webp/80 in modal)"| FileOpt["shopifyFileOptimizer.server.ts"]
    Dashboard -->|"POST /api/optimization/bulk"| BulkAPI["api.optimization.bulk.ts"]
    Dashboard -->|"POST /api/sync-products (Quota Bypass!)"| SyncAPI["api.sync-products.ts"]
    Dashboard -->|"GET/POST /api/billing"| BillingAPI["billing.server.ts"]
    Dashboard -->|"GET/POST /api/settings"| SettingsAPI["settings.server.ts -> ShopSettings"]
    Dashboard -->|"POST /api/alt-text"| AltAPI["api.alt-text.ts -> ImageAltTextHistory"]
    Dashboard -->|"GET /api/analytics"| AnalyticsAPI["analytics.server.ts"]

    Shopify["Shopify Platform"] -->|"Webhooks (HMAC)"| Hooks["webhooks.products.* / app.* / GDPR"]
    Hooks -->|"Auto-Queue Jobs"| PG

    BulkAPI --> PG
    SyncAPI --> PG
    ImgOpt -->|"SSRF Check + HTTP Fetch (Full RAM Buffer)"| ShopifyCDN["Shopify CDN"]
    FileOpt -->|"stagedUploadsCreate + fileUpdate (In-Place)"| Shopify

    PG -->|"Fire-and-Forget Promise (In-Memory Map/Set)"| QueueWorker["queue.server.ts (Inside Web Process - No Quota Check)"]
    QueueWorker --> ImgOpt
    QueueWorker -->|"Admin Session or Raw Fetch Fallback"| Shopify
    QueueWorker -->|"fileUpdate triggers products/update"| Shopify
```

---

## 4. Existing Features

| Feature Area | Implemented Components & Routes |
| :--- | :--- |
| **OAuth & Embedded App Shell** | [`app/shopify.server.ts`](file:///d:/project/image-optimazer/app/shopify.server.ts), [`app/routes/auth.$.tsx`](file:///d:/project/image-optimazer/app/routes/auth.$.tsx), [`app/routes/auth.login/route.tsx`](file:///d:/project/image-optimazer/app/routes/auth.login/route.tsx), [`app/routes/app.tsx`](file:///d:/project/image-optimazer/app/routes/app.tsx) |
| **Dashboard Overview & Analytics** | [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx), [`app/components/AnalyticsDashboard.tsx`](file:///d:/project/image-optimazer/app/components/AnalyticsDashboard.tsx), [`app/services/analytics.server.ts`](file:///d:/project/image-optimazer/app/services/analytics.server.ts), [`app/routes/api.analytics.ts`](file:///d:/project/image-optimazer/app/routes/api.analytics.ts) |
| **Shopify Files Browser & Search/Filter** | [`app/components/ShopifyFilesGrid.tsx`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx) |
| **Single Image Preview & Replacement** | [`app/routes/api.optimize-image.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts), [`app/routes/api.optimize-file.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts), [`app/components/OptimizationPreviewModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx) |
| **Bulk Optimization & Job Queue** | [`app/routes/api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts), [`app/components/BulkOptimizationModal.tsx`](file:///d:/project/image-optimazer/app/components/BulkOptimizationModal.tsx), [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts) |
| **Catalog Sync & Auto-Optimization Webhooks** | [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts), [`app/routes/webhooks.products.create.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.products.create.tsx), [`app/routes/webhooks.products.update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.products.update.tsx), [`app/services/productWebhook.server.ts`](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts) |
| **SEO Score & Alt-Text Editor** | [`app/utils/seoAnalyzer.ts`](file:///d:/project/image-optimazer/app/utils/seoAnalyzer.ts), [`app/components/ImageSeoDetailsModal.tsx`](file:///d:/project/image-optimazer/app/components/ImageSeoDetailsModal.tsx), [`app/components/EditAltTextModal.tsx`](file:///d:/project/image-optimazer/app/components/EditAltTextModal.tsx), [`app/routes/api.alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.alt-text.ts) |
| **Optimization History** | [`app/components/OptimizationHistoryTable.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationHistoryTable.tsx), [`app/components/OptimizationDetailsModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationDetailsModal.tsx) |
| **Settings & Presets** | [`app/components/OptimizationSettingsCard.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx), [`app/services/settings.server.ts`](file:///d:/project/image-optimazer/app/services/settings.server.ts), [`app/routes/api.settings.ts`](file:///d:/project/image-optimazer/app/routes/api.settings.ts) |
| **Subscriptions & Billing** | [`app/types/billing.ts`](file:///d:/project/image-optimazer/app/types/billing.ts), [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts), [`app/routes/api.billing.ts`](file:///d:/project/image-optimazer/app/routes/api.billing.ts), [`app/components/BillingCard.tsx`](file:///d:/project/image-optimazer/app/components/BillingCard.tsx) |
| **GDPR & Lifecycle Webhooks** | [`app/routes/webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx), [`app/routes/webhooks.app.scopes_update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx), `webhooks.customers.{data_request,redact}.tsx`, [`app/routes/webhooks.shop.redact.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx) |
| **Health & Public Legal/Support** | [`app/routes/health.ts`](file:///d:/project/image-optimazer/app/routes/health.ts), [`app/routes/privacy.tsx`](file:///d:/project/image-optimazer/app/routes/privacy.tsx), [`app/routes/terms.tsx`](file:///d:/project/image-optimazer/app/routes/terms.tsx), [`app/routes/support.tsx`](file:///d:/project/image-optimazer/app/routes/support.tsx) |

---

## 5. Features That Work Based on Code Evidence

- **Core Sharp Buffer & HTTP Download Engine (`Automated tests passed: 43/43` + `Verified by static inspection`):** [`optimizeBuffer()`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts#L208-L395) and `optimizeImage()` accurately convert JPEG/PNG/WebP/AVIF, preserve aspect ratio without upscaling, enforce 40 MP / 10,000 px / 50 MB limits post-download, skip replacement if `optimizedSize >= originalSize`, validate redirects cleanly against SSRF (`validateSafeDownloadUrl`), and pass all 43 assertions in [`scripts/test-optimizer.ts`](file:///d:/project/image-optimazer/scripts/test-optimizer.ts).
- **TypeScript Compilation, ESLint & Prisma Schema Syntax (`Passed`):** `npm run typecheck` (`react-router typegen && tsc --noEmit`), `npm run lint`, and `npx prisma validate` all exited with code `0` on the current repository state.
- **Health Check Endpoint (`Verified by static inspection`):** [`app/routes/health.ts`](file:///d:/project/image-optimazer/app/routes/health.ts) safely runs `SELECT 1` without exposing credentials or schema metadata, returning HTTP `200`/`503` with `Cache-Control: no-cache, no-store, must-revalidate`.
- **GDPR Erasure Logic (`Verified by static inspection`, DB script not run):** [`app/routes/webhooks.shop.redact.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx) deletes `imageOptimization`, `imageAltTextHistory`, `optimizationSettings`, `session`, and cascade-deletes `Shop`.
- **SEO Score Calculator (`Verified by static inspection`):** [`app/utils/seoAnalyzer.ts`](file:///d:/project/image-optimazer/app/utils/seoAnalyzer.ts) deterministically evaluates alt existence/length, filename pattern, dimensions, optimization state, and format into `/100` score breakdowns.

---

## 6. Features Incomplete or Disconnected

| Item | Evidence of Incomplete / Disconnected State |
| :--- | :--- |
| **Original Image Backup & Restore** | Zero original-byte archival or restore endpoint exists. `RESTORED` in [`OptimizationRecordStatus`](file:///d:/project/image-optimazer/prisma/schema.prisma#L224-L231) is written ONLY for skipped larger-than-original runs ([`queue.server.ts:322,330`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L322-L330)), then displayed inconsistently as `Restored` in [`Badge.tsx:158`](file:///d:/project/image-optimazer/app/components/ui/Badge.tsx#L158) and `SKIPPED` in [`OptimizationDetailsModal.tsx:22-23`](file:///d:/project/image-optimazer/app/components/OptimizationDetailsModal.tsx#L22-L23). |
| **Original Format Preservation** | `"original"` format option in UI ([`OptimizationSettingsCard.tsx:75-83,315`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx#L75-L83)) is silently overridden to `"webp"` in [`api.optimize-file.ts:134`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts#L134), [`queue.server.ts:271`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L271), and [`api.optimization.bulk.ts:235`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts#L235). |
| **Resize / `preserveDimensions` Toggle** | `ShopSettings.enableResize`, `maxWidth`, and `maxHeight` exist in Prisma and settings persistence ([`settings.server.ts:84,144`](file:///d:/project/image-optimazer/app/services/settings.server.ts#L84)), but no UI dimension input exists and neither the queue nor `/api/optimize-file` passes setting-based resize bounds. |
| **Plan File-Size & Dimension Caps** | [`PLAN_CONFIGS`](file:///d:/project/image-optimazer/app/types/billing.ts#L48-L122) defines per-tier `maxFileSize` (15/30/50 MB) and `maxDimensions` (2048/4096/8192 px), but no backend service enforces them. |
| **Interactive Comparison Slider** | [`support.tsx:106`](file:///d:/project/image-optimazer/app/routes/support.tsx#L106) and [`PART_22_ASSET_AND_SCREENSHOT_CHECKLIST.md:84`](file:///d:/project/image-optimazer/docs/app-store/PART_22_ASSET_AND_SCREENSHOT_CHECKLIST.md#L84) describe an interactive split comparison slider, whereas [`OptimizationPreviewModal.tsx:686-888`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx#L686-L888) renders two side-by-side static cards. |
| **AI Alt-Text & Alt-Text Audit History UI** | `ShopSettings.enableAiAltText` ([`schema.prisma:159`](file:///d:/project/image-optimazer/prisma/schema.prisma#L159)), `ShopifyFile.altTextStatus?: "AI"` ([`ShopifyFilesGrid.tsx:39`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx#L39)), and `ImageAltTextHistory` writes in [`api.alt-text.ts:130`](file:///d:/project/image-optimazer/app/routes/api.alt-text.ts#L130) are never read or rendered in the UI; [`EditAltTextModal.tsx`](file:///d:/project/image-optimazer/app/components/EditAltTextModal.tsx) is manual-only. |
| **Header Notification Bell & Store Selector** | [`Header.tsx:280-323`](file:///d:/project/image-optimazer/app/components/layout/Header.tsx#L280-L323) renders a Notifications bell with an active badge dot and zero `onClick` handler; [`Header.tsx:151-158`](file:///d:/project/image-optimazer/app/components/layout/Header.tsx#L151-L158) renders a no-op `onChange={() => {}}` store dropdown. |
| **Dead DB Model, Routes & Security Header Helper** | [`OptimizationSettings`](file:///d:/project/image-optimazer/prisma/schema.prisma#L211-L222) is unused (`settings.server.ts` uses `ShopSettings`); [`api.bulk-optimize.ts`](file:///d:/project/image-optimazer/app/routes/api.bulk-optimize.ts), [`api.update-alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.update-alt-text.ts), [`api.diagnostics.ts`](file:///d:/project/image-optimazer/app/routes/api.diagnostics.ts), and [`app/utils/securityHeaders.server.ts`](file:///d:/project/image-optimazer/app/utils/securityHeaders.server.ts) have zero active callers in the app. |
| **Template Boilerplate Routes** | [`app/routes/_index/route.tsx`](file:///d:/project/image-optimazer/app/routes/_index/route.tsx) (`[your app]`) and [`app/routes/app.additional.tsx`](file:///d:/project/image-optimazer/app/routes/app.additional.tsx) (`Additional page`) remain active in navigation & routing. |

---

## 7. P0 Findings — Release Blockers

### `P0-01`
- **Finding ID:** `P0-01`
- **Priority:** `P0 — Release blocker`
- **Category:** Database / Deployment
- **Problem:** Checked-in Prisma migration SQL files are incomplete and out of sync with `prisma/schema.prisma`, and an index is missing even on the baseline database.
- **Evidence:** [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations) contains only `20260811154931_init` and `20260814162455_add_shopify_session_user_id`. Per schema comparison and Part 33/34 baseline database audit ([`PART_33_MIGRATION_GAP_AUDIT_REPORT.md`](file:///d:/project/image-optimazer/docs/deployment/PART_33_MIGRATION_GAP_AUDIT_REPORT.md)), existing migration SQL covers only 6 of 10 models, 2 of 5 enums, 5 of 6 foreign keys, and 22 of 47 PK/unique/index entries — omitting `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`, enums `OptimizationRecordStatus`, `PlanTier`, `SubscriptionStatus`, and `OptimizationJob_shopId_imageId_idx` (also missing from baseline `neondb`). Render boot runs `npm run setup` (`prisma migrate deploy` in [`package.json:14`](file:///d:/project/image-optimazer/package.json#L14)).
- **File path:** [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma), [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations), [`render.yaml:9`](file:///d:/project/image-optimazer/render.yaml#L9), [`package.json:14`](file:///d:/project/image-optimazer/package.json#L14).
- **Impact:** Any clean staging or production PostgreSQL database provisioned via `prisma migrate deploy` will lack core tables/enums and crash every optimization, billing, settings, analytics, and GDPR query at runtime.
- **Recommended fix:** Reconcile migration history in staging before deploy: generate a forward schema migration capturing all missing tables/enums/constraints/indexes (`OptimizationJob_shopId_imageId_idx`, etc.), baseline/mark existing baseline DB cleanly, and verify zero drift with `prisma migrate status` and `prisma migrate diff`.
- **Dependencies:** Dedicated staging Neon branch verification (`ep-shy-leaf-axbe5lhf`).
- **Verification method:** Run `prisma migrate deploy`, `prisma migrate status`, and schema introspection diff against blank/staging DB verifying 10/10 tables, 5/5 enums, 6/6 FKs, and 47/47 indexes/constraints.

### `P0-02`
- **Finding ID:** `P0-02`
- **Priority:** `P0 — Release blocker`
- **Category:** Bulk & Auto-Processing / Performance & Reliability / Deployment
- **Problem:** Background image optimization runs in an ephemeral in-memory queue inside the Render web server process with unsafe stale-lock bypasses.
- **Evidence:** [`app/services/queue.server.ts:25-26,37-43`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L25-L43) tracks workers via process-local `activeJobIds` (`Set`) and `activeWorkers` (`Map`), launched unawaited inside request lifecycles (`triggerOptimizationQueue()`). At [`line 55`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L55), if a batch runs longer than `180000` ms (3 min), `activeWorkers` permits spawning a second concurrent worker loop in the same process. [`render.yaml:4-5`](file:///d:/project/image-optimazer/render.yaml#L4-L5) provisions a single `starter` web service without a background worker.
- **File path:** [`app/services/queue.server.ts:25-180,542-568`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L25-L180), [`render.yaml:2-9`](file:///d:/project/image-optimazer/render.yaml#L2-L9).
- **Impact:** Deploys, Render Starter sleeps/restarts, or Sharp memory OOMs abruptly terminate active uploads mid-flight, leaving jobs stuck in `PROCESSING` until timeout, corrupting batch state, or racing across scaled replicas; polling HTTP requests can only trigger local execution accidentally if restarted cleanly.
- **Recommended fix:** Move execution to a dedicated persistent background worker process (e.g., PostgreSQL `FOR UPDATE SKIP LOCKED` lease/heartbeat worker or BullMQ/Redis worker on a dedicated Render Background Worker service) with atomic DB claim + lease extension, graceful `SIGTERM` drain, and zero process-local worker state.
- **Dependencies:** Persistent queue/worker topology (Redis or Postgres-backed lease worker) + Render service separation.
- **Verification method:** Kill/restart worker mid-20-image batch, simulate multi-worker contention (`concurrent workers = 2`), verify atomic single-claim per job and full recovery with zero duplicate `fileUpdate` calls.

### `P0-03`
- **Finding ID:** `P0-03`
- **Priority:** `P0 — Release blocker`
- **Category:** Billing & Subscription / Auto-Optimization / Bulk Processing
- **Problem:** Monthly billing credits and plan gates (`AVIF`, `autoOptimize`) can be bypassed via catalog sync, dashboard SSR auto-queue, background queue execution, concurrent races, and post-downgrade stale settings.
- **Evidence:**
  1. `POST /api/sync-products` defaults `forceQueue = true` ([`api.sync-products.ts:111`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts)) and creates `OptimizationJob` rows with `targetFormat: storeSettings.outputFormat === "avif" ? "avif" : "webp"` ([`lines 362-373,526-535`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts#L362-L373)) **without calling `canOptimizeImage`, `getMonthlyUsage`, or `canUseFormat`**.
  2. `app._index.tsx` SSR `loader` (`lines 538-623`) creates unlimited `OptimizationJob` rows whenever `settings.autoOptimize && hasWriteFiles` is true **without calling `canUseAutomaticOptimization`, `canOptimizeImage`, or `canUseFormat`**.
  3. [`queue.server.ts:233-274`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L233-L274) (`executeOptimizationJob`) executes queued jobs with **zero billing/plan re-validation**.
  4. [`billing.server.ts:359-415`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L359-L415) (`cancelShopifySubscription`) and [`webhooks.app.uninstalled.tsx:22-28`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx#L22-L28) downgrade/cancel subscriptions without clearing `ShopSettings.autoOptimize` or `enableAvif` (and uninstall leaves `plan` unchanged as `PRO`/`GROWTH` while `status: "CANCELLED"`).
  5. `canOptimizeImage()` ([`billing.server.ts:174-196`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L174-L196)) reads counts non-atomically outside transactions (TOCTOU race across parallel calls), and `ImageOptimization` `upsert` on `(shop, fileId)` allows unlimited free re-optimizations of previously optimized files in the same month without incrementing monthly credit consumption.
- **File path:** [`app/routes/api.sync-products.ts:111,362-373,526-535`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts#L362-L373), [`app/routes/app._index.tsx:538-623`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L538-L623), [`app/services/queue.server.ts:233-274`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L233-L274), [`app/services/billing.server.ts:174-196,359-415`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L174-L196), [`app/routes/webhooks.app.uninstalled.tsx:22-28`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx#L22-L28).
- **Impact:** Any merchant (including Free tier) can optimize thousands of images or use paid AVIF/auto-optimize features for $0, causing uncapped Sharp CPU/RAM burn and revenue leakage.
- **Recommended fix:** Enforce plan permissions and transactional/locked quota reservation before job enqueue AND re-verify in worker (`executeOptimizationJob`), remove job queueing side-effects from `GET /app` SSR loader, reset `autoOptimize = false` / `enableAvif = false` (and `plan = "FREE"` on uninstall) upon downgrade/uninstall, and track immutable monthly usage events separately from `ImageOptimization` snapshot state.
- **Dependencies:** `P0-01`, `P0-02`.
- **Verification method:** Automated integration tests simulating Free/over-quota/downgraded shops calling `/api/sync-products`, `GET /app`, `/api/optimization/bulk`, parallel `/api/optimize-file`, and worker execution.

### `P0-04`
- **Finding ID:** `P0-04`
- **Priority:** `P0 — Release blocker`
- **Category:** Auto-Optimization / Image Optimization / Data Integrity
- **Problem:** Auto-optimization and catalog sync trigger redundant re-optimization loops and permanently overwrite Shopify CDN assets and `Image.originalUrl` with no original restore path.
- **Evidence:** [`shopifyFileOptimizer.server.ts:209-242`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts#L209-L242) replaces Shopify's `MediaImage` in-place via `fileUpdate`. When Shopify updates the asset URL and triggers `products/update`, [`productWebhook.server.ts:472,524-536`](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts#L472-L536) checks `existingImage.originalUrl !== imageUrl`, overwrites `originalUrl` with the new URL, resets `status: "PENDING"` and `optimizedUrl: null`, and creates another `OptimizationJob` (which re-compresses already-optimized files). Likewise [`api.sync-products.ts:333-341,376-378`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts#L333-L341) unconditionally overwrites `originalUrl` and resets `FAILED` images to `PENDING` on re-sync. Meanwhile no original-image backup storage or restore flow exists anywhere in the app (`RESTORED` DB status is only used when skipping larger-than-original outputs).
- **File path:** [`app/services/productWebhook.server.ts:471-536`](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts#L471-L536), [`app/services/shopifyFileOptimizer.server.ts:209-242`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts#L209-L242), [`app/routes/api.sync-products.ts:333-380`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts#L333-L380).
- **Impact:** Webhook echo storms waste billing credits & Shopify API rate limits, permanently lose the original `originalUrl` reference, corrupt compression savings history, and leave merchants with zero ability to revert unwanted lossy compression on storefront photography.
- **Recommended fix:** Compare incoming webhook/sync URLs against BOTH `originalUrl` and `optimizedUrl` (plus `optimizedAt` / recent `fileUpdate` cooldown or Shopify MediaImage ID matching), preserve `originalUrl` immutably once optimized, separate `"SKIPPED"` from `"RESTORED"`, and decide cleanly between implementing real encrypted/S3/R2 original backup + Restore API vs strictly documenting irreversible replacement + optional pre-replace backup before launch.
- **Dependencies:** `P0-01`, `P0-02`.
- **Verification method:** Simulate webhook echo immediately after `fileUpdate`, confirm zero duplicate `OptimizationJob` rows created and `originalUrl` preserved; test restore flow (if implemented).

### `P0-05`
- **Finding ID:** `P0-05`
- **Priority:** `P0 — Release blocker`
- **Category:** Deployment / Shopify App Store Launch Readiness
- **Problem:** App configuration TOMLs contain placeholders and template scaffold definitions, staging cloud/Shopify/Neon infrastructure is unprovisioned, and zero live end-to-end verification has run.
- **Evidence:** [`shopify.app.toml:5,14-37,63`](file:///d:/project/image-optimazer/shopify.app.toml#L5) has `application_url = "https://example.com"`, `redirect_urls = []`, and template scaffold `[product.metafields.app.demo_info]` / `[metaobjects.app.example]`. [`shopify.app.staging.toml:9,11,69`](file:///d:/project/image-optimazer/shopify.app.staging.toml#L9-L11) still has `<YOUR_STAGING_CLIENT_ID>` and `<YOUR_STAGING_DOMAIN>`. Reports [`PART_31`](file:///d:/project/image-optimazer/docs/deployment/PART_31_FINAL_STAGING_INFRASTRUCTURE_REPORT.md) and [`PART_36`](file:///d:/project/image-optimazer/docs/deployment/PART_36_STAGING_CONNECTION_AND_INSPECTION_REPORT.md) verify that staging Render Web Service, Neon staging DB inspection (`ep-shy-leaf-axbe5lhf`), Partner Dashboard OAuth callbacks, and real Shopify dev-store install/billing/webhook smoke tests have NOT been completed.
- **File path:** [`shopify.app.toml`](file:///d:/project/image-optimazer/shopify.app.toml), [`shopify.app.staging.toml`](file:///d:/project/image-optimazer/shopify.app.staging.toml), [`render.yaml`](file:///d:/project/image-optimazer/render.yaml), [`PART_36_STAGING_CONNECTION_AND_INSPECTION_REPORT.md`](file:///d:/project/image-optimazer/docs/deployment/PART_36_STAGING_CONNECTION_AND_INSPECTION_REPORT.md).
- **Impact:** App cannot complete OAuth installation, webhook delivery, or embedded App Bridge rendering on Shopify Partner/Merchant environments.
- **Recommended fix:** Remove template demo metafields/metaobjects from TOML configs, provision Neon staging + Render staging service + Partner staging app, bind real HTTPS `application_url` & `/auth/callback` redirect URLs, execute full E2E smoke test on a Shopify dev store, then maintain a dedicated production Partner app config (`SHOPIFY_BILLING_TEST=false`).
- **Dependencies:** `P0-01`, `P1-05`, owner Partner/Render/Neon credentials.
- **Verification method:** Live dev-store install -> OAuth -> App Bridge load -> single/bulk/auto-optimize -> billing test approval/cancel -> uninstall & GDPR test via Shopify CLI.

---

## 8. P1 Findings — Must Fix Before Launch

### `P1-01`
- **Finding ID:** `P1-01`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Image Optimization / UI/UX
- **Problem:** Single-image replacement modal hardcodes `format: "webp"` and `quality: 80`, silently ignoring the merchant's Settings and the preview just shown to them.
- **Evidence:** [`ShopifyFilesGrid.tsx:305-306`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx#L305-L306) forwards `format` & `quality` props to `POST /api/optimize-image` for preview, yet [`ShopifyFilesGrid.tsx:1172-1181`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx#L1172-L1181) omits those props on `<OptimizationPreviewModal>`, and [`OptimizationPreviewModal.tsx:132-133`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx#L132-L133) hardcodes `format: "webp", quality: 80` in `POST /api/optimize-file`.
- **File path:** [`app/components/OptimizationPreviewModal.tsx:132-133`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx#L132-L133), [`app/components/ShopifyFilesGrid.tsx:1172-1181`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx#L1172-L1181).
- **Impact:** Pro/Growth merchants who configure AVIF or custom quality preview one file (`AVIF`) and unknowingly overwrite their Shopify store asset with a different format/quality (`WebP @ 80%`).
- **Recommended fix:** Pass `format` and `quality` (or preview metadata) cleanly into `<OptimizationPreviewModal>` and send them in `/api/optimize-file` requests.
- **Dependencies:** None.
- **Verification method:** Set Settings to AVIF 65% (on Pro), preview and replace an image, verify DB & `fileUpdate` uploaded AVIF 65%.

### `P1-02`
- **Finding ID:** `P1-02`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Image Optimization / UI/UX
- **Problem:** `"Original Format"` setting silently converts images to WebP, and `preserveDimensions` (`enableResize`) setting has no resize implementation.
- **Evidence:** [`OptimizationSettingsCard.tsx:76-78,315`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx#L76-L83) presents `"original"` as *"Preserves native format (PNG/JPEG) with lossless optimization"*, whereas [`api.optimize-file.ts:134`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts#L134), [`queue.server.ts:271`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L271), and [`api.optimization.bulk.ts:235`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts#L235) map `"original"` -> `"webp"`. Moreover, `ShopSettings.enableResize` (`!preserveDimensions`) is saved in [`settings.server.ts:144`](file:///d:/project/image-optimazer/app/services/settings.server.ts#L144) but never applied during queue or file optimization, and no dimension inputs exist in UI.
- **File path:** [`app/routes/api.optimize-file.ts:134,177`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts#L134), [`app/services/queue.server.ts:271`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L271), [`app/routes/api.optimization.bulk.ts:235`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts#L235), [`app/components/OptimizationSettingsCard.tsx:75-83,315,416-421`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx#L75-L83).
- **Impact:** Misleads merchants wanting to keep `.png`/`.jpg` extensions; unchecking "Preserve Original Dimensions" does nothing.
- **Recommended fix:** Wire `"original"` cleanly to `imageOptimizer.server.ts`'s `format: "original"` path (preserving input JPEG/PNG/WebP format) across `api.optimize-file.ts`, `api.optimization.bulk.ts`, and `queue.server.ts`; either add configurable `maxWidth`/`maxHeight` resizing UI + worker integration or remove dead `enableResize` toggle before App Store review.
- **Dependencies:** `P1-01`.
- **Verification method:** Optimize PNG and JPEG with `"original"` format selected; verify output preserves `.png`/`.jpg` format and shrinks bytes; test resize bounds.

### `P1-03`
- **Finding ID:** `P1-03`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Shopify Integration / Performance & Reliability
- **Problem:** Missing Shopify API throttling (`429` / GraphQL `THROTTLED`) exponential backoff, missing HTTP timeout on fallback GraphQL `fetch`, and incompatible background fallback with expiring offline tokens.
- **Evidence:** [`queue.server.ts:214`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L214), `shopifyFileOptimizer.server.ts`, `api.sync-products.ts`, `billing.server.ts`, and `app._index.tsx` do not handle HTTP `429` `Retry-After` or GraphQL `THROTTLED` cost exhaustion; raw `fetch` at `queue.server.ts:214` has no `AbortSignal.timeout`. Meanwhile [`app/shopify.server.ts:76-78`](file:///d:/project/image-optimazer/app/shopify.server.ts#L76-L78) enables `future: { expiringOfflineAccessTokens: true }`, which means raw DB token lookup (`queue.server.ts:199-225`) will fail on expired tokens if `unauthenticated.admin(shopDomain)` fails.
- **File path:** [`app/services/queue.server.ts:187-228`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L187-L228), [`app/shopify.server.ts:76-78`](file:///d:/project/image-optimazer/app/shopify.server.ts#L76-L78), [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts), [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts).
- **Impact:** Bulk jobs and large store catalog syncs crash on Shopify GraphQL rate-limit bursts (`THROTTLED`), hang indefinitely on stalled Shopify sockets, or fail background webhook jobs once offline tokens rotate/expire.
- **Recommended fix:** Wrap Shopify Admin GraphQL calls in a shared helper implementing `AbortSignal.timeout`, HTTP `429` (`Retry-After`) & `THROTTLED` jittered exponential backoff, and rely exclusively on Shopify SDK `unauthenticated.admin` token refresh/rotation.
- **Dependencies:** `P0-02`.
- **Verification method:** Unit test GraphQL wrapper against mock `429` + `THROTTLED` GraphQL cost responses and delayed responses.

### `P1-04`
- **Finding ID:** `P1-04`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Security & Authentication / Billing
- **Problem:** Security & billing robustness gaps: uncalled `securityHeaders.server.ts`, unvalidated billing `returnUrl`, non-distributed in-memory rate limiter, unclamped `quality`/`width` in `/api/optimize-file`, broken Shopify cancel error propagation, and inconsistent API auth responses.
- **Evidence:**
  - Repo search confirms `getSecurityHeaders` / `addSecurityHeaders` ([`securityHeaders.server.ts`](file:///d:/project/image-optimazer/app/utils/securityHeaders.server.ts)) has **0 callers** (leaving JSON APIs without `X-Content-Type-Options: nosniff` and CSP still permits `'unsafe-inline' 'unsafe-eval'` if used).
  - [`billing.server.ts:224-235`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L224-L235) & [`api.billing.ts:107`](file:///d:/project/image-optimazer/app/routes/api.billing.ts#L107) forward unvalidated client-supplied `returnUrl` to `appSubscriptionCreate`.
  - [`rateLimiter.server.ts:10`](file:///d:/project/image-optimazer/app/services/rateLimiter.server.ts#L10) uses a process-local `Map` (lost on restart/bypassed across instances).
  - [`api.optimize-file.ts:135,177`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts#L135) does not clamp `quality` (`1–100`) or `width` (`1–10000`) (`width < 0` or `NaN` risks errors), unlike [`api.optimize-image.ts:113-121`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts#L113-L121).
  - [`api.permissions.ts:52-66`](file:///d:/project/image-optimazer/app/routes/api.permissions.ts#L52-L66) returns HTTP `200` on caught auth/API exceptions; [`api.optimize-image.ts:9-19,34-43`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts#L9-L19) exposes unauthenticated GET JSON and returns raw `authErr.message` on `401`.
  - [`billing.server.ts:368-411`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L368-L411) swallows `appSubscriptionCancel` exceptions and ignores `userErrors`, yet still marks local DB as `FREE`.
- **File path:** [`app/utils/securityHeaders.server.ts`](file:///d:/project/image-optimazer/app/utils/securityHeaders.server.ts), [`app/services/billing.server.ts:224-235,368-411`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L224-L235), [`app/routes/api.billing.ts:107`](file:///d:/project/image-optimazer/app/routes/api.billing.ts#L107), [`app/services/rateLimiter.server.ts`](file:///d:/project/image-optimazer/app/services/rateLimiter.server.ts), [`app/routes/api.optimize-file.ts:135,177`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts#L135), [`app/routes/api.permissions.ts:52-66`](file:///d:/project/image-optimazer/app/routes/api.permissions.ts#L52-L66), [`app/routes/api.optimize-image.ts:9-43`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts#L9-L43).
- **Impact:** Open redirect risk on billing `returnUrl`; merchants could cancel locally while still being billed on Shopify; security headers missing on API routes; input edge cases on `/api/optimize-file`.
- **Recommended fix:** Ignore client `returnUrl` (construct server-side from `SHOPIFY_APP_URL` / `shopDomain`); enforce GraphQL `userErrors` checks in `cancelShopifySubscription`; apply shared `addSecurityHeaders` wrapper on responses without `'unsafe-eval'`; clamp all numeric API params consistently; return proper `401`/`500` HTTP codes with sanitized errors; upgrade rate limiter to Redis/Postgres if horizontal scaling is enabled.
- **Dependencies:** `P0-02`, `P0-05`.
- **Verification method:** Security & billing unit/integration tests covering malicious `returnUrl`, simulated Shopify `appSubscriptionCancel` `userErrors`, auth failures (`401`), and invalid `quality`/`width`.

### `P1-05`
- **Finding ID:** `P1-05`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Shopify App Store Launch Readiness / UI/UX
- **Problem:** Template scaffold pages (`[your app]`, `Additional page`), unconfigured legal/support contact metadata, misleading feature claims (`comparison slider`, intact URLs), and missing App Store brand/visual assets will fail Shopify App Review.
- **Evidence:** [`app/routes/_index/route.tsx:24-52`](file:///d:/project/image-optimazer/app/routes/_index/route.tsx#L24-L52) renders `"A short heading about [your app]"`; [`app/routes/app.tsx:22`](file:///d:/project/image-optimazer/app/routes/app.tsx#L22) & [`app/routes/app.additional.tsx`](file:///d:/project/image-optimazer/app/routes/app.additional.tsx) expose `"Additional page"` template tutorial; [`legalConfig.server.ts:19-22`](file:///d:/project/image-optimazer/app/utils/legalConfig.server.ts#L19-L22) reads `APP_LEGAL_ENTITY`/`APP_SUPPORT_EMAIL`/`APP_BUSINESS_ADDRESS`/`APP_GOVERNING_LAW` which are omitted from [`render.yaml`](file:///d:/project/image-optimazer/render.yaml), leaving `/privacy`, `/terms`, and `/support` without operator email/address; [`support.tsx:106,148`](file:///d:/project/image-optimazer/app/routes/support.tsx#L106) falsely describes an interactive comparison slider and guarantees URLs never change; 1200x1200 PNG icon and live App Store screenshots do not exist yet ([`PART_22_ASSET_AND_SCREENSHOT_CHECKLIST.md`](file:///d:/project/image-optimazer/docs/app-store/PART_22_ASSET_AND_SCREENSHOT_CHECKLIST.md)).
- **File path:** [`app/routes/_index/route.tsx`](file:///d:/project/image-optimazer/app/routes/_index/route.tsx), [`app/routes/app.tsx`](file:///d:/project/image-optimazer/app/routes/app.tsx), [`app/routes/app.additional.tsx`](file:///d:/project/image-optimazer/app/routes/app.additional.tsx), [`app/utils/legalConfig.server.ts`](file:///d:/project/image-optimazer/app/utils/legalConfig.server.ts), [`app/routes/{privacy,terms,support}.tsx`](file:///d:/project/image-optimazer/app/routes/privacy.tsx), [`render.yaml`](file:///d:/project/image-optimazer/render.yaml).
- **Impact:** Automatic rejection during Shopify App Store automated and manual review checks.
- **Recommended fix:** Replace `/` landing page with branded OAuth login/marketing view matching Image Optimizer (or clean redirect/login), remove `/app/additional` route & nav link, configure real legal entity & support email env vars cleanly, align `support.tsx` & `terms.tsx` wording with actual behavior, and produce 1200x1200 icon + real live-store screenshots.
- **Dependencies:** `P0-05`, owner business legal details & graphic design assets.
- **Verification method:** Inspect `/`, `/app`, `/privacy`, `/terms`, `/support` live on staging HTTPS domain and run full Shopify App Store submission checklist.

### `P1-06`
- **Finding ID:** `P1-06`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Performance & Reliability / Shopify Integration / UI/UX
- **Problem:** Dashboard SSR `loader` performs N+1 DB writes, fires unbounded parallel `HEAD` requests, truncates catalogs at 50 products, loads unbounded history, and the Files UI lacks pagination; `/api/sync-products` blocks HTTP requests with sequential pagination.
- **Evidence:** [`app/routes/app._index.tsx:388,396`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L388-L396) caps `products(first: 50)` / `images(first: 50)` (and `productWebhook.server.ts` caps `first: 50`), [`lines 444-451`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L444-L451) fetches all `ImageOptimization` rows without `take` limit, [`lines 498-523`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L498-L523) fires `Promise.allSettled(files.map(HEAD))` with no concurrency cap, and [`lines 538-623`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L538-L623) performs N+1 upserts/job creations on GET. Frontend [`ShopifyFilesGrid.tsx:803`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx#L803) renders all files in one DOM grid with zero pagination. Meanwhile [`api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts) and [`api.optimization.bulk.ts:289-467`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts#L289-L467) execute synchronous sequential N+1 DB/GraphQL loops inside HTTP `POST`.
- **File path:** [`app/routes/app._index.tsx:374-680`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L374-L680), [`app/components/ShopifyFilesGrid.tsx:803`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx#L803), [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts), [`app/routes/api.optimization.bulk.ts:289-467`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts#L289-L467).
- **Impact:** Stores with 500–5,000+ images will suffer slow/failing `/app` loads (gateway timeouts on Render or Node socket exhaustion from concurrent `HEAD` requests), browser UI lag, incomplete product counts/SEO metrics (>50 products), and HTTP `POST` timeouts on bulk/sync.
- **Recommended fix:** Remove all DB mutations and `HEAD` storms from SSR `loader` (use paginated `/api/*` endpoints + cursor pagination in Shopify Files UI), move full catalog sync into an async background job or Shopify Bulk Operations API, paginate history queries server-side, and batch `findMany` + `createMany` in `/api/optimization/bulk`.
- **Dependencies:** `P0-02`.
- **Verification method:** Load/benchmark `/app`, Files grid, `/api/sync-products`, and `/api/optimization/bulk` with seeded 1,000+ file/product fixture under latency & memory limits.

### `P1-07`
- **Finding ID:** `P1-07`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Database / Bulk & Auto-Processing
- **Problem:** `ImageOptimization` table upsert keys diverge between `COMPLETED` (`MediaImage` ID) and `FAILED`/`RESTORED` (`shopifyImageId`, potentially `ProductImage` ID), splitting optimization records per image.
- **Evidence:** [`queue.server.ts:443`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L443) writes `prisma.imageOptimization.upsert` using `fileId: targetFileId` (`gid://shopify/MediaImage/...`) when a job completes, whereas on skipped (`lines 309,314`) and failed (`lines 515,520`) outcomes it writes `fileId: image.shopifyImageId` (which for product webhooks is often `gid://shopify/ProductImage/...`).
- **File path:** [`app/services/queue.server.ts:305-334,439-483,511-535`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L305-L334), [`app/services/analytics.server.ts`](file:///d:/project/image-optimazer/app/services/analytics.server.ts).
- **Impact:** If a product webhook job fails once and succeeds on retry, BOTH a stale `FAILED` (`ProductImage/...`) row and a `COMPLETED` (`MediaImage/...`) row persist in `ImageOptimization`, permanently skewing `failedImages`, `successRate`, history tables, and UI status lookups.
- **Recommended fix:** Normalize canonical `fileId` resolution (preferring resolved `targetFileId` / `shopifyMediaId` consistently or adding explicit `imageId` FK) across `FAILED`, `SKIPPED`, and `COMPLETED` upserts, and transition status labels cleanly (`SKIPPED` instead of `RESTORED`).
- **Dependencies:** `P0-01`, `P0-04`.
- **Verification method:** Trigger failed job -> retry -> success for a `ProductImage`-originated job and assert exactly 1 canonical row in `ImageOptimization` with `COMPLETED`.

### `P1-08`
- **Finding ID:** `P1-08`
- **Priority:** `P1 — Must fix before launch`
- **Category:** Image Optimization / Performance & Security
- **Problem:** Image downloader buffers unbounded payloads into Node RAM before checking 50 MB limit, lacks EXIF auto-orientation (`.rotate()`) prior to metadata strip, and fails to guard animated WebP/PNG or SVG early or enforce tier file-size/dimension caps.
- **Evidence:** [`imageOptimizer.server.ts:178-189`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts#L178-L189) executes `await response.arrayBuffer()` *before* checking `buffer.length > DEFAULT_OPTIMIZER_CONFIG.maxFileSizeBytes` (`50MB`) or response `Content-Length`; [`lines 164-176`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts#L164-L176) blocklist omits `image/svg+xml`; Sharp pipeline (`lines 259-341`) calls no `.rotate()`, stripping EXIF orientation silently without rotating pixels, and does not check `metadata.pages > 1` for animated WebP/PNG before re-encoding single frames; tier `maxFileSize` (15/30/50 MB) and `maxDimensions` in [`PLAN_CONFIGS`](file:///d:/project/image-optimazer/app/types/billing.ts#L61-L111) are never checked anywhere.
- **File path:** [`app/services/imageOptimizer.server.ts:164-349`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts#L164-L349), [`app/types/billing.ts:61-111`](file:///d:/project/image-optimazer/app/types/billing.ts#L61-L111).
- **Impact:** Large/malicious HTTP responses can OOM the 512MB Render Starter instance before `maxFileSizeBytes` checks fire; portrait smartphone product photos can rotate 90° sideways after optimization; animated WebP/PNG assets lose animation frames; plan file-size/dimension tier promises are unenforced.
- **Recommended fix:** Enforce early `Content-Length` rejection plus streaming byte-counter cap during download; reject `image/svg+xml` and `metadata.pages > 1` explicitly; call `.rotate()` on Sharp before resize/encode; enforce tier-specific `maxFileSize`/`maxDimensions` in optimizer & routes.
- **Dependencies:** None.
- **Verification method:** Unit tests in `scripts/test-optimizer.ts` covering oversized streaming responses (>50 MB without full buffering), EXIF-rotated JPEG orientation preservation, animated WebP/PNG skip, and SVG rejection.

---

## 9. P2 Findings — Should Fix

### `P2-01`
- **Finding ID:** `P2-01`
- **Priority:** `P2 — Should fix`
- **Category:** UI/UX / Accessibility / Shopify Consistency
- **Problem:** Embedded UI omits Shopify Polaris React, ships unwired header controls, uses native `window.confirm()`, omits pagination in `ShopifyFilesGrid`, leaves `BillingCard` state unsynced after revalidation, and has keyboard/a11y gaps.
- **Evidence:** `@shopify/polaris` is absent from [`package.json`](file:///d:/project/image-optimazer/package.json); [`theme.css:487-534`](file:///d:/project/image-optimazer/app/styles/theme.css#L487-L534) manually shims Tailwind utility classes; [`Header.tsx:280-323`](file:///d:/project/image-optimazer/app/components/layout/Header.tsx#L280-L323) renders an unclickable Notifications bell with dot indicator; [`Header.tsx:151-158`](file:///d:/project/image-optimazer/app/components/layout/Header.tsx#L151-L158) renders an inert store dropdown; [`BulkOptimizationModal.tsx:383`](file:///d:/project/image-optimazer/app/components/BulkOptimizationModal.tsx#L383) calls `window.confirm()`; [`BillingCard.tsx:31`](file:///d:/project/image-optimazer/app/components/BillingCard.tsx#L31) initializes `useState(initialUsage)` without a sync `useEffect`; [`OptimizationHistoryTable.tsx:508`](file:///d:/project/image-optimazer/app/components/OptimizationHistoryTable.tsx#L508) renders unbounded page buttons; modals lack focus trapping and clickable cards use `<div role="button">`.
- **File path:** [`package.json`](file:///d:/project/image-optimazer/package.json), [`app/styles/theme.css`](file:///d:/project/image-optimazer/app/styles/theme.css), [`app/components/layout/Header.tsx`](file:///d:/project/image-optimazer/app/components/layout/Header.tsx), [`app/components/BulkOptimizationModal.tsx:383`](file:///d:/project/image-optimazer/app/components/BulkOptimizationModal.tsx#L383), [`app/components/BillingCard.tsx:31`](file:///d:/project/image-optimazer/app/components/BillingCard.tsx#L31), [`app/components/ShopifyFilesGrid.tsx`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx), [`app/components/OptimizationHistoryTable.tsx:508`](file:///d:/project/image-optimazer/app/components/OptimizationHistoryTable.tsx#L508).
- **Impact:** Degraded Shopify-native feel, blocked/broken `window.confirm()` inside strict embedded browsers, stale usage bars post-revalidation, non-functional UI chrome (bell/dropdown) flagged in App Store QA, and poor keyboard navigation.
- **Recommended fix:** Remove fake Notifications bell & inert Store dropdown (or wire real Queue/Activity popover); replace `window.confirm()` with in-app modal/App Bridge dialog; sync `BillingCard` state with `initialUsage` prop; paginate `ShopifyFilesGrid` + window page buttons in `OptimizationHistoryTable`; enforce real `<button>` elements & modal focus traps; optionally migrate gradually to Polaris Web Components / `@shopify/polaris`.
- **Dependencies:** `P1-05`, `P1-06`.
- **Verification method:** Manual & Playwright keyboard/responsive audit inside embedded Shopify Admin iframe across desktop and 375px mobile viewports.

### `P2-02`
- **Finding ID:** `P2-02`
- **Priority:** `P2 — Should fix`
- **Category:** Shopify Integration / SEO Diagnostics
- **Problem:** Shopify Files GraphQL query omits `filename` while normalizer prioritizes `node.alt` over URL pathname, skewing SEO filename diagnostics.
- **Evidence:** [`app._index.tsx:233-237`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L233-L237) assigns `name = node.filename || node.alt || getFileDisplayName(url, "File")`, yet `fetchAllShopifyFiles` (`lines 265-330`) never selects `filename` on `MediaImage`/`GenericFile`. Whenever `node.alt` is non-empty, `file.name` becomes the alt text instead of the filename, making [`isGenericFileName()`](file:///d:/project/image-optimazer/app/utils/seoAnalyzer.ts#L36-L45) pass even for `IMG_1234.jpg`. Also `ImageSeoDetailsModal.tsx:33` passes `format: file.name` instead of `optimizations[file.id]?.optimizedFormat`.
- **File path:** [`app/routes/app._index.tsx:233-329`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L233-L329), [`app/components/ImageSeoDetailsModal.tsx:33`](file:///d:/project/image-optimazer/app/components/ImageSeoDetailsModal.tsx#L33).
- **Impact:** Inaccurate SEO scores and misleading filenames displayed in file cards and audit logs.
- **Recommended fix:** Extract real filename from `getFileDisplayName(url)` (or query URL filename explicitly; note Shopify `MediaImage` exposes URL via `image.url`), avoid using `node.alt` as `file.name`, and pass `optimizedFormat` to `ImageSeoDetailsModal`.
- **Dependencies:** None.
- **Verification method:** Verify file cards and `seoAnalyzer` report `IMG_1234.jpg` accurately even when `alt` text is descriptive.

### `P2-03`
- **Finding ID:** `P2-03`
- **Priority:** `P2 — Should fix`
- **Category:** Maintainability / Architecture / Analytics
- **Problem:** Dead models, duplicate/unreferenced API routes, broken History Retry handler, and polling effect dependency loop.
- **Evidence:** Prisma `OptimizationSettings` model (`schema.prisma:211-222`) is unused by `settings.server.ts`; `ImageAltTextHistory` is never read in UI; [`api.update-alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.update-alt-text.ts), [`api.diagnostics.ts`](file:///d:/project/image-optimazer/app/routes/api.diagnostics.ts), and [`api.bulk-optimize.ts`](file:///d:/project/image-optimazer/app/routes/api.bulk-optimize.ts) (1 byte/line) are dead routes; [`AnalyticsDashboard.tsx:60,94`](file:///d:/project/image-optimazer/app/components/AnalyticsDashboard.tsx#L60-L111) includes `analytics` inside `fetchAnalytics` dependencies, re-creating the 20s polling `setInterval` on every update; [`app._index.tsx:890-892`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L890-L892) `handleRetryHistoryItem` ignores the passed `HistoryRecord` and just switches tabs.
- **File path:** [`prisma/schema.prisma:211-244`](file:///d:/project/image-optimazer/prisma/schema.prisma#L211-L244), [`app/routes/api.{bulk-optimize,update-alt-text,diagnostics}.ts`](file:///d:/project/image-optimazer/app/routes/api.update-alt-text.ts), [`app/components/AnalyticsDashboard.tsx:57-111`](file:///d:/project/image-optimazer/app/components/AnalyticsDashboard.tsx#L57-L111), [`app/routes/app._index.tsx:890-892`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L890-L892).
- **Impact:** Schema bloat, dead attack surface routes, unstable analytics polling timers, and confusing Retry UX in History.
- **Recommended fix:** Deprecate/remove unused `OptimizationSettings` table and dead `/api/*` stubs (`api.bulk-optimize.ts`, `api.update-alt-text.ts`); stabilize `fetchAnalytics` via functional state / ref; wire History Retry button to re-open optimization for that specific file or retry failed `OptimizationJob`.
- **Dependencies:** `P0-01`.
- **Verification method:** Static dead-code check, clean TypeScript build, React Hooks check, and manual History retry test.

### `P2-04`
- **Finding ID:** `P2-04`
- **Priority:** `P2 — Should fix`
- **Category:** Testing / CI/CD
- **Problem:** Test suite lacks a standard isolated test runner, CI/CD workflow, UI/E2E coverage, and safe database isolation; 6 of 7 `npm test` scripts write to whichever DB `.env` points at.
- **Evidence:** `GITHUB_CI=False`, `TESTS_DIR=False`. [`package.json:22`](file:///d:/project/image-optimazer/package.json#L22) chains standalone `tsx` scripts where 6 scripts (`test-privacy-webhooks.ts`, `test-part14-security-hardening.ts`, `test_billing.ts`, `test_analytics.ts`, `test-part10-bulk-optimization.ts`, `test-part9-auto-optimization.ts`) directly `create`/`deleteMany` rows via `app/db.server.ts`. Zero tests cover React components, `/api/*` HTTP endpoints end-to-end, Shopify `429` retry/backoff, or Playwright embedded flows.
- **File path:** [`package.json:22`](file:///d:/project/image-optimazer/package.json#L22), [`scripts/*.ts`](file:///d:/project/image-optimazer/scripts/test-optimizer.ts), [`test_billing.ts`](file:///d:/project/image-optimazer/test_billing.ts), [`test_analytics.ts`](file:///d:/project/image-optimazer/test_analytics.ts).
- **Impact:** Running `npm test` in a production-configured environment mutates database records; regressions in routes, billing gates, webhooks, and UI go undetected until manual staging/merchant encounters.
- **Recommended fix:** Introduce Vitest (unit + mocked DB/GraphQL API route tests), isolated ephemeral test PostgreSQL schema/container for DB integration tests (requiring explicit `TEST_DATABASE_URL` guard), Playwright E2E smoke tests, and a GitHub Actions CI workflow blocking merges without green checks.
- **Dependencies:** `P0-01`.
- **Verification method:** `ci.yml` executes `typecheck`, `lint`, Vitest unit/route tests cleanly without touching dev/prod DB, plus gated integration suite against isolated test DB.

### `P2-05`
- **Finding ID:** `P2-05`
- **Priority:** `P2 — Should fix`
- **Category:** Webhooks / Observability / Reliability
- **Problem:** Webhook handlers lack uniform invalid-HMAC `401` guards and `X-Shopify-Webhook-Id` deduplication, and production lacks structured logging & external error tracking.
- **Evidence:** [`webhooks.app.uninstalled.tsx:6`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx#L6) & [`webhooks.app.scopes_update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx) call `await authenticate.webhook(request)` without explicit try/catch returning `401` like the other 5 webhooks; `webhooks.products.*` lack `X-Shopify-Webhook-Id` idempotency tracking; entire app relies on unstructured `console.log`/`console.warn`/`console.error` with zero Sentry/OpenTelemetry/structured JSON logs.
- **File path:** [`app/routes/webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx), [`app/routes/webhooks.app.scopes_update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx), [`app/routes/webhooks.products.{create,update}.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.products.create.tsx).
- **Impact:** Harder incident triage during live Shopify review/merchant failures and duplicate webhook retry work on high-velocity stores.
- **Recommended fix:** Add structured JSON logger (`pino` or lightweight request-ID logger), Sentry/Render error reporting hook, uniform explicit HMAC error handling, and short-TTL `X-Shopify-Webhook-Id` idempotency tracking.
- **Dependencies:** None.
- **Verification method:** Invalid HMAC returns `401` across all 7 webhook endpoints; repeated delivery with same `X-Shopify-Webhook-Id` short-circuits cleanly; errors appear with request/shop context in logs.

---

## 10. P3 Findings — Post-Launch Improvements

### `P3-01`
- **Finding ID:** `P3-01`
- **Priority:** `P3 — Post-launch improvement`
- **Category:** SEO / Alt-Text Features
- **Problem:** Schema fields `ShopSettings.enableAiAltText` and `ImageAltTextHistory` audit logs are unexposed in UI.
- **Evidence:** [`prisma/schema.prisma:159,233-244`](file:///d:/project/image-optimazer/prisma/schema.prisma#L159), [`api.alt-text.ts:130`](file:///d:/project/image-optimazer/app/routes/api.alt-text.ts#L130).
- **File path:** [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma), [`app/components/EditAltTextModal.tsx`](file:///d:/project/image-optimazer/app/components/EditAltTextModal.tsx).
- **Impact:** Missed upsell/merchant productivity opportunity; no audit trail UI for alt-text edits.
- **Recommended fix:** Expose a paginated Alt-Text History drawer inside `EditAltTextModal` and optionally ship AI/template-based alt-text suggestions as a Pro/Growth feature.
- **Dependencies:** Core launch completion.
- **Verification method:** UI test displaying prior `ImageAltTextHistory` entries and optional template/AI generation.

### `P3-02`
- **Finding ID:** `P3-02`
- **Priority:** `P3 — Post-launch improvement`
- **Category:** UI/UX / Image Optimization
- **Problem:** Interactive before/after comparison slider and per-image override controls are missing in modals.
- **Evidence:** [`OptimizationPreviewModal.tsx:686-888`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx#L686-L888) renders static side-by-side cards with no quality/format override selector inside the modal.
- **File path:** [`app/components/OptimizationPreviewModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx), [`app/components/BulkOptimizationModal.tsx`](file:///d:/project/image-optimazer/app/components/BulkOptimizationModal.tsx).
- **Impact:** Merchants must switch tabs to Settings to test different quality/format values.
- **Recommended fix:** Add a draggable split-screen image comparator and inline format/quality override selector with live re-preview in `OptimizationPreviewModal`.
- **Dependencies:** `P1-01`, `P1-02`.
- **Verification method:** Browser visual check of split slider and live re-preview API invocation.

### `P3-03`
- **Finding ID:** `P3 — Post-launch improvement`
- **Category:** Performance & Scalability
- **Priority:** `P3 — Post-launch improvement`
- **Problem:** No multi-region CDN prefetching, scheduled cleanup of historical logs, or Shopify Bulk Operations API for enterprise catalogs (>10k products).
- **Evidence:** [`api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts) and [`app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx) rely on paginated synchronous Admin GraphQL queries.
- **File path:** [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts), [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx).
- **Impact:** Large Shopify Plus catalogs (>10k products) sync slowly.
- **Recommended fix:** Implement Shopify `bulkOperationRunQuery` JSONL ingestion for huge catalogs and retention archiving for old job logs.
- **Dependencies:** `P0-02`, `P1-06`.
- **Verification method:** Synthetic benchmark against >10k catalog mock dataset.

---

## 11. Security Findings

| Check | Status | Details & Evidence |
| :--- | :--- | :--- |
| **OAuth & Embedded Sessions** | `Verified (Static)` / `Live NOT VERIFIED` | [`shopify.server.ts`](file:///d:/project/image-optimazer/app/shopify.server.ts) enforces `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, and `https://` `SHOPIFY_APP_URL` in production; uses `PrismaSessionStorage` with `expiringOfflineAccessTokens: true`. |
| **Multi-Tenant Shop Isolation** | `Verified (Static)` / `DB Test NOT RUN` | Primary routes scope reads/writes cleanly by authenticated `session.shop` (`shop.id` / `shopifyDomain`). Cross-shop access blocked (`api.optimization.bulk.ts:416`), though dependent on valid Shopify JWT/session auth. |
| **SSRF & Redirect Protection** | `Verified (Static)` | `validateSafeDownloadUrl` + manual 5-hop redirect re-validation in [`imageOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts) blocks loopback (`localhost`, `127.0.0.1`, hex/octal/decimal), private ranges, metadata IPs. Production config enforces `ALLOW_TEST_LOOPBACK=false` (`render.yaml:18`). |
| **Decompression / RAM Exhaustion** | **Gap (`P1-08`)** | Sharp limits pixels (`40MP`) and dimensions (`10k`), **but** [`imageOptimizer.server.ts:178-189`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts#L178-L189) downloads full `response.arrayBuffer()` *before* checking 50 MB limit. |
| **Security Headers / CSP** | **Gap (`P1-04`)** | [`securityHeaders.server.ts`](file:///d:/project/image-optimazer/app/utils/securityHeaders.server.ts) is dead code (`0` callers). JSON APIs lack `X-Content-Type-Options: nosniff`; HTML relies solely on `addDocumentResponseHeaders` (`entry.server.tsx`). |
| **Open Redirect (`returnUrl`)** | **Gap (`P1-04`)** | [`api.billing.ts:107`](file:///d:/project/image-optimazer/app/routes/api.billing.ts#L107) + [`billing.server.ts:224-235`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L224-L235) accept arbitrary client `returnUrl` in `appSubscriptionCreate`. |
| **Error Redaction & Auth Codes** | **Partial (`P1-04`)** | `sanitizeErrorMessage` applied in most routes, **except** [`api.optimize-image.ts:34-43`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts#L34-L43) returns raw `authErr.message`; [`api.optimize-image.ts:9-19`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts#L9-L19) has unauthenticated GET; [`api.permissions.ts:52-66`](file:///d:/project/image-optimazer/app/routes/api.permissions.ts#L52-L66) masks exceptions as HTTP `200`. |
| **Rate Limiting** | **Partial (`P1-04`)** | `rateLimiter.server.ts` covers main `/api/*` routes, **but** uses in-memory `Map` (non-persistent, single-instance only). |

---

## 12. Shopify Integration Findings

- **API Version Alignment:** Unified across `.graphqlrc.ts`, `shopify.app.toml`, `shopify.app.staging.toml`, `shopify.server.ts`, and `queue.server.ts:214` at `2026-07` (`ApiVersion.July26`).
- **Scopes (`read_products,write_products,read_files,write_files`):** Properly configured in TOMLs, `render.yaml`, and `shopify.server.ts`. Live re-auth scope check banner & endpoint (`/api/permissions`) exist cleanly.
- **Template Pollution (`P0-05`, `P1-05`):** Both `shopify.app.toml` and `shopify.app.staging.toml` retain template `[product.metafields.app.demo_info]` and `[metaobjects.app.example]`; `shopify.app.toml` uses `https://example.com` and empty `redirect_urls = []`; `shopify.app.staging.toml` retains `<YOUR_STAGING_*>` placeholders.
- **Missing Throttling & Timeout Resilience (`P1-03`):** Zero `429` / GraphQL `THROTTLED` cost retry/backoff across GraphQL operations; raw fallback `fetch` in [`queue.server.ts:214`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L214) has no timeout and bypasses SDK token refresh for expiring offline tokens (`expiringOfflineAccessTokens: true`).
- **GraphQL Truncation & Missing Field (`P1-06`, `P2-02`):** [`app._index.tsx:388,396`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L388-L396) caps dashboard products at `first: 50`; [`fetchAllShopifyFiles`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L255-L372) omits `filename` from selection set; `productWebhook.server.ts` also caps `images(first: 50)` / `media(first: 50)`.

---

## 13. Image Engine Findings

- **Sharp Processing & Quality (`scripts/test-optimizer.ts`: `43/43 PASSED`):** WebP (`effort: 4`), AVIF (`effort: 4, chromaSubsampling: "4:2:0"`), JPEG (`mozjpeg: true, progressive: true`), and PNG (`compressionLevel: 9, palette: true`) compression work reliably with safe larger-than-original guard (`optimizedSize >= originalSize`).
- **Functional & Settings Disconnects (`P1-01`, `P1-02`):** Single-file replace modal hardcodes `webp/80`; `"original"` format silently converts to `webp` across `/api/optimize-file`, `/api/optimization/bulk`, and `queue.server.ts`; `preserveDimensions` (`enableResize`) toggle is non-functional.
- **Safety, Fidelity & Edge Cases (`P0-04`, `P1-08`):** No backup/restore of original assets (`fileUpdate` replaces asset in-place); full response buffer allocated in RAM before 50 MB size check; missing `.rotate()` before EXIF strip can rotate portrait photos; SVG not blocked early via MIME check; animated WebP/PNG (`pages > 1`) not detected/skipped; per-plan `maxFileSize`/`maxDimensions` defined in `PLAN_CONFIGS` are never checked.

---

## 14. Bulk Processing Findings

- **Good Foundations:** Deduplication against active `PENDING`/`PROCESSING` jobs, per-shop `Shop` isolation validation, `MAX_BULK_IMAGE_COUNT = 250` batch cap, retry count limit (`retryCount < 3`), and job cancel/retry endpoints exist in [`api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts) & [`queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts).
- **Critical Defects (`P0-02`, `P1-06`, `P1-07`):**
  - Ephemeral in-memory `activeWorkers`/`activeJobIds` queue inside Render web process cannot survive crashes/deploys/scaling and allows concurrent duplicate loops after 3 minutes (`queue.server.ts:55`).
  - `POST /api/optimization/bulk` (`lines 289-467`) executes up to 250 sequential DB lookups + Shopify `GetSingleShopifyFile` GraphQL round-trips inside a single HTTP POST request instead of batching (`nodes(ids: [...])` / batch DB queries).
  - Cancellation (`cancelPendingJobs`) cancels `PENDING` / optionally `PROCESSING` DB statuses, while active in-memory Sharp/upload work finishes anyway and checks `status: { not: "CANCELLED" }` only at final DB write (`queue.server.ts:412`).
  - `ImageOptimization` upsert key inconsistency splits records between `ProductImage/` and `MediaImage/`.

---

## 15. Auto-Optimization Findings

- **Webhook Pipeline:** `webhooks.products.{create,update}.tsx` -> `handleProductWebhook` validates payload, extracts images + resolves `MediaImage` GIDs via Admin GraphQL, checks `ShopSettings.autoOptimize`, `canUseAutomaticOptimization`, and `getMonthlyUsage` (`productWebhook.server.ts:411-430`).
- **Critical Loop & Overwrite Defect (`P0-04`):** Because `queue.server.ts` executes `fileUpdate` on Shopify's `MediaImage`, Shopify emits `products/update` with an updated CDN URL; [`productWebhook.server.ts:472,524-536`](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts#L472-L536) treats any URL change (`existingImage.originalUrl !== imageUrl`) as a brand-new unoptimized image, overwrites `originalUrl`, resets `status: "PENDING"` & `optimizedUrl: null`, and creates another `OptimizationJob`!
- **SSR & Sync Auto-Queue Bypasses (`P0-03`):** Both `app._index.tsx` SSR `loader` (when `autoOptimize` is on) and `POST /api/sync-products` (`forceQueue = true` default) bypass webhook plan/quota checks and enqueue unlimited jobs directly.
- **Image Ingestion Limits:** `productWebhook.server.ts` caps `images(first: 50)` / `media(first: 50)` and skips newly attached `MediaImage` nodes whose `image.url` is still processing cleanly (`line 238`), without scheduling a delayed retry once Shopify finishes media ingestion.

---

## 16. Database Findings

- **Schema Health (`npx prisma validate` PASSED offline):** 10 application models + `Session`, relational cascading on `Shop`, indexed timestamps and compound shop keys (`@@unique([shopId, shopifyImageId])`, `@@unique([shop, fileId])`).
- **Migration Gap (`P0-01` — Verified by Static SQL Audit & Part 33/34 Baseline Inspection):**
  - Migration history in `prisma/migrations/` is missing **4 tables** (`ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`), **3 enums**, **1 foreign key** (`Subscription_shopId_fkey`), and **25 PK/unique/index entries**.
  - Baseline `neondb` (`ep-super-term-axa4tszu`) had runtime tables pushed previously outside migrations, leaving **`OptimizationJob_shopId_imageId_idx` missing even from baseline DB**, while staging `ep-shy-leaf-axbe5lhf` remains **unverified / blocked (`PART_36`)**.
- **Dead / Misused Schema Elements (`P1-07`, `P2-03`):**
  - `OptimizationSettings` model is dead (all runtime settings live in `ShopSettings`).
  - `ImageAltTextHistory` is write-only (`api.alt-text.ts`) with no UI reader.
  - `OptimizationRecordStatus.RESTORED` is misused to store skipped larger-than-original optimizations (`queue.server.ts:322`), while `SKIPPED` exists in the enum (`schema.prisma:230`) but isn't written cleanly.
- **Pooling Readiness:** Dual-URL (`DATABASE_URL` pooled + `DIRECT_URL` direct) is configured in `schema.prisma`, `.env.example`, and `render.yaml`, pending live staging verification (`P0-05`).

---

## 17. Billing Findings

- **Implemented Foundations:** Three tiers (`FREE` $0 / 100 imgs, `PRO` $9.99 / 1,000 imgs, `GROWTH` $29.99 / 5,000 imgs) defined in [`app/types/billing.ts`](file:///d:/project/image-optimazer/app/types/billing.ts); GraphQL `appSubscriptionCreate`, `appSubscriptionCancel`, and `activeSubscriptions` sync in [`billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts); `SHOPIFY_BILLING_TEST !== "false"` safely forces `test: true` unless explicitly `"false"` in production.
- **Critical Billing Flaws (`P0-03`, `P1-04`, `P1-08`):**
  1. **Total Quota Bypass on `/api/sync-products`, `/app` SSR loader, and Queue Worker (`P0-03`).**
  2. **Downgrade/Uninstall Fails to Disable Paid Features (`P0-03`):** `cancelShopifySubscription` leaves `ShopSettings.autoOptimize` & `enableAvif` active; `app/uninstalled` marks `Subscription` `CANCELLED` without reverting `plan` to `FREE` (`webhooks.app.uninstalled.tsx:22-28`).
  3. **Non-Atomic Usage Check & Credit Reuse (`P0-03`):** Concurrent uploads pass `canOptimizeImage` simultaneously before commits; upserting `(shop, fileId)` lets users re-optimize already counted images repeatedly at zero extra quota cost.
  4. **Ignored Cancellation Errors (`P1-04`):** `cancelShopifySubscription` ignores GraphQL `userErrors` / catches Shopify exceptions and resets local DB to `FREE` anyway (`billing.server.ts:368-411`).
  5. **Open-Redirect `returnUrl` (`P1-04`):** Accepts client `returnUrl` in `api.billing.ts:107`.
  6. **Unenforced `PlanConfig.maxFileSize` & `maxDimensions` (`P1-08`).**
  7. **No `APP_SUBSCRIPTIONS_UPDATE` Webhook Handler:** Merchants cancelling/modifying billing directly in Shopify Admin Billing are only synced lazily when reloading `/app?billing=confirmed` or clicking Re-sync (`BillingCard`).
  8. **Live Verification:** Real Shopify Partner dev-store billing approval/decline/charge behavior is **BLOCKED / NOT VERIFIED**.

---

## 18. UI/UX Findings

- **What Works Well:** Responsive fixed/drawer sidebar (`Sidebar.tsx`), KPI cards (`MetricCard`), date-filtered custom SVG charts (`AnalyticsDashboard`), accessible `EditAltTextModal` character indicator (25–125 target, 512 limit), informative `ImageSeoDetailsModal`, clean empty/loading states on charts & history table, and paginated `OptimizationHistoryTable` (`ITEMS_PER_PAGE = 10`).
- **Prioritized UI/UX Improvement Plan:**
  1. **Remove Template & Non-Functional Chrome (`P1-05`, `P2-01`):** Remove `/` template (`[your app]`), `/app/additional`, fake Notifications bell dot, and inert Store selector dropdown (`Header.tsx`).
  2. **Fix Settings -> Optimization Fidelity (`P1-01`, `P1-02`):** Forward `format`/`quality` into `OptimizationPreviewModal`; gate AVIF & `autoOptimize` visibly in `OptimizationSettingsCard` with Upgrade CTA badges for Free plans; resolve `"original"` & `"preserveDimensions"` behavior.
  3. **Scale & Native Modal Compliance (`P1-06`, `P2-01`):** Replace `window.confirm()` in `BulkOptimizationModal.tsx:383`; add pagination/virtualization to `ShopifyFilesGrid.tsx`; window numbered pagination buttons in `OptimizationHistoryTable.tsx`; sync `BillingCard` `usage` state with `initialUsage` prop; fix History "Retry" action (`app._index.tsx:890`).
  4. **Accessibility & Polaris Alignment (`P2-01`):** Replace clickable `<div role="button">` cards with native `<button>` elements, add modal focus-trap & Escape handling uniformly across custom modals, and evaluate Polaris Web Components (`<s-page>`, etc.) / `@shopify/polaris` for native Shopify Admin consistency.

---

## 19. Performance Findings

- **SSR `/app` Load Latency (`P1-06`):** Single loader call sequentially queries 50 products + paginates all Shopify Files, loads all `ImageOptimization` rows into client JSON, fires unbounded parallel `fetch(HEAD)` requests (`Promise.allSettled`), runs DB writes & job creation on `autoOptimize`, queries analytics & billing, risking >10s timeouts and Shopify Admin frame stalls on realistic catalogs.
- **Peak Memory Exhaustion (`P0-02`, `P1-08`):** Node server + Sharp (`libvips`) runs inside Render `starter` (512 MB RAM). `downloadImage` allocates full response arrays before checking the 50 MB cap; bulk concurrency or concurrent HTTP requests (`api.optimize-image`, `api.optimize-file`, background queue) can easily spike memory >512 MB and crash the process.
- **N+1 Synchronous Loops (`P1-06`):** Both `POST /api/sync-products` and `POST /api/optimization/bulk` perform per-image sequential DB queries + individual `GetSingleShopifyFile` GraphQL calls inside web requests.
- **Unthrottled Admin API Calls (`P1-03`):** Concurrent `HEAD` / GraphQL calls risk HTTP `429` errors with zero retry backoff.

---

## 20. Deployment Findings

- **Dockerfile (`Verified Static`):** Clean 2-stage `node:22-bookworm-slim` build installing `openssl` + `ca-certificates`, running `npm ci`, `prisma generate`, `ensure-prisma-commonjs.cjs`, `npm run build`, pruning `devDependencies`, and starting via `npm run docker-start` (`npm run setup && npm run start`).
- **Render Blueprint (`render.yaml`):** Configures single `starter` web service (`plan: starter`, `region: ohio`, `branch: develop`, `healthCheckPath: /health`, `NODE_ENV=production`, `SHOPIFY_BILLING_TEST=true`, `ALLOW_TEST_LOOPBACK=false`).
- **Critical Deployment Blockers:**
  1. Running `prisma migrate deploy` on boot (`setup`) cannot build the full schema due to [`P0-01`](file:///d:/project/image-optimazer/prisma/migrations).
  2. Single web service runs an ephemeral in-memory queue (`P0-02`), making deploys and Starter restarts lose active worker context.
  3. Staging Render service, Neon `staging` DB verification (`PART_36`), `SHOPIFY_APP_URL`, `SHOPIFY_API_KEY`/`SECRET` (`P0-05`), and legal contact env vars `APP_LEGAL_ENTITY`/`APP_SUPPORT_EMAIL`/`APP_BUSINESS_ADDRESS`/`APP_GOVERNING_LAW` (`P1-05`) are all unprovisioned/unset.
  4. `npm run build` was not executed in this audit (only `typecheck`, `lint`, `prisma validate`, and `test-optimizer.ts` were verified; production container build/boot on Render remains `NOT VERIFIED`).

---

## 21. Testing Status

| Test / Verification Asset | Category | Safe Without DB Write? | Status in Part 37 | Verified Result / Classification |
| :--- | :--- | :---: | :---: | :--- |
| `npm run typecheck` | Static TypeScript + Route Types | **YES** | **EXECUTED** | **PASS** (`exit 0`) |
| `npm run lint` | ESLint Static Analysis | **YES** | **EXECUTED** | **PASS** (`exit 0`) |
| `npx prisma validate` | Offline Prisma Schema Syntax | **YES** | **EXECUTED** | **PASS** (`exit 0`) |
| [`scripts/test-optimizer.ts`](file:///d:/project/image-optimazer/scripts/test-optimizer.ts) | Optimizer Unit + Local HTTP Mock Tests | **YES** (`ALLOW_TEST_LOOPBACK=true`, zero Prisma) | **EXECUTED** | **PASS (`43 / 43`, `exit 0`)** |
| [`scripts/test-part9-auto-optimization.ts`](file:///d:/project/image-optimazer/scripts/test-part9-auto-optimization.ts) | Auto-Opt Webhook + DB Integration | NO (writes/deletes Prisma `Shop`/`Job`) | **NOT RUN** (Safety rule) | Mutates configured `.env` DB |
| [`scripts/test-part10-bulk-optimization.ts`](file:///d:/project/image-optimazer/scripts/test-part10-bulk-optimization.ts) | Bulk Queue + DB Integration | NO (writes Prisma `Product`/`Image`/`Job`) | **NOT RUN** (Safety rule) | Mutates configured `.env` DB |
| [`scripts/test-part14-security-hardening.ts`](file:///d:/project/image-optimazer/scripts/test-part14-security-hardening.ts) | Tenant Isolation / Billing / SSRF DB Script | NO (creates/queries Prisma shops/jobs) | **NOT RUN** (Safety rule) | Mutates configured `.env` DB |
| [`scripts/test-privacy-webhooks.ts`](file:///d:/project/image-optimazer/scripts/test-privacy-webhooks.ts) | GDPR Deletion Logic Script | NO (creates/purges all Prisma models) | **NOT RUN** (Safety rule) | Mutates configured `.env` DB |
| [`test_billing.ts`](file:///d:/project/image-optimazer/test_billing.ts) | Billing Config & DB Quota Script | NO (creates/modifies Prisma subscriptions) | **NOT RUN** (Safety rule) | Mutates configured `.env` DB |
| [`test_analytics.ts`](file:///d:/project/image-optimazer/test_analytics.ts) | Analytics Aggregation DB Script | NO (creates/deletes `ImageOptimization`) | **NOT RUN** (Safety rule) | Mutates configured `.env` DB |
| [`scripts/check-session.ts`](file:///d:/project/image-optimazer/scripts/check-session.ts) | Session DB Diagnostic Query | NO (connects to baseline `.env` DB) | **NOT RUN** (Safety rule) | Queries `.env` DB |
| Live Staging & Shopify Dev Store E2E Tests | OAuth, App Bridge, Live Optimize, Billing, Webhooks | N/A | **BLOCKED** | Staging Render/Neon/Partner unprovisioned |
| Automated Restore / `429` Throttle / Browser / CI Tests | Missing Coverage | N/A | **MISSING** | No Playwright/Vitest/GitHub Actions CI |

> [!IMPORTANT]
> Earlier internal docs ([`PART_22_COMPLETION_REPORT.md`](file:///d:/project/image-optimazer/docs/app-store/PART_22_COMPLETION_REPORT.md)) reported 154/154 tests passing from an earlier snapshot, which missed the quota bypasses, auto-optimize echo loop, hardcoding in `OptimizationPreviewModal`, and migration drift discovered in Parts 33–37. Only `typecheck`, `lint`, `prisma validate`, and the 43/43 local optimizer unit tests are verified current without mutating any DB.

---

## 22. App Store Readiness

| Requirement Category | Owner | Status | Blocking Details |
| :--- | :---: | :---: | :--- |
| **Partner Production/Staging App URLs & Whitelist** | Manual (Partner Portal) + Code | `BLOCKED` | `shopify.app.toml` uses `https://example.com` + `redirect_urls = []`; `staging` uses placeholders. |
| **Template Scaffold Cleanup** | Code | `FAIL` | Remove `[product.metafields.app.demo_info]`, `[metaobjects.app.example]`, `/`, `/app/additional`. |
| **Mandatory Privacy / GDPR Webhooks** | Code + Live Verify | `Static PASS` / `Live BLOCKED` | Routes implemented cleanly; live Shopify Partner HMAC verification not run. |
| **OAuth Scopes Justification & Minimization** | Code | `PASS` | Limited strictly to `read_products`, `write_products`, `read_files`, `write_files`. |
| **Legal Pages & Real Business Contacts** | Owner + Config | `BLOCKED` | `/privacy`, `/terms`, `/support` live, but `APP_LEGAL_ENTITY`/`APP_SUPPORT_EMAIL`/address/law unset in deployment (`render.yaml`). |
| **Accurate Support & Listing Claims** | Code + Docs | `FAIL` | `support.tsx` & `PART_22` docs mention unbuilt interactive slider and unchanging CDN URLs; fix code/copy mismatch. |
| **App Icon (1200x1200 PNG) & Store Screenshots** | Owner Design + Live Store | `MISSING` | Zero App Store graphic assets exist locally; screenshots require live dev-store embed. |
| **Billing Review & Test Safeguards** | Code + Live Verify | `FAIL` | Fix `P0-03` quota bypasses, `returnUrl` validation, and cancel error handling; verify test charges on dev store cleanly before switching `SHOPIFY_BILLING_TEST=false`. |
| **Production Hosting, SSL & Monitoring** | Owner + Infra | `BLOCKED` | Render hosting, SSL domain, persistent worker, and error monitoring (Sentry/logs) unprovisioned. |

---

## 23. Production Readiness Score

**Strict Evidence-Based Total: `41 / 100` (`NOT PRODUCTION READY`)**

| Category | Weight | Score | Verification Basis | Summary Rationale |
| :--- | :---: | :---: | :--- | :--- |
| **Security** | 15 | **8.0** | `Verified by static inspection` (Live/DB blocked) | Good SSRF/HMAC/shop scoping; penalized for dead `securityHeaders`, open `returnUrl`, in-memory rate limit, un-clamped `/api/optimize-file`, and unverified live headers. |
| **Shopify integration** | 15 | **7.0** | `Verified by static inspection` (`Live BLOCKED`) | Modern App Bridge v4 + `2026-07` GraphQL + GDPR routes; penalized for missing `429`/throttle backoff, 50-product truncation, omitted `filename`, expiring offline token risk, template TOMLs, and 0 live checks. |
| **Image optimization** | 15 | **8.0** | `Automated tests passed (43/43)` + `Static inspection` | Sharp core passes 43/43 tests; penalized heavily for modal hardcoding `webp/80`, broken `"original"` format, dead `enableResize`, missing restore/backup, `.rotate()`, streaming cap, and live Shopify upload unverified. |
| **Bulk and auto-processing** | 15 | **5.0** | `Verified by static inspection` (`DB/Live NOT RUN`) | Job models & retry logic present; penalized for P0 ephemeral in-memory queue, P0 auto-optimize `fileUpdate` loop/overwrite, synchronous N+1 loops, and `ImageOptimization` key mismatch. |
| **Database** | 10 | **3.0** | `prisma validate PASS`; `Baseline audit`; `Staging BLOCKED` | Schema syntax valid with good multi-tenant cascade design; penalized severely for P0 incomplete migration SQL (6/10 models, missing indexes), dead tables, and blocked staging DB. |
| **Billing** | 10 | **4.0** | `Verified by static inspection` (`DB/Live BLOCKED`) | Plan configs & GraphQL charge flow present; penalized for P0 quota/format bypasses via `/api/sync-products`, `/app` SSR loader, queue worker, stale downgrade settings, ignored cancel errors, and 0 live tests. |
| **UI/UX** | 5 | **2.0** | `Verified by static inspection` (`Browser NOT VERIFIED`) | Responsive layout & analytics charts; penalized for template routes, unwired header controls, `window.confirm()`, missing Polaris, unpaginated files grid, stale BillingCard state, and 0 browser checks. |
| **Performance and reliability** | 5 | **1.5** | `Verified by static inspection` (`Load NOT VERIFIED`) | Health route works statically; penalized for SSR loader writes/HEAD storm, full-buffer RAM download, single-process queue/limiter on Render Starter, and no GraphQL throttling. |
| **Testing** | 5 | **1.5** | `1 unit suite PASS (43/43)`; `6 DB suites NOT RUN` | `typecheck`, `lint`, `prisma validate`, & `test-optimizer.ts` pass; zero isolated test runner (Vitest), zero Playwright/E2E, zero CI, and unverified DB/live suites. |
| **Deployment and App Store readiness** | 5 | **1.0** | `Static config audit` (`Infra/Review BLOCKED`) | Good multi-stage Dockerfile skeleton; blocked on incomplete migrations, unprovisioned Neon staging/Render/Partner apps, missing worker service, missing legal env vars, and zero visual assets. |
| **TOTAL** | **100** | **41.0** | **Conservative Audit** | **Blocked by 5 P0 and 8 P1 issues plus unverified live staging.** |

---

## 24. Recommended Implementation Sequence

1. **Step 1 — Database & Migration Reconciliation (`P0-01`, `P1-07`, `P2-03` schema cleanup):**
   - Inspect/reconcile Neon staging database (`ep-shy-leaf-axbe5lhf`), generate authoritative migration SQL covering all models, enums, FKs, and indexes (`OptimizationJob_shopId_imageId_idx`), normalize `ImageOptimization` key resolution (`MediaImage` ID) and separate `"SKIPPED"` from `"RESTORED"`, and remove dead `OptimizationSettings` model.
2. **Step 2 — Persistent Background Worker & Rate-Limit Resilience (`P0-02`, `P1-03`, `P1-06`):**
   - Decouple queue worker from request lifecycle into a dedicated worker entrypoint (Render Background Worker or Postgres lease-based worker with `SIGTERM` drain), wrap Admin GraphQL calls with `429`/`THROTTLED` exponential backoff + `AbortSignal.timeout` + SDK `unauthenticated.admin` token handling, move SSR loader DB mutations & `HEAD` requests out of `GET /app`, and batch bulk/sync DB + GraphQL operations.
3. **Step 3 — Billing Quota Integrity & Auto-Optimize Loop Fix (`P0-03`, `P0-04`, `P1-04`):**
   - Enforce server-side plan & atomic monthly usage checks in `/api/sync-products`, worker execution, webhooks, and `/api/optimization/bulk`; disable `autoOptimize` & `enableAvif` on downgrade/uninstall; preserve `Image.originalUrl` immutably and stop `products/update` webhook echo re-queuing; validate `returnUrl` and Shopify `appSubscriptionCancel` `userErrors`; wire `addSecurityHeaders`, clamp API inputs, fix `/api/permissions` & `/api/optimize-image` HTTP status/error handling.
4. **Step 4 — Image Engine Fidelity & Safety Hardening (`P1-01`, `P1-02`, `P1-08`):**
   - Forward `format`/`quality` cleanly into `OptimizationPreviewModal`; implement real `"original"` format optimization across all paths; enforce streaming byte limits before RAM allocation, `.rotate()` orientation preservation, animated WebP/PNG skip, SVG MIME block, and per-plan `maxFileSize`/`maxDimensions` enforcement; clearly decide/implement original backup + Restore vs honest non-reversible confirmation UX.
5. **Step 5 — UI/UX Polish, Template Cleanup & Legal Metadata (`P1-05`, `P2-01`, `P2-02`):**
   - Replace template `/` (`[your app]`) and remove `/app/additional`; configure `APP_LEGAL_ENTITY`/`APP_SUPPORT_EMAIL`/address/law; align `support.tsx` copy; fix `Header.tsx` unwired bell/dropdown, `window.confirm()`, `BillingCard` sync, `ShopifyFilesGrid` pagination, `History` retry action, `files` GraphQL filename extraction, and interactive `<button>`/focus-trap accessibility.
6. **Step 6 — Staging Provisioning, Automated Testing & Live E2E QA (`P0-05`, `P2-04`, `P2-05`):**
   - Clean `shopify.app.toml` / `shopify.app.staging.toml` (remove demo metafields/metaobjects); add Vitest + isolated test DB setup + GitHub Actions CI; provision Neon staging, Render web + worker services, and Partner staging app; execute full live dev-store E2E QA checklist; generate 1200x1200 App Store icon and real embedded screenshots before Partner App Store submission.

---

## 25. Next OpenCode Prompt Recommendation

Recommended **Part 38** prompt (strictly incremental, safe, preserving architecture):

> **Part 38 — Fix Prisma Migration Drift, Billing Quota Bypasses, Auto-Optimize Loop & Image Settings Bugs**
>
> **Objective:** Resolve critical backend/data blockers identified in `docs/production/PART_37_PRODUCTION_READINESS_AUDIT.md` (`P0-01`, `P0-03`, `P0-04`, `P1-01`, `P1-02`, `P1-04` security/billing guards, `P1-07`, `P1-08`) without breaking existing app architecture.
>
> **Scope:**
> 1. Reconcile `prisma/migrations/` against `prisma/schema.prisma` (forward migration covering all missing tables, enums, FKs, and indexes including `OptimizationJob_shopId_imageId_idx`), normalize `ImageOptimization` keying (`MediaImage` ID vs `ProductImage`) & `"SKIPPED"` status usage, and verify against staging/test PostgreSQL without touching `ep-super-term-axa4tszu` baseline data.
> 2. Eliminate all quota & feature-gating bypasses: add atomic monthly quota & format/autoOptimize enforcement across `api.sync-products.ts`, `queue.server.ts` worker execution, remove SSR `GET /app` auto-queue DB writes, reset `ShopSettings.autoOptimize` & `enableAvif` on downgrade/uninstall, validate `returnUrl`, and check `userErrors` in `cancelShopifySubscription`.
> 3. Fix auto-optimization `fileUpdate` re-queue loop in `productWebhook.server.ts` & `api.sync-products.ts` so `Image.originalUrl` is preserved immutably and already-optimized CDN updates are not re-queued infinitely.
> 4. Fix `OptimizationPreviewModal.tsx` hardcoded `webp/80`, fix `"original"` format routing across `/api/optimize-file`, `/api/optimization/bulk`, and `queue.server.ts`, clamp `/api/optimize-file` inputs, wire `securityHeaders.server.ts`, and harden `imageOptimizer.server.ts` streaming byte limit, `.rotate()`, animated WebP/PNG guard, SVG rejection, and tier size/dimension checks.
> 5. Verify with `npm run typecheck`, `npm run lint`, `npx prisma validate`, and expanded non-destructive Vitest / `test-optimizer.ts` unit & mocked route tests. Produce `docs/production/PART_38_BACKEND_REMEDIATION_REPORT.md`.
