# Part 39 — Persistent Background Worker & Queue Reliability Report

**Date:** December 1, 2026  
**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop`  
**Prior References:** [`PART_37_PRODUCTION_READINESS_AUDIT.md`](file:///d:/project/image-optimazer/docs/production/PART_37_PRODUCTION_READINESS_AUDIT.md) (`P0-02`), [`PART_38_BACKEND_REMEDIATION_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_38_BACKEND_REMEDIATION_REPORT.md)

---

## 1. Executive Summary

Part 39 eliminated process-local background queue execution inside the React Router web process and replaced it with a standalone, lease-based PostgreSQL background worker architecture (`app/workers/optimization.worker.ts`), structured throttling/retry handling (`429` + GraphQL `THROTTLED` + exponential backoff), graceful `SIGTERM`/`SIGINT` draining, isolated verification (`37/37` Part 39 tests passing), a forward-only worker migration draft (`PART_39_WORKER_MIGRATION_DRAFT.sql`), and a Render Blueprint worker definition (`render.yaml`).

| Gate / Deliverable | Status | Observed Evidence |
| :--- | :--- | :--- |
| **TypeScript (`npm run typecheck`)** | `PASS — AUTOMATED ONLY` | Exited `0` after final edit |
| **ESLint (`npm run lint`)** | `PASS — AUTOMATED ONLY` | Exited `0` (`0` errors, `0` warnings) |
| **Prisma Schema (`npx --no-install prisma validate`)** | `PASS — AUTOMATED ONLY` | Exited `0` (`prisma/schema.prisma` valid) |
| **Worker Bundle Build (`npm run build:worker`)** | `PASS — AUTOMATED ONLY` | Exited `0`; emitted `build/worker/optimization.worker.mjs` (`107.5kb`) |
| **Optimizer Suite (`scripts/test-optimizer.ts`)** | `PASS — AUTOMATED ONLY` | Exited `0`; `43 PASSED, 0 FAILED` |
| **Part 38 Suite (`scripts/test-part38-backend-remediation.ts`)** | `PASS — AUTOMATED ONLY` | Exited `0`; `44 PASSED, 0 FAILED` |
| **Part 39 Worker Suite (`scripts/test-part39-worker.ts`)** | `PASS — AUTOMATED ONLY` | Exited `0`; `37 PASSED, 0 FAILED` (mocked/in-memory lease repo simulating races, lease expiration, backoff & shutdown) |
| **Live PostgreSQL Lease Migration & `FOR UPDATE SKIP LOCKED` Execution** | `BLOCKED — OWNER ACTION REQUIRED` | Migration drafts (`PART_38` + `PART_39`) not applied to live staging/baseline DB per safety rules |
| **DB-Writing Legacy Test Scripts & Live Render Worker Provisioning** | `NOT RUN` | Protected baseline isolation; zero Render services provisioned or deployed |

---

## 2. Previous Queue Architecture

