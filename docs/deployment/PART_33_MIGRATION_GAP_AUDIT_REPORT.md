# Part 33 — Prisma Migration Gap Audit & Staging Database Readiness Report

**Audit Status:** **`BLOCKED — OWNER ACTION REQUIRED`** (Staging Live Inspection & Migration Reconciliation Approval Pending)

This audit reveals a critical deployment blocker: the two checked-in SQL files in [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations) cover only **6 of the 10 models**, **2 of the 5 enums**, and **22 of the 47 schema primary keys/unique constraints/indexes** (`6` primary keys + `16` unique/non-unique indexes) defined in [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma). Read-only inspection of the baseline Neon database (`ep-super-term-axa4tszu`, `neondb`) confirms those extra objects were previously applied out-of-band (without creating migration SQL files), while **1 index** (`OptimizationJob_shopId_imageId_idx`) is missing even from the baseline database.

No database write operations, `.env` edits, or migration file creations were performed during Part 33.

---

## 1. Schema Inventory ([`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma))

**Datasource:** PostgreSQL (`url = env("DATABASE_URL")`, `directUrl = env("DIRECT_URL")`)  
**Total Objects:** **10 models**, **5 enums**, **6 foreign-key relations (`CASCADE`)**, **47 indexes/primary/unique constraints**.

| Model | Table | Columns | Enums Used | Foreign Keys (`ON DELETE CASCADE`) | Unique / Indexes (beyond PK) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Session` | `Session` | `id`, `shop`, `state`, `isOnline`, `scope`, `expires`, `accessToken`, `firstName`, `lastName`, `email`, `accountOwner`, `locale`, `collaborator`, `emailVerified`, `refreshToken`, `refreshTokenExpires`, `createdAt`, `updatedAt`, `userId` (19) | — | — | `[shop]` |
| `Shop` | `Shop` | `id`, `shopifyDomain`, `shopifyShopId`, `name`, `email`, `currencyCode`, `timezone`, `installed`, `installedAt`, `uninstalledAt`, `createdAt`, `updatedAt` (12) | — | — | `@unique(shopifyDomain)`, `@unique(shopifyShopId)`, `[shopifyDomain]` |
| `Product` | `Product` | `id`, `shopId`, `shopifyProductId`, `title`, `handle`, `status`, `vendor`, `productType`, `lastSyncedAt`, `imageCount`, `createdAt`, `updatedAt` (12) | — | `shopId -> Shop.id` | `@@unique([shopId, shopifyProductId])`, `[shopId]`, `[shopifyProductId]` |
| `Image` | `Image` | `id`, `shopId`, `productId`, `shopifyImageId`, `shopifyMediaId`, `originalUrl`, `originalFileName`, `originalFormat`, `originalWidth`, `originalHeight`, `originalSizeBytes`, `optimizedUrl`, `optimizedFileName`, `optimizedFormat`, `optimizedWidth`, `optimizedHeight`, `optimizedSizeBytes`, `compressionPercent`, `savedBytes`, `status`, `optimizedAt`, `lastError`, `createdAt`, `updatedAt` (24) | `ImageStatus` | `shopId -> Shop.id`, `productId -> Product.id` | `@@unique([shopId, shopifyImageId])`, `[shopId]`, `[productId]`, `[status]`, `[shopId, status]`, `[shopId, createdAt]` |
| `OptimizationJob` | `OptimizationJob` | `id`, `shopId`, `productId`, `imageId`, `status`, `targetFormat`, `quality`, `startedAt`, `completedAt`, `originalSizeBytes`, `optimizedSizeBytes`, `savedBytes`, `compressionPercent`, `errorMessage`, `retryCount`, `createdAt`, `updatedAt` (17) | `JobStatus` | `shopId -> Shop.id`, `productId -> Product.id`, `imageId -> Image.id` | `[shopId]`, `[productId]`, `[imageId]`, `[status]`, `[shopId, status]`, `[shopId, imageId]`, `[shopId, createdAt]`, `[shopId, completedAt]` |
| `ShopSettings` | `ShopSettings` | `id`, `shopId`, `autoOptimize`, `enableWebP`, `enableAvif`, `compressionQuality`, `enableResize`, `maxWidth`, `maxHeight`, `enableAiAltText`, `createdAt`, `updatedAt` (12) | — | `shopId -> Shop.id` | `@unique(shopId)` |
| `ImageOptimization` | `ImageOptimization` | `id`, `shop`, `fileId`, `originalFileName`, `optimizedFileName`, `originalUrl`, `optimizedUrl`, `originalSize`, `optimizedSize`, `savedBytes`, `savedPercentage`, `originalFormat`, `optimizedFormat`, `originalWidth`, `originalHeight`, `optimizedWidth`, `optimizedHeight`, `status`, `errorMessage`, `createdAt`, `updatedAt` (21) | `OptimizationRecordStatus` | — | `@@unique([shop, fileId])`, `[shop]`, `[fileId]`, `[shop, status]`, `[shop, createdAt]`, `[shop, updatedAt]` |
| `OptimizationSettings` | `OptimizationSettings` | `id`, `shop`, `outputFormat`, `compressionQuality`, `preserveDimensions`, `skipLargerFiles`, `createdAt`, `updatedAt` (8) | — | — | `@unique(shop)`, `[shop]` |
| `ImageAltTextHistory` | `ImageAltTextHistory` | `id`, `shop`, `fileId`, `previousAltText`, `newAltText`, `source`, `createdAt` (7) | — | — | `[shop]`, `[fileId]` |
| `Subscription` | `Subscription` | `id`, `shopId`, `shopifySubscriptionId`, `plan`, `status`, `billingInterval`, `price`, `currency`, `currentPeriodEnd`, `activatedAt`, `cancelledAt`, `createdAt`, `updatedAt` (13) | `PlanTier`, `SubscriptionStatus` | `shopId -> Shop.id` | `@unique(shopId)`, `@unique(shopifySubscriptionId)`, `[shopId]`, `[status]`, `[plan]` |

### Enum Inventory (5 Enums)
1. `ImageStatus`: `PENDING`, `PROCESSING`, `OPTIMIZED`, `FAILED`
2. `JobStatus`: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED`
3. `OptimizationRecordStatus`: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `RESTORED`, `SKIPPED`
4. `PlanTier`: `FREE`, `PRO`, `GROWTH`
5. `SubscriptionStatus`: `PENDING`, `ACTIVE`, `CANCELLED`, `EXPIRED`, `DECLINED`, `FROZEN`

