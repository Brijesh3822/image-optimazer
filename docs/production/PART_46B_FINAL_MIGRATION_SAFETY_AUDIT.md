# Part 46B — Complete Migration Chain Safety Audit

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop`  
**Audit Mode:** Strictly offline static + Prisma schema-engine audit (zero database connections)  
**Final Status:** **`PASS WITH ISSUES — OWNER REVIEW REQUIRED`**

---

## Executive Summary

Audited all five checked-in migrations in [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations/migration_lock.toml) in lexicographical execution order against [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma), the recorded staging baseline in [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md), [`PART_46_SCHEMA_MIGRATION_PREPARATION_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_46_SCHEMA_MIGRATION_PREPARATION_REPORT.md), [`PART_46A_INDEX_PARITY_CORRECTION_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_46A_INDEX_PARITY_CORRECTION_REPORT.md), and the application runtime (`workerQueue.server.ts`, `workerRunner.server.ts`, `queue.server.ts`, `billing.server.ts`, `billingWebhook.server.ts`, routes, `render.yaml`, and `package.json`).

**Core Verdict:**
- **No schema or structural blockers exist** for building a fresh database (`5/5` enums, `11/11` tables, `166/166` columns, `11/11` PKs, `9/9` FKs, and `43/43` non-PK indexes match `prisma/schema.prisma` 100%).
- **Non-blocking audit issues require owner review prior to staging deployment:**
  1. Migration A (`20261202120000`) parity assertions verify *missing* expected columns/types/nullability and `OptimizationJob_shopId_imageId_idx` by name, **not unexpected extra columns, column defaults, base-table drift, extra enum labels, or all 25 Part 38 indexes**. (Same missing-only pattern in Migrations B & C.)
  2. Regenerated Prisma Client (`app/generated/prisma`) implicitly `SELECT`s all scalar columns on `OptimizationJob` and `Subscription` in queries without `select:` (e.g., `getOrCreateShopSubscription`, `api.optimization.bulk.ts`, `queue.server.ts`), so **new application/worker builds cannot run against a pre-migration database** — `prisma migrate deploy` must finish before both web traffic and worker startup (Render worker runs `npm run worker:start` without running `prisma migrate deploy`).

---

## 1. Fresh Database Migration-Chain Result

Verified lexicographical execution chain from an empty PostgreSQL 18 database (`provider = "postgresql"` in [`migration_lock.toml`](file:///d:/project/image-optimazer/prisma/migrations/migration_lock.toml)):

1. [`20260811154931_init`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql): Creates `ImageStatus` (`4` values), `JobStatus` (`5` values), `6` base tables (`Session` 18 cols, `Shop` 12 cols, `Product` 12 cols, `Image` 24 cols, `OptimizationJob` 17 cols, `ShopSettings` 12 cols = `95` cols), `6` PKs, `10` indexes/uniques, and `7` `ON DELETE CASCADE ON UPDATE CASCADE` FKs.
2. [`20260814162455_add_shopify_session_user_id`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql): Adds nullable `userId BIGINT` to `Session` (`+1` col -> `96` cols).
3. [`20261202120000_reconcile_part38_models_enums_and_indexes`](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql) *(Migration A)*: Creates `OptimizationRecordStatus` (`6` values including `'SKIPPED'`), `PlanTier` (`3` values), `SubscriptionStatus` (`6` values), `4` Part 38 tables (`ImageOptimization` 21 cols, `OptimizationSettings` 8 cols, `ImageAltTextHistory` 7 cols, `Subscription` 13 cols = `+49` cols -> `145` cols), `4` PKs, `21` indexes/uniques (including `Image` x2, `OptimizationJob` x4 incl. `OptimizationJob_shopId_imageId_idx`, Part 38 tables x15), and `Subscription_shopId_fkey` (`ON DELETE CASCADE ON UPDATE CASCADE`).
4. [`20261202120100_add_part39_worker_lease_queue`](file:///d:/project/image-optimazer/prisma/migrations/20261202120100_add_part39_worker_lease_queue/migration.sql) *(Migration B)*: Adds `7` worker lease columns to `OptimizationJob` (`+7` cols -> `152` cols) and `3` composite worker indexes.
5. [`20261202120200_add_part42_billing_events_and_pending_fields`](file:///d:/project/image-optimazer/prisma/migrations/20261202120200_add_part42_billing_events_and_pending_fields/migration.sql) *(Migration C)*: Adds `4` nullable columns to `Subscription`, creates `BillingEvent` (`10` cols = `+14` cols -> `166` cols), `BillingEvent_pkey`, `3` indexes/uniques, and `BillingEvent_shopId_fkey` (`ON DELETE CASCADE ON UPDATE CASCADE`).

**Result:** Executed sequentially on an empty database, Migrations 1–5 construct the complete schema cleanly (`0` dependency cycles, `0` ordering errors). Physical column ordinals for appended columns on `OptimizationJob` (`workerId..lastErrorAt`) and `Subscription` (`pendingPlan..lastSyncedAt`) sit after `updatedAt` rather than before `createdAt` as written in `prisma/schema.prisma`; this is expected `ALTER TABLE ... ADD COLUMN` behavior and safe because all ORM and raw queries address columns by name.

---

## 2. Existing Staging Reconciliation Audit (Based Strictly on Part 45 Report)

### Verified Live Baseline ([PART_45_STAGING_DATABASE_LIVE_INSPECTION.md](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md))
- Target: Neon `staging` branch `br-bitter-cake-axgse5lt`, endpoint `ep-shy-leaf-axbe5lhf`, database `neondb`, schema `public`, PostgreSQL `18.7`.
- `_prisma_migrations` already records M1 (`20260811154931_init`) and M2 (`20260814162455_add_shopify_session_user_id`), so Prisma will execute strictly **Migration A -> Migration B -> Migration C**.
- Live staging already contains all 10 tables, all 5 enums (including `'SKIPPED'`), all 8 existing `CASCADE` FKs, and 47 indexes (`11` PKs + `36` non-PK indexes), missing only `OptimizationJob_shopId_imageId_idx`, the 7 Part 39 columns + 3 worker indexes, `BillingEvent`, and the 4 `Subscription` pending/sync columns.

### Reconciliation Effects & Data Preservation
- **Migration A:** Uses `CREATE TABLE IF NOT EXISTS` for the 4 Part 38 tables, `ALTER TYPE ... ADD VALUE IF NOT EXISTS 'SKIPPED'`, `CREATE INDEX IF NOT EXISTS`, and `EXCEPTION WHEN duplicate_object THEN NULL` around `Subscription_shopId_fkey`. Preserves 100% of existing rows without table drop/recreate; creates missing **`OptimizationJob_shopId_imageId_idx`**.
- **Migration B:** Adds `6` nullable columns (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `lastErrorAt`) + `maxRetries INTEGER NOT NULL DEFAULT 3` and `3` indexes on `OptimizationJob`. Existing `OptimizationJob` rows keep all data (`maxRetries = 3`, lease columns `NULL`).
- **Migration C:** Adds `4` nullable columns (`pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, `lastSyncedAt`) to `Subscription` and creates `BillingEvent`. Existing `Subscription` rows are untouched (`NULL` for new fields).
- **Renames / Drops / Type Changes:** **None** in Migrations A, B, or C.