Inspection prior to Part 39 confirmed:
- `app/services/bulkQueue.server.ts` **does not exist** in the repository; bulk job queuing lives in [`api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts) delegating to [`queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts).
- **How jobs were created:** `POST /api/optimization/bulk`, `POST /api/sync-products`, and `handleProductWebhook()` created `OptimizationJob` rows (`status: "PENDING"`) inside `withShopQuotaLock`, while `POST /api/optimize-file` created a synchronous `PROCESSING` `OptimizationJob` row during interactive single-file replacement.
- **How jobs were claimed and processed:** Web handlers (`api.optimization.bulk.ts`, `GET` + `POST` `api.sync-products.ts`, `productWebhook.server.ts`, `retryOptimizationJob`, and `retryFailedJobs`) called unawaited `triggerOptimizationQueue()` -> `processOptimizationQueue()` inside the web HTTP Node.js process. Workers tracked state in process-local memory (`activeWorkers` `Map` + `activeJobIds` `Set`), fetched `take: 5` jobs, and flipped `PENDING` -> `PROCESSING` without worker IDs, lease tokens, or heartbeats. `processNextOptimizationJob` did not even claim atomically before executing.
- **Status changes & retries:** `PROCESSING` rows older than `180s` (`startedAt < now - 3m`) were reset unconditionally to `PENDING` (`retryCount + 1` up to `3`) or `FAILED` regardless of whether another healthy process was still uploading a slow image. Failed execution had no automatic retry scheduling (`nextRunAt`) or `429`/`THROTTLED` backoff.
- **Duplicate risk:** After `180s`, `activeWorkers` allowed a second concurrent loop in the same web process; across multiple web instances or restarts, identical `PENDING`/`PROCESSING` work raced without fencing tokens; `retryFailedJobs` bypassed backoff controls and re-entered web memory loops.
- **Existing schema capability:** [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma#L117-L147) lacked `workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, and `lastErrorAt` columns needed for crash-safe distributed leasing and delayed backoff.

---

## 3. New Worker Architecture

Part 39 separates web request handling from asynchronous image processing without introducing Redis or BullMQ dependencies:
1. **Pure Retry & Classification Layer ([`workerRetry.server.ts`](file:///d:/project/image-optimazer/app/utils/workerRetry.server.ts)):**Typed errors (`ShopifyThrottledError`, `TransientJobError`, `PermanentJobError`, `LeaseLostError`, `JobCancelledError`), `parseRetryAfterHeader()`, `calculateRetryBackoffMs()`, `classifyWorkerError()`, and `isDatabaseConnectionError()`.
2. **Shopify Throttling Wrapper ([`shopifyRetry.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyRetry.server.ts)):** `executeShopifyGraphQLWithRetry()` and `fetchWithThrottling()` handle HTTP `429` (`Retry-After`), GraphQL `THROTTLED` (`extensions.cost.throttleStatus`), and transient `5xx`/network errors with `AbortSignal` support.
3. **PostgreSQL Lease Repository ([`workerQueue.server.ts`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts)):** `PostgresWorkerQueueRepository` implements atomic CTE `FOR UPDATE SKIP LOCKED` job claims, `leaseToken` CAS fencing across heartbeats/completion/skip/retry/failure/shutdown release, expired lease recovery, crash-duplicate checks, and startup `verifyLeaseSchema()` preflight.
4. **Worker Lifecycle Runner ([`workerRunner.server.ts`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts)):** `OptimizationWorkerRunner` manages configurable concurrency slots (`WORKER_CONCURRENCY`), periodic heartbeats, expired-lease sweeps, DB failure resilience with exponential poll backoff, structured JSON logging, optional HTTP `/healthz` + `/readyz` server (`WORKER_HEALTH_PORT`), and graceful `SIGTERM`/`SIGINT` draining.
5. **Standalone Entry Point ([`optimization.worker.ts`](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts)):** CLI binary built to `build/worker/optimization.worker.mjs` (`npm run build:worker`), running independently from `react-router-serve`.
6. **Web Isolation ([`queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts) & API/webhook callers):** Removed `activeJobIds`, `activeWorkers`, `triggerOptimizationQueue`, `processOptimizationQueue`, and `processNextOptimizationJob`. API routes and webhooks persist durable PostgreSQL `PENDING` jobs only and never spawn in-process worker loops. Interactive modal endpoint [`api.optimize-file.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts) preserves synchronous HTTP preview/replace behavior for the UI while tracking quota atomically via `OptimizationJob`.

---

## 4. Job Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: "Bulk / Sync / Webhook enqueues (withShopQuotaLock)"
    PENDING --> PROCESSING: "Worker claimNextJob (FOR UPDATE SKIP LOCKED + leaseToken)"
    PROCESSING --> PROCESSING: "Heartbeat renewLease extends leaseExpiresAt"
    PROCESSING --> COMPLETED: "completeJob / skipJob (CAS checks workerId + leaseToken)"
    PROCESSING --> PENDING: "scheduleRetry (throttled/transient, retryCount < maxRetries, nextRunAt)"
    PROCESSING --> PENDING: "recoverExpiredLeases (leaseExpiresAt <= now) or releaseLeaseOnShutdown"
    PROCESSING --> FAILED: "failJob (permanent error or retryCount >= maxRetries)"
    PROCESSING --> CANCELLED: "Merchant cancels job (worker CAS notices leaseLost)"
    PENDING --> CANCELLED: "Merchant cancels pending job"
```

- Every API/webhook status reader (`getQueueStats`, `getJobsStatus`, `AnalyticsDashboard`, `BulkOptimizationModal`) continues reading `JobStatus` (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED`) unchanged.

---

## 5. Lease and Recovery Design

1. **Startup Schema Preflight:** Before polling, `verifyLeaseSchema()` queries `information_schema.columns` on `"OptimizationJob"`. If any of `workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt` is absent, startup fails with `SCHEMA_MIGRATION_REQUIRED` rather than reverting to unsafe in-memory tracking.
2. **Atomic Claim (`FOR UPDATE SKIP LOCKED`):** `claimNextJob()` runs inside `prisma.$transaction`, selects 1 `PENDING` job where `Shop.installed = true`, `(nextRunAt IS NULL OR nextRunAt <= now)`, `leaseToken IS NULL`, and `NOT EXISTS` another active `PROCESSING` job sharing the same `imageId`. `FOR UPDATE OF j SKIP LOCKED` ensures competing worker processes/slots claim distinct jobs without lock contention.
3. **Unique Ownership Token & Heartbeat:** Each claim assigns `workerId` + fresh UUID `leaseToken` and `leaseExpiresAt = now + WORKER_LEASE_DURATION_MS`. Every `WORKER_HEARTBEAT_INTERVAL_MS` (clamped <= `1/3` of lease duration), `renewLease()` verifies `WHERE id = ... AND workerId = ... AND leaseToken = ... AND status = 'PROCESSING'`. Loss of ownership fires `LeaseLostError` via `AbortController`. Also `executeClaimedOptimizationJob()` calls `ensureLease()` right before touching Shopify Admin API and right before executing destructive `fileUpdate`.
4. **Crashed-Worker Lease Recovery:** `recoverExpiredLeases()` sweeps `PROCESSING` rows with `leaseExpiresAt <= now` (plus unleased orphaned `PROCESSING` rows older than `WORKER_ORPHAN_TIMEOUT_MS`) under `FOR UPDATE OF j SKIP LOCKED`, resetting jobs with `retryCount < maxRetries` to `PENDING` (`retryCount + 1`, backed-off `nextRunAt`) or permanently marking `FAILED` once `retryCount >= maxRetries`.
5. **Duplicate Execution Protection:** Concurrent same-`imageId` claims are blocked at claim SQL level, and prior to execution `hasRecentCompletedDuplicate()` checks if another job for `imageId` completed with savings after `job.createdAt`, skipping cleanly without repeating `fileUpdate`.

---

## 6. Retry and Throttling Behavior

- **`executeShopifyGraphQLWithRetry()` & `fetchWithThrottling()`:** Intercept HTTP `429` (`Retry-After` integer seconds or HTTP date) and GraphQL `THROTTLED` responses (including `extensions.cost.throttleStatus` deficit calculation) across `stagedUploadsCreate`, binary upload POST, `fileUpdate`, `getShopifyFileStatus`, and `getProductMediaForResolution`. Short waits (`<= 5s`, max 2 inline attempts) retry inline respecting `AbortSignal`; longer delays throw `ShopifyThrottledError` with `retryAfterMs`.
- **`downloadImage()` / `optimizeImage()`:** Propagates HTTP `429` (`ShopifyThrottledError`), HTTP `5xx` / timeout / network errors (`TransientJobError`), preserving `retryable`, `retryAfterMs`, and `statusCode`.
- **Job-Level Scheduling (`scheduleRetry` vs `failJob`):**
  - `throttled` and `transient` errors compute `delay = min(maxDelayMs, max(baseDelay * 2^attempt + jitter, retryAfterMs))`, transition the job back to `PENDING` with future `nextRunAt`, increment `retryCount`, and clear lease ownership.
  - Once `retryCount >= maxRetries` (default `3`, configurable via `WORKER_MAX_RETRIES`), jobs transition permanently to `FAILED`.
  - `permanent` errors (`MISSING_WRITE_FILES_SCOPE`, offline token unavailable, billing quota/feature restrictions, SSRF rejections, SVG/corrupted image, missing Shopify media entity) transition immediately to `FAILED` on attempt `0` (`retryCount` stays `0`) with credential-sanitized messages (`sanitizeErrorMessage()`).

---

## 7. Graceful Shutdown Behavior

Upon `SIGTERM` or `SIGINT`:
1. Stops recovery sweeps and sets `shuttingDown = true`, immediately stopping new `claimNextJob()` polls and returning HTTP `503` on `/readyz`.
2. Waits up to `WORKER_SHUTDOWN_GRACE_MS` (default `25000ms` — within Render's shutdown window) for active slots to complete naturally (`COMPLETED` / `FAILED` persisted normally if finished before deadline).
3. Aborts remaining in-flight tasks via `AbortController` and calls `releaseLeaseOnShutdown()`, atomically releasing owned jobs back to `PENDING` (`nextRunAt = now`, clearing `workerId`/`leaseToken`/`leaseExpiresAt`) — never marking unfinished jobs `COMPLETED` and never charging a failure retry.
4. Closes `/healthz` HTTP connections (`closeIdleConnections` / `closeAllConnections`) and runs `await prisma.$disconnect()`.

---

## 8. Files Created and Modified

- **Created:**
  - [`app/workers/optimization.worker.ts`](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts)
  - [`app/services/workerQueue.server.ts`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts)
  - [`app/services/workerRunner.server.ts`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts)
  - [`app/services/shopifyRetry.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyRetry.server.ts)
  - [`app/utils/workerRetry.server.ts`](file:///d:/project/image-optimazer/app/utils/workerRetry.server.ts)
  - [`docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql)
  - [`scripts/test-part39-worker.ts`](file:///d:/project/image-optimazer/scripts/test-part39-worker.ts)
  - [`docs/production/PART_39_PERSISTENT_WORKER_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_39_PERSISTENT_WORKER_REPORT.md)
- **Modified:**
  - [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts)
  - [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts)
  - [`app/services/imageOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts)
  - [`app/services/productWebhook.server.ts`](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts)
  - [`app/routes/api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts)
  - [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts)
  - [`app/db.server.ts`](file:///d:/project/image-optimazer/app/db.server.ts) (CWD fallback for `app/generated/prisma/index.js` so bundled `build/worker/optimization.worker.mjs` resolves Prisma CommonJS cleanly)
  - [`app/utils/security.server.ts`](file:///d:/project/image-optimazer/app/utils/security.server.ts) (hardened `sanitizeErrorMessage()` to redact `postgresql://` / `redis://` URIs, credentialed URLs, `shpat_`/`shpss_`/`npg_` tokens)
  - [`package.json`](file:///d:/project/image-optimazer/package.json)
  - [`render.yaml`](file:///d:/project/image-optimazer/render.yaml)

---

## 9. Database Schema Changes Required

To preserve compatibility with unmigrated staging/baseline databases prior to migration sign-off, [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma) was left unchanged. Once [`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql) and [`PART_39_WORKER_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql) are applied, update `model OptimizationJob` in `prisma/schema.prisma` to add:

```prisma
  workerId           String?
  leaseToken         String?
  leaseExpiresAt     DateTime?
  heartbeatAt        DateTime?
  nextRunAt          DateTime?
  maxRetries         Int       @default(3)
  lastErrorAt        DateTime?

  @@index([status, nextRunAt, createdAt])
  @@index([status, leaseExpiresAt])
  @@index([workerId, status])
```

And regenerate Prisma Client (`npx prisma generate`).

---

## 10. Migration Draft Status

- **Draft File:** [`PART_39_WORKER_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql)
- **Status:** `BLOCKED — OWNER ACTION REQUIRED` (**NOT APPLIED** to any database and **NOT** placed into `prisma/migrations/`).
- **Dependency:** Must apply after [`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql) reconciles missing baseline tables/enums/indexes on staging (`ep-shy-leaf-axbe5lhf`).

---

## 11. Tests Executed and Actual Results

All safe automated checks passed after the final edit (`exit code 0`):

| Command | Status | Exit Code | Scope & Actual Count |
| :--- | :--- | :--- | :--- |
| `npm run typecheck` | `PASS — AUTOMATED ONLY` | `0` | `react-router typegen && tsc --noEmit` |
| `npm run lint` | `PASS — AUTOMATED ONLY` | `0` | `0` errors, `0` warnings across workspace |
| `npx --no-install prisma validate` | `PASS — AUTOMATED ONLY` | `0` | Validated `prisma/schema.prisma` |
| `npm run build:worker` | `PASS — AUTOMATED ONLY` | `0` | Bundled `build/worker/optimization.worker.mjs` (`107.5kb`, `22ms`) |
| `npx --no-install tsx scripts/test-optimizer.ts` | `PASS — AUTOMATED ONLY` | `0` | `43 PASSED, 0 FAILED` (Sharp + local HTTP mock) |
| `npx --no-install tsx scripts/test-part38-backend-remediation.ts` | `PASS — AUTOMATED ONLY` | `0` | `44 PASSED, 0 FAILED` (mocked DB + unit/HTTP checks) |
| `npx --no-install tsx scripts/test-part39-worker.ts` | `PASS — AUTOMATED ONLY` | `0` | `37 PASSED, 0 FAILED` — covers retry/429/THROTTLED/backoff classification, inline GraphQL retry, 2-worker concurrent claims (zero duplicates), `nextRunAt` & uninstalled-shop exclusion, lease expiration recovery, `leaseToken` CAS fencing, `maxRetries` cutoff, permanent error fast-fail, `SIGTERM` graceful lease release & `/healthz`/`/readyz`, DB error resilience, permission revalidation mock, web route isolation, and credential sanitization via `InMemoryWorkerQueueRepository` |
| `test_billing.ts`, `test_analytics.ts`, `scripts/test-part9*`, `scripts/test-part10*`, `scripts/test-part14*`, `scripts/test-privacy-webhooks.ts`, `scripts/check-session.ts` | `NOT RUN` | — | Mutate live DB (`process.env.DATABASE_URL` points to protected baseline DB) |
| Live PostgreSQL `PostgresWorkerQueueRepository` (`FOR UPDATE SKIP LOCKED`) & `node ./build/worker/optimization.worker.mjs` boot | `BLOCKED — OWNER ACTION REQUIRED` / `NOT RUN` | — | Requires migrated staging PostgreSQL instance (`ep-shy-leaf-axbe5lhf`) |

---

## 12. Render Configuration Preparation

Updated [`render.yaml`](file:///d:/project/image-optimazer/render.yaml) (without provisioning or deploying) and [`package.json`](file:///d:/project/image-optimazer/package.json) with a multi-service topology:
- **Web service (`shopify-image-optimizer-staging`):**
  - `buildCommand`: `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build` (`npm run build` compiles React Router + `optimization.worker.mjs`)
  - `startCommand`: `npm run setup && npm run start` (runs `prisma migrate deploy` once on web startup before serving traffic on `PORT=3000`; `/health` checks DB read connectivity)
- **Background Worker service (`shopify-image-optimizer-worker-staging`, `type: worker`):**
  - `buildCommand`: `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build`
  - `startCommand`: `npm run worker:start` (`node ./build/worker/optimization.worker.mjs`) — deliberately does NOT execute `prisma migrate deploy` so web and worker cannot race migrations.
  - **Shared secret env vars (`sync: false`, placeholders only):** `DATABASE_URL`, `DIRECT_URL`, `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`.
  - **Worker runtime env defaults:** `WORKER_CONCURRENCY=2`, `WORKER_POLL_INTERVAL_MS=2000`, `WORKER_LEASE_DURATION_MS=60000`, `WORKER_HEARTBEAT_INTERVAL_MS=15000`, `WORKER_RECOVERY_INTERVAL_MS=15000`, `WORKER_MAX_RETRIES=3`, `WORKER_RETRY_BASE_DELAY_MS=5000`, `WORKER_RETRY_MAX_DELAY_MS=300000`, `WORKER_SHUTDOWN_GRACE_MS=25000`.
  - **Health / Readiness:** Render `type: worker` services monitor process liveness rather than HTTP ports (`WORKER_HEALTH_PORT=0` by default). For HTTP orchestrators or Docker health checks, setting `WORKER_HEALTH_PORT=3001` exposes `/healthz` (`200`) and `/readyz` (`200` when schema/DB ready, `503` on DB loss or shutdown drain) cleanly separate from web `/health`.
  - **Resource sizing:** Starter (`512MB` RAM) with `WORKER_CONCURRENCY=2` keeps two concurrent libvips/Sharp buffers well below memory limits (`15/30/50 MB` tier caps enforced).
  - **Migration dependency:** Worker refuses to enter poll loops until Part 38 + Part 39 SQL migrations have added the lease columns.

---

## 13. Remaining Risks

1. **Unverified Live PostgreSQL Query Execution (`BLOCKED`):** `PostgresWorkerQueueRepository` raw SQL CTE queries (`FOR UPDATE SKIP LOCKED`, `::"JobStatus"` casts) are validated by TypeScript types and code inspection only until tested against a live PostgreSQL database with `PART_39_WORKER_MIGRATION_DRAFT.sql` applied.
2. **Synchronous Single-File Interactive Request (`api.optimize-file.ts`):** Interactive single-image preview replacement remains synchronous during the HTTP request so `OptimizationPreviewModal` receives immediate `ReplaceSuccessData`; if the web dyno restarts mid-upload, the orphan recovery timeout (`WORKER_ORPHAN_TIMEOUT_MS=180000`) eventually recovers stalled unleased rows as retry/failed.
3. **Unprovisioned Staging & Remaining Part 37 Items:** Staging DB/Render/Partner provisioning (`P0-05`), storefront template/legal asset cleanup (`P1-05`), and SSR/Grid pagination (`P1-06`) remain for later parts.

---

## 14. Owner Actions Required Before Staging

1. Inspect live Neon staging database (`ep-shy-leaf-axbe5lhf`) cleanly in read-only mode.
2. Review and approve [`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql) and [`PART_39_WORKER_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql), promote them into `prisma/migrations/` for staging, sync `prisma/schema.prisma`, and regenerate Prisma Client (`npx prisma generate`).
3. Provision both the web and background worker Render staging services with matching secret env vars (`DATABASE_URL`, `DIRECT_URL`, `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`).
4. Run live integration tests (`worker:dev` + two concurrent workers + forced kill + Shopify `429` + end-to-end bulk & auto-optimize webhook flow) against the dedicated staging environment before Partner submission.