---

## 2. Existing Migration Inventory (`prisma/migrations/`)

| Migration | Recorded Baseline Execution | Schema Objects Defined in SQL |
| :--- | :--- | :--- |
| [`20260811154931_init`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql) | `2026-08-11T15:49:34.711Z` (`1` step, `rolled_back_at: null`) | Enums `ImageStatus`, `JobStatus`; Tables `Session` (18 cols), `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings`; 5 FKs (`Product`, `Image`, `OptimizationJob`, `ShopSettings`); 22 constraints/indexes (`6` PKs + `16` unique/single-column indexes) |
| [`20260814162455_add_shopify_session_user_id`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql) | `2026-08-14T16:24:58.876Z` (`1` step, `rolled_back_at: null`) | `ALTER TABLE "Session" ADD COLUMN "userId" BIGINT;` |

---

## 3. Missing Tables, Enums, Indexes & Application Dependency Analysis

### 3.1 Objects Missing from `prisma/migrations/` SQL

| Category | Missing Object | Exists in Baseline DB? | Exists in Staging DB? | Runtime App Dependency Confirmed |
| :--- | :--- | :--- | :--- | :--- |
| **Table + Enum** | `ImageOptimization` + `OptimizationRecordStatus` (+ 7 PK/unique/indexes) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | **CRITICAL:** [`analytics.server.ts`](file:///d:/project/image-optimazer/app/services/analytics.server.ts#L251), [`billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L111), [`queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts#L305), [`shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts#L660), [`api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts#L29), [`app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L444), [`webhooks.shop.redact.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx#L35) |
| **Table** | `OptimizationSettings` (+ 3 PK/unique/indexes) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | **LOW/GDPR:** Queried by [`webhooks.shop.redact.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx#L41); [`settings.server.ts`](file:///d:/project/image-optimazer/app/services/settings.server.ts#L136) currently persists settings to `ShopSettings` |
| **Table** | `ImageAltTextHistory` (+ 3 PK/indexes) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | **HIGH:** Queried/written by [`api.alt-text.ts`](file:///d:/project/image-optimazer/app/routes/api.alt-text.ts#L130) and purged by [`webhooks.shop.redact.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx#L38) |
| **Table + Enums + FK** | `Subscription` + `PlanTier`, `SubscriptionStatus`, `Subscription_shopId_fkey` (`Shop.id CASCADE`, + 6 PK/unique/indexes) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | **CRITICAL:** Core billing/quota enforcement across [`billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L31-L518), [`api.billing.ts`](file:///d:/project/image-optimazer/app/routes/api.billing.ts), [`app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L640), [`webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx#L22), and GDPR `Shop` cascade |
| **Composite Index** | `Image_shopId_status_idx` (`"Image"("shopId", "status")`) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | Composite tenant query optimization (`Image`) |
| **Composite Index** | `Image_shopId_createdAt_idx` (`"Image"("shopId", "createdAt")`) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | Composite tenant query optimization (`Image`) |
| **Composite Index** | `OptimizationJob_shopId_status_idx` (`"OptimizationJob"("shopId", "status")`) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | Queue/usage count queries (`queue.server.ts`, `billing.server.ts`) |
| **Composite Index** | `OptimizationJob_shopId_createdAt_idx` (`"OptimizationJob"("shopId", "createdAt")`) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | Usage cycle & recent job queries |
| **Composite Index** | `OptimizationJob_shopId_completedAt_idx` (`"OptimizationJob"("shopId", "completedAt")`) | **Yes** (`PASS — LIVE EVIDENCE`) | Unknown (`NOT RUN`) | Completed cycle usage counting (`billing.server.ts`) |
| **Composite Index** | **`OptimizationJob_shopId_imageId_idx` (`"OptimizationJob"("shopId", "imageId")`)** | **NO — Missing even in baseline DB** | Likely Missing (`NOT RUN`) | Per-shop image job lookups (`schema.prisma:144`) |

---

## 4. Staging Database Inspection Evidence (`ep-shy-leaf-axbe5lhf` / `br-bitter-cake-axgse5lt`)

- **Classification:** **`NOT RUN`** (`BLOCKED — OWNER ACTION REQUIRED`)
- **Reason:** `[Environment]::GetEnvironmentVariable('DATABASE_URL')` and `'DIRECT_URL'` are unset (`set=False`), `.env` must remain unmodified, and read-only SQL could not run cleanly against `ep-shy-leaf-axbe5lhf/image%20optimazer` without placing credentials into command logs.
- **Note:** Because the owner-provided staging URL targets database `/image%20optimazer` whereas parent `main` used `/neondb`, live inspection is required to confirm whether `/image%20optimazer` currently holds `0`, `6`, or `10` tables and whether `_prisma_migrations` exists yet.

---

## 5. Baseline Database Comparison (Read-Only `ep-super-term-axa4tszu` / `neondb`)

- **Classification:** **`PASS — LIVE EVIDENCE`** (strictly read-only `SELECT` inspection against `information_schema`, `pg_type`/`pg_enum`, `pg_indexes`, `table_constraints`, and `_prisma_migrations`; zero writes executed):
  - **`_prisma_migrations`:** Contains only the 2 checked-in migrations (`20260811154931_init`, `20260814162455_add_shopify_session_user_id`), both finished cleanly with `rolled_back_at: null`.
  - **`tables`:** All **10** Prisma model tables + `_prisma_migrations` (`11` total) exist on baseline `neondb`.
  - **`enums`:** All **5** enums (`ImageStatus`, `JobStatus`, `OptimizationRecordStatus`, `PlanTier`, `SubscriptionStatus`) exist with exact schema values.
  - **`columns` & `constraints`:** Column data types, defaults, nullability, primary keys, and all **6** `ON DELETE CASCADE` foreign keys match [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma).
  - **`pg_indexes`:** `46` application indexes + `_prisma_migrations_pkey` (`47` total) exist; **only `OptimizationJob_shopId_imageId_idx` is absent compared to `prisma/schema.prisma` (`47` expected application indexes)**.

---

## 6. Proposed Migration Reconciliation Plan (Owner-Reviewable; Not Created or Executed)

1. **Preserve Existing History:** Keep [`20260811154931_init`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql) and [`20260814162455_add_shopify_session_user_id`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql) untouched (no reset, no rewriting history, no manual edits to `_prisma_migrations`).
2. **Inspect Staging Database First (Read-Only):** Owner runs read-only check on `ep-shy-leaf-axbe5lhf` (`/image%20optimazer` and `/neondb`) to confirm whether `staging` already contains the 10 baseline tables (`db push` history from `main`) or if `/image%20optimazer` is empty.
3. **Add One Idempotent Additive Forward Migration (`<timestamp>_reconcile_missing_models_and_indexes`):**
   - Wrap enum creation (`OptimizationRecordStatus`, `PlanTier`, `SubscriptionStatus`) in `DO $$ BEGIN CREATE TYPE ...; EXCEPTION WHEN duplicate_object THEN null; END $$;`.
   - Use `CREATE TABLE IF NOT EXISTS` for `"ImageOptimization"`, `"OptimizationSettings"`, `"ImageAltTextHistory"`, and `"Subscription"` matching exact baseline/schema types and defaults.
   - Use `CREATE UNIQUE INDEX IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS` for all missing indexes on `"ImageOptimization"`, `"OptimizationSettings"`, `"ImageAltTextHistory"`, `"Subscription"`, `"Image"` (`shopId, status`; `shopId, createdAt`), and `"OptimizationJob"` (`shopId, status`; `shopId, imageId`; `shopId, createdAt`; `shopId, completedAt`).
   - Add `"Subscription_shopId_fkey"` cleanly inside `DO $$ BEGIN ... EXCEPTION WHEN duplicate_object THEN null; END $$;`.
   - **Why Idempotent Guards:** The same migration succeeds safely both on a fresh empty staging database (`/image%20optimazer` or CI shadow DB) **and** on cloned/existing databases where those 4 tables were previously created via `db push` — preserving 100% of existing data!
4. **Deploy Only via `prisma migrate deploy` After Approval:** Execute `npx --no-install prisma migrate deploy` targeting staging `DIRECT_URL` (`ep-shy-leaf-axbe5lhf`) only, then verify `prisma migrate status` and read-only table/enum/index counts on staging.

---

## 7. Risks & Dependencies

- **Deploying Staging Without Reconciliation:** If `/image%20optimazer` is empty and only the current 2 migrations run during Render's `npm run setup`, runtime billing (`billing.server.ts`), analytics (`analytics.server.ts`), Shopify File optimization (`shopifyFileOptimizer.server.ts`), queue completion (`queue.server.ts`), alt-text history (`api.alt-text.ts`), and uninstall/GDPR webhooks (`webhooks.app.uninstalled.tsx`, `webhooks.shop.redact.tsx`) will fail with missing relation/table errors (`relation "Subscription" does not exist`, etc.).
- **Prisma Shadow Database / Render Build Impact:** Adding the forward idempotent migration ensures `prisma migrate deploy` works reliably on both empty and pre-populated PostgreSQL branches during `npm run setup` in [`render.yaml`](file:///d:/project/image-optimazer/render.yaml).
- **Multi-Tenant Query Performance:** Creating `OptimizationJob_shopId_imageId_idx` aligns database indexes with `schema.prisma:144`.

---

## 8. Non-Destructive Check & Test Results

| Check | Result | Classification | Notes |
| :--- | :--- | :--- | :--- |
| `npx --no-install prisma validate` | Valid (`The schema at prisma\schema.prisma is valid 🚀`) | `PASS — AUTOMATED ONLY` | Executed during Part 33 |
| `npx --no-install prisma migrate status` (baseline read-only) | `2 migrations found`, `Database schema is up to date!` on `neondb` (`ep-super-term-axa4tszu`) | `PASS — LIVE EVIDENCE` | Read-only baseline confirmation only |
| `npm run typecheck` | `react-router typegen && tsc --noEmit` (`exit 0`) | `PASS — AUTOMATED ONLY` | Executed during Part 33 |
| Read-only baseline SQL inspection (`tsx` + `$queryRaw`) | `exit 0`; verified 11 tables, 5 enums, 46 app indexes, 6 FKs, 2 migration rows | `PASS — LIVE EVIDENCE` | Zero write operations |
| Existing DB test suites (`npm test`) | Intentionally **not** re-run in Part 33 because tests execute `INSERT`/`UPSERT`/`DELETE` DB writes against `.env` (Part 27 post-`b75f684` baseline: `159/159` passed) | `NOT RUN` | Preserves strict no-DB-write constraint; staging integration tests not yet executed |

---

## 9. Owner Approvals & Actions Required

1. **Read-Only Staging Inspection (Recommended First):** In local PowerShell with temporary staging env vars set (never pasted into files/chat), run:
   ```powershell
   $env:DATABASE_URL = "<YOUR_STAGING_POOLED_URL>"
   $env:DIRECT_URL   = "<YOUR_STAGING_DIRECT_URL>"
   npx --no-install prisma migrate status
   ```
   Also share whether `/image%20optimazer` currently shows `0`, `6`, or `10` tables (or if you intended to use `/neondb` vs `/image%20optimazer` on `br-bitter-cake-axgse5lt`).
2. **Explicit Owner Approval to Create Forward Reconciliation Migration:** Confirm approval for creating the additive, idempotent reconciliation migration (`prisma/migrations/<timestamp>_reconcile_missing_models_and_indexes/migration.sql`) matching [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma), committing it cleanly to `develop`, and then running `npx --no-install prisma migrate deploy` against `ep-shy-leaf-axbe5lhf` **only**.

---

## 10. Next Recommended Action

Obtain owner confirmation of staging `/image%20optimazer` table state + explicit approval to generate the additive idempotent reconciliation migration before executing any staging `prisma migrate deploy` or Render staging deployment (Part 34).