### Explicit Assumptions (Not Live-Verified in Part 46B)
- Assumes live `staging` `neondb` schema remains identical to the Part 45B snapshot (`2026-12-02T06:30:59.304Z`) and no out-of-band DDL ran since inspection.
- Assumes owner takes a Neon snapshot/child branch backup on `br-bitter-cake-axgse5lt` before deploy and targets `/neondb` (not `/image%20optimazer`).

---

## 3. Full Schema-to-Migration Parity (Offline Engine Diff)

Compared `npx --no-install prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script` AST/DDL against the union of Migrations 1–5 (`0` differences found):

| Category | Prisma Expected | Migrations 1–5 Union | Mismatches / Drift | Details Verified |
|---|---:|---:|---:|---|
| **Enums** | `5` (`24` values) | `5` (`24` values) | `0` | Exact names, values, and `OptimizationRecordStatus` `'SKIPPED'` |
| **Tables** | `11` | `11` | `0` | Exact table identifiers (`Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings`, `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`, `BillingEvent`) |
| **Columns** | `166` | `166` | `0` | Exact PG types (`TEXT`, `INTEGER`, `BIGINT`, `DOUBLE PRECISION`, `BOOLEAN`, `TIMESTAMP(3)`, `JSONB`, enums), nullability, and defaults |
| **Primary Keys** | `11` | `11` | `0` | Exact constraint names (`<Model>_pkey` on `("id")`) |
| **Foreign Keys** | `9` | `9` | `0` | Exact constraint names, columns, targets, and `ON DELETE CASCADE ON UPDATE CASCADE` |
| **Non-PK Indexes & Uniques** | `43` | `43` | `0` | `10` unique indexes + `33` secondary indexes; exact composite column ordering (e.g., `("status", "nextRunAt", "createdAt")`, `("shopId", "imageId")`, `("shopId", "createdAt")`) |

