# Part 38 — Backend Blockers & Data Integrity Remediation Report

**Date:** November 28, 2026  
**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop`  
**Reference Audit:** [`PART_37_PRODUCTION_READINESS_AUDIT.md`](file:///d:/project/image-optimazer/docs/production/PART_37_PRODUCTION_READINESS_AUDIT.md)

---

## 1. Executive Summary

Part 38 resolved code-level critical blockers and data-integrity defects identified in Part 37 (`P0-01` reconciliation draft preparation, `P0-03`, `P0-04`, `P1-01`, `P1-02`, `P1-04`, `P1-07`, `P1-08`) without rebuilding the application, altering `.env`, running Prisma migrations, touching the baseline database (`ep-super-term-axa4tszu`), or deploying to Render.

| Metric / Gate | Status | Evidence |
| :--- | :--- | :--- |
| **TypeScript (`npm run typecheck`)** | `PASS — AUTOMATED ONLY` | Exited `0` after final edit (`react-router typegen && tsc --noEmit`) |
| **ESLint (`npm run lint`)** | `PASS — AUTOMATED ONLY` | Exited `0` (0 errors, 0 warnings) |
| **Prisma Schema (`npx prisma validate`)** | `PASS — AUTOMATED ONLY` | Exited `0` (`prisma/schema.prisma` valid) |
| **Optimizer Suite (`scripts/test-optimizer.ts`)** | `PASS — AUTOMATED ONLY` | `43 PASSED, 0 FAILED` (with `ALLOW_TEST_LOOPBACK=true`) |
| **Part 38 Remediation Suite (`scripts/test-part38-backend-remediation.ts`)** | `PASS — AUTOMATED ONLY` | `44 PASSED, 0 FAILED` (mocked DB / pure validation / local loopback HTTP) |
| **Live Staging DB Schema Inspection & Migration Application (`P0-01`)** | `BLOCKED — OWNER ACTION REQUIRED` | Live staging DB (`ep-shy-leaf-axbe5lhf`) inspection not yet completed; reconciliation SQL staged in review artifact only |
| **DB-Writing Integration Scripts (`test_billing.ts`, `test_analytics.ts`, `test-part9*`, `test-part10*`, `test-part14*`, `test-privacy-webhooks.ts`)** | `NOT RUN` | Intentionally skipped per Part 38 safety rules (`.env` points to baseline endpoint; no isolated `TEST_DATABASE_URL`) |

---

## 2. Remediations Implemented by Finding

### `P0-01` — Prisma Migration Reconciliation Draft (Prepared for Review Only)
- Inspected [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma), [`prisma/migrations/20260811154931_init/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql), [`20260814162455_add_shopify_session_user_id/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql), and [`PART_33_MIGRATION_GAP_AUDIT_REPORT.md`](file:///d:/project/image-optimazer/docs/deployment/PART_33_MIGRATION_GAP_AUDIT_REPORT.md).
- Created review-only idempotent draft SQL at [`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql) containing:
  - Missing enums (`OptimizationRecordStatus` including `'SKIPPED'`, `PlanTier`, `SubscriptionStatus`)
  - Missing tables (`ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`)
  - Missing `Subscription_shopId_fkey` foreign key
  - All 21 missing unique and composite indexes (`Image_shopId_status_idx`, `Image_shopId_createdAt_idx`, `OptimizationJob_shopId_imageId_idx`, etc.)
- **Safety compliance:** Not placed into `prisma/migrations/` and not executed against any database (`BLOCKED — OWNER ACTION REQUIRED` pending staging branch inspection).

