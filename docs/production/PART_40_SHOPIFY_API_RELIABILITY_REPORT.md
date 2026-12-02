# Part 40 — Shopify API Reliability, Pagination & Auto-Optimization Integrity Report

**Project:** Shopify Image Optimizer  
**Workspace:** `D:\project\image-optimazer`  
**Branch:** `develop`  
**Scope:** Shopify Admin API retry/throttling coordination, bounded cursor pagination, N+1 elimination, webhook delivery idempotency & uninstalled-shop safety, merchant rate-limit/partial-sync UX, and isolated reliability verification.

---

## 1. Executive Summary & Overall Status

Part 40 inspected the Part 39 Shopify retry/worker implementation and resolved remaining API reliability, cursor pagination, webhook idempotency, performance, and merchant reporting gaps without altering `.env`, modifying protected baseline or staging databases, applying unverified migrations, deploying to Render, or activating production billing.

| Area | Verification Status | Evidence Summary |
| --- | --- | --- |
| Cross-request Shopify API retry, timeout & per-shop cooldown | **PASS — AUTOMATED ONLY** | Mocked 429/`Retry-After`, GraphQL `THROTTLED`, proactive cost reserve pacing, timeout fallback, and multi-shop worker exclusion verified (`9/9` suites in `scripts/test-part40-shopify-reliability.ts`) |
| Bounded cursor pagination & nested >50 media continuation | **PASS — AUTOMATED ONLY** | Multi-page traversal, duplicate/missing cursor loop guards, `maxPages`/`maxItems`, `AbortSignal`, partial-page preservation, and nested >50 continuation verified via mocks |
| N+1 DB & GraphQL elimination (`sync-products`, `bulk`, webhooks, SSR) | **PASS — AUTOMATED ONLY** | Batched `prisma.*.findMany` lookups, chunked `nodes(ids: ...)` (`50/call`) in bulk API, bounded SSR aggregate + capped `HEAD` pool (`25` max, `5` concurrent) |
| Webhook delivery dedup, echo loop & uninstalled-shop safety | **PASS — AUTOMATED ONLY** | `X-Shopify-Webhook-Id` TTL/in-flight cache, `SKIPPED`/echo asset filtering, and removal of `installed: true` resurrection bug verified statically and dynamically |
| Raw `admin.graphql()` coverage regression check | **PASS — AUTOMATED ONLY** | Automated AST/text scan across `app/` verified zero raw unretried `await admin.graphql(` calls |
| TypeScript, ESLint, Prisma schema, Web & Worker production builds | **PASS — AUTOMATED ONLY** | `typecheck`, `lint` (`0` errors/warnings), `prisma validate`, `npm run build`, and `npm run build:worker` exited `0` |
| Live Shopify Admin API, Neon staging migrations & Render deploy | **BLOCKED — OWNER ACTION REQUIRED** | Deferred per Part 40 safety constraints and pending staging database reconciliation |

---

## 2. Pre-Implementation Audit Findings & Part 39 Gaps Closed

Static inspection of the codebase after Part 39 identified the following remaining production risks fixed in Part 40:

1. **Missing cross-request per-shop throttle coordination & attempt timeout (`shopifyRetry.server.ts`, `workerRunner.server.ts`, `workerQueue.server.ts`, `queue.server.ts`)**:
   - Concurrent web requests or multi-slot background workers for the same store had no shared per-shop cooldown memory, allowing parallel requests to hit an already-exhausted Shopify API bucket.
   - `OptimizationWorkerRunner` could repeatedly claim other `PENDING` jobs for a throttled shop instead of deferring that shop while letting other shops proceed.
   - `queue.server.ts:getQueueAdmin` offline DB fallback `fetch` did not compose the worker's `AbortSignal` (`context.signal`), preventing immediate cancellation on lease loss or graceful shutdown.
   - `shopifyRetry.server.ts` did not compose per-attempt timeouts for arbitrary `admin.graphql` wrappers or proactively pace when `throttleStatus.currentlyAvailable` dropped critically low.