---

## 4. PostgreSQL 18 & SQL Safety Findings

### Verified Safe Behaviors
- **Transaction Compatibility:** No statement (`CONCURRENTLY`, `VACUUM`, `CREATE DATABASE`, etc.) violates Prisma's single-transaction-per-migration execution model.
- **PostgreSQL 18.7 Enum Transaction Safety:** `ALTER TYPE "OptimizationRecordStatus" ADD VALUE IF NOT EXISTS 'SKIPPED'` inside a transaction is supported since PostgreSQL 12. Migration A does **not** trigger SQLSTATE `55P04` (`unsafe use of new value of enum type`) because `ImageOptimization.status` defaults to `'COMPLETED'` and the parity query compares `pg_enum.enumlabel` as catalog text/name rather than casting `'SKIPPED'::"OptimizationRecordStatus"`.
- **Metadata-Only Non-Null Default:** `maxRetries INTEGER NOT NULL DEFAULT 3` on `OptimizationJob` (PostgreSQL 18.7) is metadata-only (`pg_attribute.attmissingval`) with zero table rewrite.
- **Identifier & Syntax Correctness:** All identifiers use exact quoted camelCase matching Prisma (`"OptimizationJob"`, `"workerId"`, `"BillingEvent"`, etc.) and explicit `current_schema()` scoping in `DO $$` parity blocks.

### Audit Findings (Exact Issues Observed — Not Silently Modified)