### `P0-03` — Billing Quota, Re-Optimization Accounting & Feature Gating
- **`app/services/billing.server.ts`:**
  - Updated `getMonthlyUsage()` to count active `PENDING` / `PROCESSING` jobs, charged `COMPLETED` `OptimizationJob` rows (excluding zero-savings skipped jobs where `savedBytes <= 0` and `errorMessage` includes `"skipped"`), and legacy `ImageOptimization` `COMPLETED` rows not already backed by a covered `OptimizationJob` `fileId` — closing the unlimited free re-optimization loop without modifying the database schema.
  - Added `withShopQuotaLock()` wrapping `prisma.$transaction` + PostgreSQL `pg_advisory_xact_lock(hashtext(shopDomain))` to serialize concurrent quota checks and job reservations per shop.
  - Added `disablePaidPlanSettings()` (disables `autoOptimize` and `enableAvif`, restores `enableWebP` if unset), `getActivePlanConfig()`, and `revalidateWorkerJobPermissions()`.
  - Invoked `disablePaidPlanSettings()` inside `cancelShopifySubscription()` transactions and `syncSubscription()` downgrades/no-active-subscription paths.
- **`app/routes/webhooks.app.uninstalled.tsx`:**
  - Updated app uninstall handling to reset `Subscription` to `plan: "FREE"`, `status: "CANCELLED"`, `price: 0.0`, `shopifySubscriptionId: null`, call `disablePaidPlanSettings()`, cancel `PENDING`/`PROCESSING` jobs, and return HTTP `401` on invalid webhook HMAC.
- **`app/routes/app._index.tsx`:**
  - Removed the GET `/app` SSR loader auto-queueing DB mutation block and unused `triggerOptimizationQueue` import so SSR page loads remain read-only.
- **`app/routes/api.sync-products.ts`, `api.optimization.bulk.ts`, `api.optimize-file.ts`:**
  - `POST /api/sync-products` now defaults `forceQueue` to `false`, validates `canUseAutomaticOptimization()` + `canUseFormat("avif")`, respects `getMonthlyUsage()` inside `withShopQuotaLock`, and checks Shopify GraphQL `response.ok` and `errors`.
  - `POST /api/optimization/bulk` validates `canUseFormat("avif")`, reserves jobs atomically under `withShopQuotaLock` capped to `usage.remaining`, checks GraphQL errors, and returns HTTP `403` when missing `write_files`.
  - `POST /api/optimize-file` atomically reserves a `PROCESSING` `OptimizationJob` under `withShopQuotaLock` (enforcing quota and preventing duplicate parallel runs on the same file) and finalizes `OptimizationJob` + `Image` records to `COMPLETED` / skipped / `FAILED`.
- **`app/services/queue.server.ts`:**
  - Worker calls `revalidateWorkerJobPermissions(shopDomain, targetFormat)` before downloading or processing any job so plan downgrades or quota overruns abort queued AVIF/over-limit jobs even after enqueue.

### `P0-04` — Auto-Optimize Webhook Echo Prevention & Original URL Preservation
- **`app/utils/webhookEcho.server.ts` & `app/services/productWebhook.server.ts`:**
  - Added `normalizeCdnUrlBase()` and `shouldSkipWebhookImageUpdate()` checking incoming webhook/sync URLs against normalized `optimizedUrl`, `optimizedFileName` on already-`OPTIMIZED` records, and matching `shopifyMediaId` on completed records (ignoring Shopify `?v=` cache-busters).
  - Enforced `canUseAutomaticOptimization()`, `canUseFormat("avif")`, and `withShopQuotaLock()` in `handleProductWebhook()`.
  - Updated both `productWebhook.server.ts` and `api.sync-products.ts` so established `Image.originalUrl` values are never overwritten by optimized CDN URLs on subsequent webhook/sync updates.