2. **Remaining raw unretried `admin.graphql()` calls**:
   - `getGrantedShopifyScopes` (`shopifyFileOptimizer.server.ts`)
   - `productWebhook.server.ts` (`fetchProductMediaFromAdmin`)
   - `api.sync-products.ts` (`getStoreProductsWithMedia`, `getStoreFilesForSync`)
   - `api.optimization.bulk.ts` (per-item N+1 `GetSingleShopifyFile` loop up to 250 calls)
   - `app/routes/app._index.tsx` (`GetShopifyFiles` and `products(first: 50)`)
   - `billing.server.ts` (`createShopifySubscription`, `cancelShopifySubscription`, `syncSubscription`)
   - `api.alt-text.ts` & `api.update-alt-text.ts` (duplicated raw `fileUpdate` mutations returning 400/500 on 429)
3. **False permanent failure on throttled `resolveShopifyMediaId`**:
   - Catching all errors and returning `null` converted transient HTTP `429`/`THROTTLED` failures during `MediaImage` lookup inside workers into `PermanentJobError("MISSING_MEDIA_IMAGE_ID")`.
4. **Pagination truncation & unbounded loop risks**:
   - `app._index.tsx` truncated stores at 50 products without cursor pagination, while `fetchAllShopifyFiles` used an unbounded `while (hasNextPage)` loop with no page/item limits, no duplicate-cursor cycle guard, no `AbortSignal`, and discarded fetched pages if a later page failed.
   - `app._index.tsx` ran unbounded `prisma.imageOptimization.findMany` and unbounded parallel `HEAD` requests across all files without size metadata.
   - `api.sync-products.ts`, `fetchProductMediaFromAdmin`, and `resolveShopifyMediaId` silently truncated products with `>50` images or `>50` media nodes; `api.sync-products.ts` also swallowed `Content > Files` scan errors silently without partial-failure status or resume cursors.
5. **Webhook delivery duplicates & uninstalled-shop resurrection bug**:
   - `webhooks.products.create.tsx` and `webhooks.products.update.tsx` did not capture/deduplicate `X-Shopify-Webhook-Id` delivery headers.
   - `productWebhook.server.ts` executed `prisma.shop.upsert({ ..., update: { installed: true } })`, which would silently flip an uninstalled store (`installed: false`) back to `installed: true` on delayed webhook delivery.

---

## 3. Shopify API Retry & Throttling Architecture

### 3.1 Shared Retry & Per-Shop Cooldown (`app/services/shopifyRetry.server.ts`)
- Added bounded per-shop cooldown registry (`MAX_SHOP_COOLDOWN_ENTRIES = 2000`, `MAX_SHOP_COOLDOWN_MS = 180_000`) with `recordShopThrottleCooldown`, `getShopThrottleRemainingMs`, `clearShopThrottleCooldown`, and `resetAllShopThrottleCooldowns`.
- Updated `executeShopifyGraphQLWithRetry` and `fetchWithThrottling`:
  - Checks active shop cooldown once on entry (`attempt === 0`), sleeping inline if within `inlineWaitCapMs` or fast-failing immediately with `ShopifyThrottledError` (`code: "SHOP_COOLDOWN"`) without issuing doomed requests to Shopify.
  - Records shop cooldowns on HTTP `429` (`Retry-After` floor respected), GraphQL `THROTTLED` (`estimateGraphQLThrottleWaitMs`), and critically low leaky-bucket reserve (`estimateProactiveThrottleDelayMs` when `currentlyAvailable < min(100, max(15, requestedQueryCost))`).
  - Wraps attempts with `runAttemptWithTimeout` (`default 25_000ms` for GraphQL, `30_000ms` for staged uploads) and `composeAbortSignal` so hung calls abort cleanly without timer leaks.
  - Propagates `ShopifyThrottledError` and `TransientJobError` accurately to callers.