1. **Migration A (`20261202120000`) Parity Assertions Do Not Detect Unexpected Extra Columns, Default Drift, or Extra Enum Values:**
   - **Location:** [`migration.sql#L164-L262`](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql#L164-L262) (same pattern in Migrations B & C).
   - **Exact Issue:** The `DO $$` checks query `FROM (VALUES ...) AS req WHERE NOT EXISTS (SELECT 1 FROM information_schema.columns ...)` and `WHERE NOT EXISTS (... pg_enum ...)`. They detect **missing expected objects or `udt_name`/`is_nullable` mismatches**, but **ignore unexpected extra columns** on existing tables (`ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`), ignore unexpected extra enum values, ignore `COLUMN_DEFAULT` mismatches (e.g., `'webp'`, `80`, `true`, `'FREE'`, `'ACTIVE'`), and do not check columns on the 6 base tables (`OptimizationJob`, `Image`, etc.).
   - **Mitigation Status on Staging:** Part 45 live inspection independently verified that current staging `neondb` had zero extra columns and matching defaults on all 10 tables; however, as a guard against post-Part-45 drift on staging or shadow environments, the SQL block itself is incomplete.

2. **Migration A Index Verification Covers Only `OptimizationJob_shopId_imageId_idx` and Ignores Column Definitions:**
   - **Location:** [`migration.sql#L264-L272`](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql#L264-L272).
   - **Exact Issue:** Only checks that `pg_indexes.indexname = 'OptimizationJob_shopId_imageId_idx'` exists; does not assert the remaining 20 indexes / 4 PKs in Section 3 (`Image_shopId_status_idx`, `Subscription_shopId_key`, etc.) or inspect `indexdef` column ordering (and if an earlier manual index with that name pointed to different columns, `CREATE INDEX IF NOT EXISTS` would silently skip).

3. **Foreign Key Verification Omits Bound Columns & `ON UPDATE CASCADE` (`Migration A` & `Migration C`):**
   - **Location:** Migration A [L274–L288](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql#L274-L288) and Migration C [L109–L123](file:///d:/project/image-optimazer/prisma/migrations/20261202120200_add_part42_billing_events_and_pending_fields/migration.sql#L109-L123).
   - **Exact Issue:** Checks `conname`, `src.relname`, `ref.relname`, `contype = 'f'`, and `confdeltype = 'c'` (`ON DELETE CASCADE`), without asserting `conkey`/`confkey` (`"shopId"` -> `"id"`) or `confupdtype = 'c'`.

4. **Table Locking During Transactional `CREATE INDEX` / `ALTER TABLE`:**
   - **Impact:** Inside Prisma's transaction wrapper, `CREATE INDEX IF NOT EXISTS` holds a `SHARE` lock (reads allowed; writes blocked) across 4 `OptimizationJob` + 2 `Image` indexes (Migration A) and 3 `OptimizationJob` indexes (Migration B), while `ALTER TABLE` takes brief `ACCESS EXCLUSIVE` locks. Minimal duration at staging data volume, but live traffic should be quiesced/restarted cleanly around `prisma migrate deploy`.

---

## 5. Runtime Compatibility Findings

| Check | Status | Verified Code Evidence |
|---|---|---|
| **Worker startup requirements match Part 39** | **PASS** *(minor log/schema note)* | `REQUIRED_WORKER_LEASE_COLUMNS` in [`workerQueue.server.ts#L6-L14`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts#L6-L14) matches all 7 Migration B columns (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`); `OptimizationWorkerRunner.verifyStartupPreflight()` ([`workerRunner.server.ts#L180-L195`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts#L180-L195)) aborts cleanly before polling if absent. *(Minor note: `verifyLeaseSchema()` queries `table_schema = 'public'` vs `current_schema()`, and `workerRunner.server.ts#L187` log remediation still references legacy `*_DRAFT.sql` filenames.)* |
| **Worker lease SQL columns & types** | **PASS** | All CTE/update queries in [`workerQueue.server.ts#L212-L828`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts#L212-L828) (`recoverExpiredLeases`, `claimNextJob`, `renewLease`, `completeJob`, `skipJob`, `scheduleRetry`, `failJob`, `releaseLeaseOnShutdown`) match PostgreSQL identifiers, `TIMESTAMP(3)`/`INT4`/`TEXT` types, `JobStatus` casts, and `OptimizationRecordStatus` `'SKIPPED'`. `hasRecentCompletedDuplicate` uses `(shopId, imageId)` matching `OptimizationJob_shopId_imageId_idx`. |
| **Billing Prisma models match Migration C** | **PASS** | `Subscription` (`pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, `lastSyncedAt`) and `BillingEvent` match Migration C columns, types, constraints, and `CASCADE` FK. |
| **Existing billing, webhooks & GDPR compatibility** | **PASS** | [`billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts), [`billingWebhook.server.ts`](file:///d:/project/image-optimazer/app/services/billingWebhook.server.ts), [`api.billing.ts`](file:///d:/project/image-optimazer/app/routes/api.billing.ts), [`webhooks.app_subscriptions.update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app_subscriptions.update.tsx), [`webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx), and [`webhooks.shop.redact.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx) preserve existing contracts; GDPR `shop/redact` deletes `Shop`, automatically cascading `BillingEvent` once created without referencing `prisma.billingEvent` directly. `/health` ([`health.ts`](file:///d:/project/image-optimazer/app/routes/health.ts)) executes `SELECT 1` only. |
| **No code assumes new fields pre-migration** | **ISSUE — DEPLOY ORDER SENSITIVE** | **Explicit access:** Zero web routes, billing handlers, or webhooks explicitly read/write the new Part 39 or Part 42 fields; the worker refuses startup cleanly via `verifyStartupPreflight()`. **However — Prisma Client implicit column selection:** Because `prisma/schema.prisma` (and regenerated `app/generated/prisma`) now declares the 7 `OptimizationJob` columns and 4 `Subscription` columns, existing Prisma queries without `select` (`include: { subscription: true }`, `subscription.upsert/create` in `billing.server.ts` / `billingWebhook.server.ts`; `optimizationJob.findFirst/findMany/create/update` in `queue.server.ts`, `api.optimization.bulk.ts`, `api.optimize-file.ts`, `api.sync-products.ts`, `productWebhook.server.ts`) **will emit SQL selecting those new columns**. Running the new build before `prisma migrate deploy` completes will fail with Prisma `P2022` (`column does not exist`). Additionally, [`render.yaml`](file:///d:/project/image-optimazer/render.yaml#L9-L40) runs `npm run setup` (`prisma migrate deploy`) on the web service only, while the worker service runs `npm run worker:start` directly and will fail preflight (`exit 1`) if started before web migration finishes. |

---

## 6. Proposed Corrections (For Owner Review — Not Applied Unilateral)

1. **Tighten Migration Parity Checks (Optional Before First Staging Apply):**
   - In Migration A (`20261202120000`), add reverse `NOT EXISTS` checks verifying no unexpected extra columns exist on `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, and `Subscription` (and similarly on `BillingEvent` in Migration C), assert expected `COLUMN_DEFAULT` values on non-updatedAt defaults, check all `25` Part 38 indexes/PKs + column definitions (`pg_index`/`indexdef`), and validate FK `conkey`/`confkey` + `confupdtype = 'c'`.
2. **Worker Log Remediation Text (Minor Cleanup Later):**
   - Update [`workerRunner.server.ts#L187`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts#L187) remediation message from `PART_38_RECONCILIATION_MIGRATION_DRAFT.sql` / `PART_39_WORKER_MIGRATION_DRAFT.sql` to `npx prisma migrate deploy`, and consider `current_schema()` in `verifyLeaseSchema()`.

---

## 7. Remaining Risks & Owner Pre-Deploy Actions

1. **Snapshot First:** Create a Neon restore point / child branch backup from `staging` (`br-bitter-cake-axgse5lt`) prior to running migrations.
2. **Rotate Credentials & Verify DB Name:** Rotate `neondb_owner` password in Neon Console and ensure Render staging `DATABASE_URL` and `DIRECT_URL` target **`/neondb`** (never `/image%20optimazer`).
3. **Strict Rollout Ordering:** Execute `prisma migrate deploy` against staging `neondb` **before** starting/exposing the updated web and worker processes (preventing both Prisma `P2022` errors on `OptimizationJob`/`Subscription` and worker `SCHEMA_MIGRATION_REQUIRED` exit loops during parallel Render deploys). Stop any running worker before migration and start/restart web + worker only after verifying staging re-inspection confirms all 11 tables, 11+1 PKs, 43 non-PK indexes, and 5 `_prisma_migrations` rows.
4. **Live Staging Execution Remains Unrun:** No migrations have been tested or applied against live Neon PostgreSQL yet.

---

## Safety Attestation

- Zero database connections, shadow databases, Neon API/console calls, `prisma migrate deploy`/`dev`, or `prisma db push` commands executed.
- `.env`, `DATABASE_URL`, `DIRECT_URL`, baseline (`ep-super-term-axa4tszu`), and production databases were not accessed or modified.
- Existing migrations (`20260811154931_init`, `20260814162455_add_shopify_session_user_id`), Migrations A–C SQL files, `prisma/schema.prisma`, and application runtime code were left unmodified.