- **Skip Status Honesty & UI Separation:**
  - Updated [`shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts) and [`queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts) to record `"SKIPPED"` instead of `"RESTORED"` in `ImageOptimization.status` when output is larger than original or animated multi-frame.
  - Updated [`StatusBadge.tsx`](file:///d:/project/image-optimazer/app/components/ui/StatusBadge.tsx), [`Badge.tsx`](file:///d:/project/image-optimazer/app/components/ui/Badge.tsx), [`OptimizationDetailsModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationDetailsModal.tsx), [`OptimizationHistoryTable.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationHistoryTable.tsx), and [`ShopifyFilesGrid.tsx`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx) so `"SKIPPED"` renders `"Skipped"` and legacy `"RESTORED"` rows label honestly (`"Skipped (Original Kept)"`).
  - **Architectural disclosure:** Shopify `fileUpdate` still updates assets in-place on Shopify CDN; separate cloud object backup/restore storage (S3/R2) was not added in Part 38.

### `P1-01` & `P1-02` — Settings, Preview Modal, Native `"original"` Format & Resize Wiring
- **`app/components/OptimizationPreviewModal.tsx` & `ShopifyFilesGrid.tsx`:**
  - `OptimizationPreviewModal` now accepts `format`, `quality`, and `width` props instead of hardcoding `format: "webp", quality: 80` in `POST /api/optimize-file` and displays dynamic format/quality preview loading copy.
  - `ShopifyFilesGrid` forwards `format`, `quality`, `preserveDimensions`, and `maxWidth` to both preview (`/api/optimize-image`), `<OptimizationPreviewModal>`, and `<BulkOptimizationModal>`.
- **Native `"original"` format & resize support:**
  - Removed forced `rawFormat === "original" ? "webp"` overrides across [`api.optimize-file.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts), [`api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts), [`api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts), and [`queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts).
  - Updated [`settings.server.ts`](file:///d:/project/image-optimazer/app/services/settings.server.ts) and [`OptimizationSettingsCard.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx) to persist and edit `maxWidth` (`100–10000 px`, capped by active plan `maxDimensions`, default `2048 px` when blank and resizing is enabled) and aligned `"original"` copy accurately.

### `P1-04` — API Security, Billing Mutation Integrity & Headers
- **`app/utils/validation.server.ts`:** Centralized `parseAndValidateOptimizationParams()` across `/api/optimize-image`, `/api/optimize-file`, and `/api/optimization/bulk` to reject invalid formats, non-finite `quality`, and `<= 0` or non-finite `width`, clamping valid values to `1..100` quality and `1..planConfig.maxDimensions` width.
- **`app/services/billing.server.ts`:** Added `resolveSafeBillingReturnUrl()` (strict HTTPS + allowed `SHOPIFY_APP_URL` / `shopDomain` / `admin.shopify.com` host check), enforced HTTP `response.ok` and GraphQL `errors`/`userErrors` checks in `createShopifySubscription()`, `cancelShopifySubscription()` (no false local `FREE` reset when Shopify cancel fails), and `syncSubscription()`.
- **`app/utils/securityHeaders.server.ts`, `app/entry.server.tsx`, `app/services/rateLimiter.server.ts`, and `/api/*` routes:**
  - Validated `shopDomain` against `VALID_SHOP_DOMAIN_RE`, removed `'unsafe-eval'`, split strict API CSP (`default-src 'none'; frame-ancestors 'none';`) with `nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `no-store`.
  - Applied headers via `applySecurityHeadersToHeaders()` in `app/entry.server.tsx`, `addSecurityHeaders()` on `429` responses in `rateLimiter.server.ts` (also capping `MAX_STORE_KEYS = 10000` with eviction and documenting process-local memory bounds), and `secureJsonResponse()` across all API routes (`api.optimize-image.ts`, `api.optimize-file.ts`, `api.optimization.bulk.ts`, `api.sync-products.ts`, `api.billing.ts`, `api.settings.ts`, `api.analytics.ts`, `api.alt-text.ts`, `api.update-alt-text.ts`, `api.permissions.ts`, `api.diagnostics.ts`).
  - Added Shopify auth (`authenticate.admin`) to `GET /api/optimize-image`, removed raw `authErr.message` exposure on `401`, and returned HTTP `401`/`403`/`500` accurately in `api.permissions.ts`, `api.diagnostics.ts`, `webhooks.app.uninstalled.tsx`, and `webhooks.app.scopes_update.tsx`.

### `P1-07` — Canonical `ImageOptimization.fileId` Consolidation
- Extracted `resolveCanonicalImageOptimizationFileId()` in [`app/utils/validation.server.ts`](file:///d:/project/image-optimazer/app/utils/validation.server.ts) (re-exported by [`queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts)).
- Queue skipped and failed outcomes now use the same resolved canonical `MediaImage` GID identifier as completed records, and on completion when `targetFileId !== image.shopifyImageId`, stale duplicate `ImageOptimization` rows keyed by `image.shopifyImageId` are cleaned up inside the completion `$transaction`.