### 3.2 Worker Shop-Cooldown Isolation (`app/services/workerRunner.server.ts`, `app/services/workerQueue.server.ts`, `app/services/queue.server.ts`)
- `OptimizationWorkerRunner` tracks active per-shop throttle expirations in `throttledShopUntil`, calls `recordShopThrottleCooldown` when a job fails with `classified.category === "throttled"`, and passes `excludedShopDomains` into `repo.claimNextJob(...)`.
- `PostgresWorkerQueueRepository.claimNextJob` excludes shops currently in active worker cooldown (`NOT (s."shopifyDomain" = ANY(${excludedShopDomains}::text[]))`) so unrelated stores continue processing uninterrupted.
- `queue.server.ts:getQueueAdmin` composes `context.signal` with `AbortSignal.timeout(25000)` in the offline DB token HTTP fallback and forwards `shop.shopifyDomain` into `resolveShopifyMediaId`, `performShopifyStagedUpload`, `updateShopifyFile`, and `pollFileUntilReady`.

### 3.3 Unified Coverage of Remaining GraphQL Callers
- **File Optimizer (`app/services/shopifyFileOptimizer.server.ts`)**: Routed `getGrantedShopifyScopes` through `executeShopifyGraphQLWithRetry`; updated `resolveShopifyMediaId` to paginate `media(first: 50, after: $after)` up to 10 pages (`500` nodes) and rethrow `ShopifyThrottledError`; added shared `updateShopifyFileAltText` helper.
- **Alt-Text Routes (`app/routes/api.alt-text.ts`, `app/routes/api.update-alt-text.ts`)**: Consolidated duplicate mutations onto `updateShopifyFileAltText` and return HTTP `429` with `Retry-After` when Shopify throttles.
- **Billing Service (`app/services/billing.server.ts`)**: Routed `createShopifySubscription`, `cancelShopifySubscription`, and `syncSubscription` through `executeShopifyGraphQLWithRetry`.

---

## 4. Cursor Pagination & Large-Store Scaling

### 4.1 Reusable Cursor Pagination Utility (`app/utils/shopifyPagination.server.ts`)
`paginateShopifyConnection<TItem>` provides centralized safeguards across dashboard SSR, product/file sync, webhook media enrichment, and `MediaImage` resolution:
- Explicit bounds: `maxPages` and `maxItems`.
- Loop protection: `seenCursors` Set halts duplicate/cyclic `endCursor` responses (`truncatedReason: "duplicate_cursor"`) and missing cursors (`truncatedReason: "missing_cursor"`).
- Cooperative cancellation: honors `AbortSignal` before every page fetch and during `interPageDelayMs` backoff.
- Early termination hook (`stopWhen`) for target lookup (`resolveShopifyMediaId`).
- Partial-page preservation: returns accumulated `items`, `partial: true`, failed `nextCursor`, `error`, `errorCode`, and `retryAfterMs` rather than discarding fetched pages on mid-pagination errors.

### 4.2 Shared Shopify Catalog Layer (`app/services/shopifyCatalog.server.ts`)
Eliminates duplicate GraphQL queries between `productWebhook.server.ts`, `api.sync-products.ts`, and SSR/sync workflows:
- `mergeProductImagesAndMedia`: deduplicates `MediaImage` and `ProductImage` records uniformly.
- `completeProductMediaPagination`: performs targeted follow-up pagination (`getAdditionalProductMedia` / `getAdditionalProductImages`, bounded to `maxPages: 10`) **only** when a product reports `hasNextPage === true` beyond the initial 50 nodes (zero extra calls on typical stores).
- `fetchProductMediaFromAdmin`: fetches product media/images with retry and `>50` pagination for webhooks.
- `fetchStoreProductsPaginated` & `fetchStoreFilesPaginated`: cursor-paginated wrappers with throttle delays and partial preservation.

### 4.3 Dashboard SSR Loader Hardening (`app/routes/app._index.tsx`)
- Paginates products (`MAX_SSR_PRODUCT_PAGES = 10`, `MAX_SSR_PRODUCTS = 500`) and files (`MAX_SSR_FILE_PAGES = 10`, `MAX_SSR_FILES = 1000`) through `paginateShopifyConnection` + `executeShopifyGraphQLWithRetry`.
- Uses `prisma.imageOptimization.aggregate` (`_count`, `_sum`) plus bounded `findMany({ take: 500 })` (slicing top `250` for SSR history).
- Replaces unbounded `Promise.allSettled(files.map(...HEAD))` with `populateMissingFileSizesBounded` capped at `MAX_SSR_HEAD_PROBES = 25` requests and `SSR_HEAD_CONCURRENCY = 5`.