### `P1-08` — Image Downloader & Sharp Safety Hardening
- **`app/services/imageOptimizer.server.ts`:**
  - Enforced plan-aware `maxFileSizeBytes` and `maxDimensions` (`PLAN_CONFIGS` limits `15/30/50 MB` and `2048/4096/8192 px`) from `queue.server.ts`, `shopifyFileOptimizer.server.ts`, and `api.optimize-image.ts`.
  - Added upfront `Content-Length` rejection plus streaming `response.body.getReader()` byte counter aborting oversized responses before buffering the full payload into RAM (blocking `image/svg+xml`, `text/xml`, `application/xml`, `text/plain`, `audio/`, and `<svg` payloads).
  - Added EXIF orientation-aware width/height swap calculation (`orientations 5–8`) + `.rotate()` prior to resize/encode, animated multi-frame rejection (`(metadata.pages ?? 1) > 1`), and finite/positive validation inside `optimizeBuffer()`.
  - Added `AbortSignal.timeout(25000)` on fallback Admin GraphQL `fetch` in `queue.server.ts` and `response.ok` / GraphQL `errors` guards in `shopifyFileOptimizer.server.ts` (`pollFileUntilReady`, `resolveShopifyMediaId`).

---

## 3. Verification & Test Evidence

### Executed Checks (Observed Live Results)

| Check / Command | Status | Result Details |
| :--- | :--- | :--- |
| `npm run typecheck` | `PASS — AUTOMATED ONLY` | Exited `0` after final code edit (`react-router typegen && tsc --noEmit`) |
| `npm run lint` | `PASS — AUTOMATED ONLY` | Exited `0` (`0` errors, `0` warnings across repository) |
| `npx --no-install prisma validate` | `PASS — AUTOMATED ONLY` | Exited `0` (`prisma/schema.prisma` valid) |
| `npx --no-install tsx scripts/test-optimizer.ts` | `PASS — AUTOMATED ONLY` | Exited `0`; `43 PASSED, 0 FAILED` (loopback HTTP mock server enabled via script) |
| `npx --no-install tsx scripts/test-part38-backend-remediation.ts` | `PASS — AUTOMATED ONLY` | Exited `0`; `44 PASSED, 0 FAILED` (mocked `PrismaBillingClient`, pure webhook echo / validation / header checks, EXIF/SVG/animated WebP/streaming chunked byte-bound local HTTP tests) |

### Checks Intentionally Not Run or Blocked

| Check / Scope | Status | Reason |
| :--- | :--- | :--- |
| `test_billing.ts`, `test_analytics.ts`, `scripts/test-part9-auto-optimization.ts`, `scripts/test-part10-bulk-optimization.ts`, `scripts/test-part14-security-hardening.ts`, `scripts/test-privacy-webhooks.ts`, `scripts/check-session.ts` | `NOT RUN` | All execute live Prisma writes/queries against `process.env.DATABASE_URL`; no isolated `TEST_DATABASE_URL` is configured and `.env` points to baseline DB |
| Live Staging DB Inspection & Reconciliation Migration (`P0-01`) | `BLOCKED — OWNER ACTION REQUIRED` | Awaiting staging DB (`ep-shy-leaf-axbe5lhf`) inspection & migration approval |
| Live Shopify Dev Store E2E (OAuth, `stagedUploadsCreate`, `fileUpdate`, Billing Approve/Cancel, Real Webhooks) | `NOT RUN` | Staging deployment and Shopify Partner callbacks remain unprovisioned (scheduled after Part 39/40 staging readiness) |

---

## 4. Modified & New Files Inventory