### 4.4 Enterprise Scale Architectural Note (>5,000 Products/Images — Bulk Operations API)
The current interactive `/api/sync-products` endpoint intentionally processes bounded page batches (`maxProductPages <= 25`, `maxFilePages <= 20`, up to `500` items per HTTP request) and returns `resumeCursors` so interactive requests never exceed web request timeouts. For future enterprise tiers (`>5,000` SKUs/files in one unattended sweep), Shopify Admin **GraphQL Bulk Operations (`bulkOperationRunQuery`)** paired with the `bulk_operations/finish` webhook and line-delimited JSONL streaming ingestion into `Product`, `Image`, and `OptimizationJob` (handled asynchronously by the persistent worker) is the recommended extension path cleanly layered atop `shopifyCatalog.server.ts`.

---

## 5. Product Sync, Bulk Enqueue & Webhook Integrity

### 5.1 Resumable, Batched Product Sync (`app/routes/api.sync-products.ts`)
- Accepts optional `{ forceQueue, productCursor, filesCursor, maxProductPages, maxFilePages }`.
- Eliminates per-image N+1 `prisma.image.findUnique` / `prisma.imageOptimization.findUnique` loops by preloading records in 500-ID batches (`findMany` with `in`).
- Distinguishes HTTP `429` (`SHOPIFY_THROTTLED` + `Retry-After`) vs `502` (`SHOPIFY_SYNC_FAILED`) vs `200` with explicit `{ status: "completed" | "partial", partialFailure, truncated, resumeCursors, warnings, failedItems }`.
- Preserves existing non-empty `originalUrl` fields and respects echo-loop checks cleanly.

### 5.2 Batched Bulk Enqueue (`app/routes/api.optimization.bulk.ts`)
- Preloads existing shop `Image` records in a single `prisma.image.findMany` query.
- Replaces up to `250` sequential `GetSingleShopifyFile` GraphQL calls with chunked 50-ID `nodes(ids: $ids)` (`GetShopifyFilesBatch`) queries wrapped in `executeShopifyGraphQLWithRetry`, returning HTTP `429` + `Retry-After` if throttled before resolving items.

### 5.3 Webhook Idempotency & Uninstalled-Shop Fix (`app/utils/webhookIdempotency.server.ts`, `app/utils/webhookEcho.server.ts`, `app/routes/webhooks.products.{create,update}.tsx`, `app/services/productWebhook.server.ts`)
- Extracts `X-Shopify-Webhook-Id` header in both product webhook routes and passes `webhookId` to `handleProductWebhook`.
- `WebhookIdempotencyStore` (bounded `10,000` entries, `15m` TTL) suppresses concurrent in-flight duplicates (`duplicate_inflight`) and replays (`duplicate_completed`) on the same instance while releasing failed locks on unexpected errors; PostgreSQL `withShopQuotaLock`, `Product`, `Image`, and active `OptimizationJob` uniqueness guards preserve cross-instance database idempotency without requiring an unmigrated DB table.
- Fixed uninstalled-shop resurrection bug: `handleProductWebhook` uses `update: {}` on `prisma.shop.upsert` and returns `{ success: true, skipped: true, reason: "shop_uninstalled", jobsCreated: 0 }` immediately when `!shopRecord.installed`.
- Preloads existing `Image` and `OptimizationJob` rows in batch inside `withShopQuotaLock` instead of N+1 queries per image.
- Updated `shouldSkipWebhookImageUpdate` (`webhookEcho.server.ts`) to explicitly guard `SKIPPED` assets (`status === "SKIPPED"` or un-optimized skipped assets with `lastError` on unchanged `originalUrl`).

---