- **Created:**
  - [`docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql)
  - [`docs/production/PART_38_BACKEND_REMEDIATION_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_38_BACKEND_REMEDIATION_REPORT.md)
  - [`app/utils/validation.server.ts`](file:///d:/project/image-optimazer/app/utils/validation.server.ts)
  - [`app/utils/webhookEcho.server.ts`](file:///d:/project/image-optimazer/app/utils/webhookEcho.server.ts)
  - [`scripts/test-part38-backend-remediation.ts`](file:///d:/project/image-optimazer/scripts/test-part38-backend-remediation.ts)
- **Modified Backend Services & Utils:**
  - [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts)
  - [`app/services/imageOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts)
  - [`app/services/productWebhook.server.ts`](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts)
  - [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts)
  - [`app/services/rateLimiter.server.ts`](file:///d:/project/image-optimazer/app/services/rateLimiter.server.ts)
  - [`app/services/settings.server.ts`](file:///d:/project/image-optimazer/app/services/settings.server.ts)
  - [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts)
  - [`app/utils/securityHeaders.server.ts`](file:///d:/project/image-optimazer/app/utils/securityHeaders.server.ts)
  - [`app/entry.server.tsx`](file:///d:/project/image-optimazer/app/entry.server.tsx)
- **Modified API & Webhook Routes:**
  - [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx)
  - [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts)
  - [`app/routes/api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts)
  - [`app/routes/api.optimize-file.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts)
  - [`app/routes/api.optimize-image.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts)
  - [`app/routes/api.billing.ts`](file:///d:/project/image-optimazer/app/routes/api.billing.ts)
  - [`app/routes/api.settings.ts`](file:///d:/project/image-optimazer/app/routes/api.settings.ts)
  - [`app/routes/api.analytics.ts`](file:///d:/project/image-optimazer/app/routes/api.analytics.ts)
  - [`app/routes/api.alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.alt-text.ts)
  - [`app/routes/api.update-alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.update-alt-text.ts)
  - [`app/routes/api.permissions.ts`](file:///d:/project/image-optimazer/app/routes/api.permissions.ts)
  - [`app/routes/api.diagnostics.ts`](file:///d:/project/image-optimazer/app/routes/api.diagnostics.ts)
  - [`app/routes/webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx)
  - [`app/routes/webhooks.app.scopes_update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx)
- **Modified Frontend Components:**
  - [`app/components/OptimizationPreviewModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx)
  - [`app/components/ShopifyFilesGrid.tsx`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx)
  - [`app/components/BulkOptimizationModal.tsx`](file:///d:/project/image-optimazer/app/components/BulkOptimizationModal.tsx)
  - [`app/components/OptimizationSettingsCard.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx)
  - [`app/components/OptimizationHistoryTable.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationHistoryTable.tsx)
  - [`app/components/OptimizationDetailsModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationDetailsModal.tsx)
  - [`app/components/ui/Badge.tsx`](file:///d:/project/image-optimazer/app/components/ui/Badge.tsx)
  - [`app/components/ui/StatusBadge.tsx`](file:///d:/project/image-optimazer/app/components/ui/StatusBadge.tsx)

---

## 5. Remaining Out-of-Scope & Follow-Up Work (Part 39+)

1. **`P0-01` Execution:** Complete live read-only inspection of Neon staging (`ep-shy-leaf-axbe5lhf`), validate [`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql) against live state, and apply official Prisma migration on staging before Render boot.
2. **`P0-02` Architecture:** Replace process-local `queue.server.ts` background execution (`activeJobIds` / `activeWorkers`) with a dedicated persistent worker process using PostgreSQL lease/heartbeat claims or Redis/BullMQ.
3. **`P0-05` & `P1-05` Deployment / App Store Compliance:** Provision Render + Shopify Partner staging configuration, strip template boilerplate routes (`/` and `/app/additional`), populate legal/support environment variables, and generate App Store visual assets.
4. **`P1-03` & `P1-06` Scale & Resilience:** Add Shopify GraphQL `429` / `THROTTLED` backoff across Admin API calls and paginate `/app` loader, Shopify Files grid, and bulk/sync batch queries.
5. **Distributed Rate Limiter (`rateLimiter.server.ts`) & Optional Cloud Backup:** Move rate limiting to Redis if multi-instance scaling is enabled, and add external object storage (S3/R2) if true merchant image restore is added in a future release.