## 6. Merchant-Facing Rate-Limit & Partial Sync UI (`app._index.tsx`, `BulkOptimizationModal.tsx`)

- `app._index.tsx`: Displays amber warning banners on Shopify API `429` rate limits and on `partial` / truncated syncs, exposes a **"Continue Sync"** action button pre-populated with `resumeCursors`, and automatically triggers `revalidator.revalidate()` after sync updates.
- `BulkOptimizationModal.tsx`: Surfaces live rate-limit cooldown messaging (`"Waiting for Shopify API rate limit cooldown... Jobs will resume automatically."`) and per-item retry status when jobs are deferred back to `PENDING` by the worker.

---

## 7. Modified & Created Files Inventory

### Created Files
- [`app/utils/shopifyPagination.server.ts`](file:///d:/project/image-optimazer/app/utils/shopifyPagination.server.ts) — Reusable cursor pagination engine with cycle/item/page/abort/partial safeguards.
- [`app/services/shopifyCatalog.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyCatalog.server.ts) — Shared Shopify catalog/files/nested `>50` media GraphQL queries with retry.
- [`app/utils/webhookIdempotency.server.ts`](file:///d:/project/image-optimazer/app/utils/webhookIdempotency.server.ts) — `X-Shopify-Webhook-Id` extraction and bounded TTL/in-flight deduplication store.
- [`scripts/test-part40-shopify-reliability.ts`](file:///d:/project/image-optimazer/scripts/test-part40-shopify-reliability.ts) — Isolated mocked/static Part 40 verification suite (`9` test groups, invalid loopback DB guard).
- [`docs/production/PART_40_SHOPIFY_API_RELIABILITY_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_40_SHOPIFY_API_RELIABILITY_REPORT.md) — This Part 40 verification report.

### Modified Files
- [`app/services/shopifyRetry.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyRetry.server.ts) — Per-shop throttle cooldown store, attempt timeouts, signal composition, proactive reserve pacing.
- [`app/services/workerQueue.server.ts`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts) — Optional `excludedShopDomains` filtering inside `PostgresWorkerQueueRepository.claimNextJob`.
- [`app/services/workerRunner.server.ts`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts) — Per-shop throttle cooldown tracking and exclusion across concurrent slots.
- [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts) — `context.signal` composition in `getQueueAdmin` DB fallback + `shopDomain` propagation to Shopify helpers.
- [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts) — Retried `getGrantedShopifyScopes`, paginated `resolveShopifyMediaId`, `ShopifyThrottledError` propagation, shared `updateShopifyFileAltText`.
- [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts) — Routed subscription create/cancel/sync GraphQL calls through `executeShopifyGraphQLWithRetry`.
- [`app/routes/api.alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.alt-text.ts) — Shared `updateShopifyFileAltText` call + `429`/`Retry-After` response.
- [`app/routes/api.update-alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.update-alt-text.ts) — Shared `updateShopifyFileAltText` call + `429`/`Retry-After` response.
- [`app/routes/api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts) — Batched DB `findMany` + chunked 50-ID `nodes(ids: ...)` GraphQL lookups with retry.
- [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts) — Shared paginated sync, nested `>50` image/media continuation, batched DB lookups, partial/cursor responses.
- [`app/services/productWebhook.server.ts`](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts) — Webhook delivery dedup, uninstalled-shop fix (`installed: true` bug), batched DB lookups, shared paginated media enrichment.
- [`app/routes/webhooks.products.create.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.products.create.tsx) — `X-Shopify-Webhook-Id` forwarding.
- [`app/routes/webhooks.products.update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.products.update.tsx) — `X-Shopify-Webhook-Id` forwarding.
- [`app/utils/webhookEcho.server.ts`](file:///d:/project/image-optimazer/app/utils/webhookEcho.server.ts) — Explicit `SKIPPED` unchanged-asset echo protection.
- [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx) — Paginated/retried SSR loader, aggregate KPI + bounded history, capped `HEAD` pool, rate-limit & `"Continue Sync"` banners.
- [`app/components/BulkOptimizationModal.tsx`](file:///d:/project/image-optimazer/app/components/BulkOptimizationModal.tsx) — Rate-limit cooldown and scheduled retry status messaging.

---

## 8. Automated Verification & Build Results

All automated suites ran strictly in isolation (`DATABASE_URL=postgresql://invalid:invalid@127.0.0.1:1/mock_db`) without touching real PostgreSQL databases, Shopify Admin endpoints, or Render.

| Check / Command | Scope | Result | Exit Code | Status |
| --- | --- | --- | --- | --- |
| `npx tsx scripts/test-part40-shopify-reliability.ts` | Retry/429/THROTTLED/timeouts, per-shop cooldown isolation, pagination & loop guards, nested `>50` media, webhook dedup/echo, worker cooldown, raw `admin.graphql` & `installed` static checks | **9 passed, 0 failed** | `0` | **PASS — AUTOMATED ONLY** |
| `npx tsx scripts/test-part39-worker.ts` | Persistent worker lease claims, recovery, retry backoff, shutdown draining, queue isolation | **37 passed, 0 failed** | `0` | **PASS — AUTOMATED ONLY** *(unchanged `app/` since last run)* |
| `npx tsx scripts/test-part38-backend-remediation.ts` | Billing quota/gating, URL SSRF, settings alignment, Sharp image limits, security headers | **44 passed, 0 failed** | `0` | **PASS — AUTOMATED ONLY** *(unchanged `app/` since last run)* |
| `npx tsx scripts/test-optimizer.ts` | Sharp format conversion, resizing, error handling, HTTP download pipeline | **43 passed, 0 failed** | `0` | **PASS — AUTOMATED ONLY** *(unchanged `app/` since last run)* |
| `npm run typecheck` | `react-router typegen && tsc --noEmit` | **0 TypeScript errors** | `0` | **PASS — AUTOMATED ONLY** |
| `npm run lint` | `eslint --ignore-path .gitignore --cache --cache-location ./node_modules/.cache/eslint .` | **0 errors, 0 warnings** | `0` | **PASS — AUTOMATED ONLY** |
| `npx --no-install prisma validate` | `prisma/schema.prisma` syntax & model validation | **Valid schema** | `0` | **PASS — AUTOMATED ONLY** |
| `npm run build` | `react-router build && npm run build:worker` | **Client + SSR (`809.05 kB`) + Worker built** | `0` | **PASS — AUTOMATED ONLY** |
| `npm run build:worker` | Standalone esbuild worker bundle (`build/worker/optimization.worker.mjs`) | **`449.1kb` bundle + sourcemap** | `0` | **PASS — AUTOMATED ONLY** |
| Database-writing scripts (`test_billing.ts`, `test_analytics.ts`, `test-part9*`, `test-part10*`, `test-part14*`, `test-privacy-webhooks.ts`, `check-session.ts`) | Live PostgreSQL integration | **Skipped intentionally** | — | **NOT RUN** |

---

## 9. Live Verification Gaps & Next Owner Actions

1. **Live Shopify Admin API & Store Throttling (`BLOCKED — OWNER ACTION REQUIRED`)**: GraphQL retry, cost reserve throttling, `nodes(ids: ...)`, nested `>50` image/media continuation, and webhook delivery dedup were verified exclusively via mocked `admin.graphql` doubles and unit tests, not against a live Shopify development store.
2. **Staging Database Reconciliation & Worker Deployment (`BLOCKED — OWNER ACTION REQUIRED`)**: Per Parts 36–40 constraints, no Neon migrations, `.env` edits, or Render worker deploys were executed; live queue recovery and cross-process webhook load remain unverified until staging database reconciliation and deployment are approved.
3. **Optional Future Multi-Instance Webhook Dedup Table (`NOT RUN` — Design Note)**: If horizontal auto-scaling places multiple web instances behind a load balancer and strict zero-duplicate `X-Shopify-Webhook-Id` short-circuiting prior to DB lock contention is desired, add an indexed `WebhookEvent(id, shop, topic, deliveryId, expiresAt)` table alongside the planned staging migration reconciliation.
