# Part 45 — Staging Database Read-Only Verification & Migration Reconciliation Report

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop` (`55e4913888aa31fd98909c77a985d0b428ecbd2b`)  
**Previous Part:** [PART_44_STAGING_INFRASTRUCTURE_READINESS_REPORT.md](file:///d:/project/image-optimazer/docs/production/PART_44_STAGING_INFRASTRUCTURE_READINESS_REPORT.md)

---

## 1. Executive Summary

Part 45 verified project/Git state, safely inspected `STAGING_DATABASE_URL` and `STAGING_DIRECT_URL` across `Process`, `User`, and `Machine` scopes without exposing credentials or touching `.env`, audited all migration files and review drafts ([PART_38_RECONCILIATION_MIGRATION_DRAFT.sql](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql), [PART_39_WORKER_MIGRATION_DRAFT.sql](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql), [PART_42_BILLING_MIGRATION_DRAFT.sql](file:///d:/project/image-optimazer/docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql)) against [prisma/schema.prisma](file:///d:/project/image-optimazer/prisma/schema.prisma) and live runtime queries in [workerQueue.server.ts](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts) and [billingWebhook.server.ts](file:///d:/project/image-optimazer/app/services/billingWebhook.server.ts), and produced a complete four-scenario reconciliation plan.

**Why Live Staging Inspection Stopped:** Both `STAGING_DATABASE_URL` and `STAGING_DIRECT_URL` in `Process` and `User` scopes are invalid 1-character values (`len=1`, `pg_proto=False`, missing host `ep-shy-leaf-axbe5lhf` and database `image optimazer`) and are absent in `Machine` scope (`len=0`). Per Part 45 safety rules, **zero database connections or SQL queries were attempted**, and no fallback to `DATABASE_URL`, `DIRECT_URL`, `.env`, or the protected baseline (`ep-super-term-axa4tszu`) occurred.

Offline audit of the migration chain further confirmed two critical structural findings that must be resolved alongside live staging inspection before creating versioned migrations:
1. `prisma/schema.prisma` lacks the Part 39 worker lease columns/indexes (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`) required at worker boot **and** lacks the Part 42 billing columns/table (`pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, `lastSyncedAt`, `BillingEvent`).
2. `PART_38_RECONCILIATION_MIGRATION_DRAFT.sql` relies on `CREATE TABLE IF NOT EXISTS` / `EXCEPTION WHEN duplicate_object THEN NULL`, which can silently mask column/enum-value drift (for example `'SKIPPED'` in `"OptimizationRecordStatus"`) if staging tables/enums already exist partially.

---

## 2. Final Verdict

**`BLOCKED — STAGING DATABASE CREDENTIALS OR IDENTITY VERIFICATION FAILED`**  
*(Credential Verification Status: **`BLOCKED — OWNER MUST PROVIDE VERIFIED STAGING CONNECTION VARIABLES`**)*

---

## 3. Verified Project and Git Context

| Check | Verified Observed Value |
|---|---|
| **Project Directory** | `D:\project\image-optimazer` |
| **Git Branch** | `develop` |
| **Current `HEAD`** | `55e4913888aa31fd98909c77a985d0b428ecbd2b` |
| **Working Tree (`git status --short`)** | Preserved cleanly with Part 28–44 working-tree files; `.env`, `prisma/schema.prisma`, `prisma/migrations/`, and SQL drafts untouched |
| **Part 44 Report** | `docs/production/PART_44_STAGING_INFRASTRUCTURE_READINESS_REPORT.md` (`exists=True`) |
| **Prisma Schema** | `prisma/schema.prisma` (`exists=True`) |
| **Checked-In Migrations** | `prisma/migrations/`: `20260811154931_init`, `20260814162455_add_shopify_session_user_id`, `migration_lock.toml` (`provider = "postgresql"`) |
| **SQL Migration Drafts** | `PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`, `PART_39_WORKER_MIGRATION_DRAFT.sql`, `PART_42_BILLING_MIGRATION_DRAFT.sql` (all `exists=True`) |

---

## 4. Database Connection Safety Verification

Evaluated strictly on `STAGING_DATABASE_URL` and `STAGING_DIRECT_URL` without accessing `.env`, `DATABASE_URL`, `DIRECT_URL`, or printing raw values:

| Variable | Scope | Present | Length | `pg_proto` | `has_pooler` | `matches_staging` (`ep-shy-leaf-axbe5lhf`) | `is_baseline` (`ep-super-term-axa4tszu`) | Expected Target Host & DB | Validation Status |
|---|---|---|---:|---|---|---|---|---|---|
| `STAGING_DATABASE_URL` | `Process` | `True` | `1` | `False` | `False` | `False` | `False` | `ep-shy-leaf-axbe5lhf-pooler` / `image optimazer` | **FAILED** |
| `STAGING_DATABASE_URL` | `User` | `True` | `1` | `False` | `False` | `False` | `False` | `ep-shy-leaf-axbe5lhf-pooler` / `image optimazer` | **FAILED** |
| `STAGING_DATABASE_URL` | `Machine` | `False` | `0` | — | — | — | — | `ep-shy-leaf-axbe5lhf-pooler` / `image optimazer` | **MISSING** |
| `STAGING_DIRECT_URL` | `Process` | `True` | `1` | `False` | `False` | `False` | `False` | `ep-shy-leaf-axbe5lhf` (non-pooler) / `image optimazer` | **FAILED** |
| `STAGING_DIRECT_URL` | `User` | `True` | `1` | `False` | `False` | `False` | `False` | `ep-shy-leaf-axbe5lhf` (non-pooler) / `image optimazer` | **FAILED** |
| `STAGING_DIRECT_URL` | `Machine` | `False` | `0` | — | — | — | — | `ep-shy-leaf-axbe5lhf` (non-pooler) / `image optimazer` | **MISSING** |

**Result:** Stopped before any network or PostgreSQL connection attempt (`BLOCKED — OWNER MUST PROVIDE VERIFIED STAGING CONNECTION VARIABLES`).

---

## 5. Database Identity Verification

**Status: `NOT RUN — BLOCKED`** *(Skipped cleanly after Section 4 credential check failed.)*

- Expected target identity (not yet verified live): Neon project `quiet-math-77307046`, branch `staging` (`br-bitter-cake-axgse5lt`), direct host `ep-shy-leaf-axbe5lhf`, pooled host `ep-shy-leaf-axbe5lhf-pooler`, database `image optimazer`, read-only transaction verification, `current_database()`, `current_user`, `current_schema()`, `inet_server_addr()`.

---

## 6. Actual Table Inventory

**Live Staging Inspection Status: `NOT RUN — BLOCKED`**  
Actual staging table count on `ep-shy-leaf-axbe5lhf` (`image optimazer`) cannot be assumed (`0`, `6`, `10`, or partial/other) until live read-only `information_schema.tables` inspection runs.

**Expected Application Tables Reference (for reconciliation comparison):**
- **Base Migrations (`prisma/migrations/` — 6 tables):** `Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings` (+ Prisma metadata `_prisma_migrations`)
- **Part 38 Additions (`prisma/schema.prisma` + Part 38 draft — 4 tables):** `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`
- **Part 42 Addition (Part 42 draft only; absent from `prisma/schema.prisma` — 1 table):** `BillingEvent`

---

## 7. Actual Column Inventory

**Live Staging Inspection Status: `NOT RUN — BLOCKED`**  
Live `information_schema.columns` data types, nullability, and defaults for `ep-shy-leaf-axbe5lhf` remain unverified.

**Expected Column Additions Beyond Checked-In Migrations (`prisma/migrations/`):**
- **Already in `prisma/schema.prisma` & `PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`:** Full columns of `ImageOptimization` (21 cols), `OptimizationSettings` (8 cols), `ImageAltTextHistory` (7 cols), and `Subscription` (13 cols).
- **Required at Worker Boot (`workerQueue.server.ts` & `PART_39_WORKER_MIGRATION_DRAFT.sql`, MISSING from `prisma/schema.prisma`):** On `OptimizationJob` -> `workerId` (`TEXT`), `leaseToken` (`TEXT`), `leaseExpiresAt` (`TIMESTAMP(3)`), `heartbeatAt` (`TIMESTAMP(3)`), `nextRunAt` (`TIMESTAMP(3)`), `maxRetries` (`INTEGER NOT NULL DEFAULT 3`), `lastErrorAt` (`TIMESTAMP(3)`).
- **Part 42 Draft Columns (`PART_42_BILLING_MIGRATION_DRAFT.sql`, MISSING from `prisma/schema.prisma` & unused by runtime Prisma calls):** On `Subscription` -> `pendingPlan` (`"PlanTier"`), `pendingShopifySubscriptionId` (`TEXT`), `shopifyEventUpdatedAt` (`TIMESTAMP(3)`), `lastSyncedAt` (`TIMESTAMP(3)`); plus all 10 columns of `BillingEvent` (`id`, `shopId`, `webhookDeliveryId`, `topic`, `shopifySubscriptionId`, `plan`, `status`, `eventOccurredAt`, `payloadSummary` JSONB, `createdAt`).

---

## 8. Enum Inventory

**Live Staging Inspection Status: `NOT RUN — BLOCKED`**  
Live `pg_type` / `pg_enum` query on `ep-shy-leaf-axbe5lhf` not executed.

**Expected Enum Definitions:**
- In `20260811154931_init`: `ImageStatus` (`PENDING`, `PROCESSING`, `OPTIMIZED`, `FAILED`), `JobStatus` (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED`).
- In `prisma/schema.prisma` & Part 38 draft (absent from `prisma/migrations/`):
  - `OptimizationRecordStatus` (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `RESTORED`, `SKIPPED`)
  - `PlanTier` (`FREE`, `PRO`, `GROWTH`)
  - `SubscriptionStatus` (`PENDING`, `ACTIVE`, `CANCELLED`, `EXPIRED`, `DECLINED`, `FROZEN`)

---

## 9. Index Inventory

**Live Staging Inspection Status: `NOT RUN — BLOCKED`**  
Live `pg_indexes` query on `ep-shy-leaf-axbe5lhf` not executed.

**Expected Index & Constraint Reconciliation Targets:**
- **Checked-In `prisma/migrations/` (22 PK/unique/indexes):** Covers base PKs & single-column/unique indexes across the 6 initial models.
- **Part 38 Draft (25 PK/unique/indexes beyond base SQL):**
  - Composite indexes on existing base tables (`Image` & `OptimizationJob`): `Image_shopId_status_idx`, `Image_shopId_createdAt_idx`, `OptimizationJob_shopId_status_idx`, `OptimizationJob_shopId_imageId_idx`, `OptimizationJob_shopId_createdAt_idx`, `OptimizationJob_shopId_completedAt_idx`
  - PKs, uniques, and indexes across the 4 new tables (including `ImageOptimization_shop_fileId_key`, `OptimizationSettings_shop_key`, `Subscription_shopId_key`, `Subscription_shopifySubscriptionId_key`).
- **Part 39 Draft (3 worker indexes on `OptimizationJob`, absent from `prisma/schema.prisma`):**
  - `OptimizationJob_status_nextRunAt_createdAt_idx`, `OptimizationJob_status_leaseExpiresAt_idx`, `OptimizationJob_workerId_status_idx`.
- **Part 42 Draft (4 constraints/indexes on `BillingEvent`, absent from `prisma/schema.prisma`):**
  - `BillingEvent_pkey`, `BillingEvent_webhookDeliveryId_key` (unique), `BillingEvent_shopId_createdAt_idx`, `BillingEvent_shopifySubscriptionId_idx`.

---

## 10. Foreign-Key Inventory

**Live Staging Inspection Status: `NOT RUN — BLOCKED`**  
Live `table_constraints` / `referential_constraints` inspection on `ep-shy-leaf-axbe5lhf` not executed.

**Expected Foreign Keys (`ON DELETE CASCADE`):**
- **Base `20260811154931_init` (7 FKs):** `Product_shopId_fkey`, `Image_shopId_fkey`, `Image_productId_fkey`, `OptimizationJob_shopId_fkey`, `OptimizationJob_productId_fkey`, `OptimizationJob_imageId_fkey`, `ShopSettings_shopId_fkey`.
- **Part 38 Draft (1 FK):** `Subscription_shopId_fkey` (`"Subscription"("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE`).
- **Part 42 Draft (1 FK):** `BillingEvent_shopId_fkey` (`"BillingEvent"("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE`).

---

## 11. Prisma Migration History

**Live Staging `_prisma_migrations` Inspection: `NOT RUN — BLOCKED`**  
Unknown whether `_prisma_migrations` exists in `ep-shy-leaf-axbe5lhf/image optimazer` or which rows it currently holds.

**Checked-In Repository Migration Folders (`prisma/migrations/`):**
1. `20260811154931_init` (defines initial `Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings` + `ImageStatus`, `JobStatus` + 7 FKs + 22 PK/unique/indexes)
2. `20260814162455_add_shopify_session_user_id` (adds `"Session"."userId" BIGINT`)
3. `migration_lock.toml` (`provider = "postgresql"`)

---

## 12. Comparison with Prisma Schema

| Source Object | In `prisma/migrations/`? | In `prisma/schema.prisma`? | Required at Runtime Now? | Reconciliation Status |
|---|---|---|---|---|
| 6 Base Tables + `Session.userId` | Yes | Yes | Yes | Checked in |
| `ImageOptimization`, `OptimizationRecordStatus` | No | Yes | Yes (`shopifyFileOptimizer.server.ts`, `queue.server.ts`, `analytics.server.ts`, `billing.server.ts`) | Covered by Part 38 draft |
| `OptimizationSettings` | No | Yes | GDPR cleanup (`webhooks.shop.redact.tsx`); `settings.server.ts` writes `ShopSettings` | Covered by Part 38 draft |
| `ImageAltTextHistory` | No | Yes | Yes (`api.alt-text.ts`, `webhooks.shop.redact.tsx`) | Covered by Part 38 draft |
| `Subscription`, `PlanTier`, `SubscriptionStatus` | No | Yes | Yes (`billing.server.ts`, `billingWebhook.server.ts`, webhooks, gates) | Covered by Part 38 draft |
| 6 Composite Indexes (`Image`, `OptimizationJob`) | No | Yes | Performance + schema parity | Covered by Part 38 draft |
| `OptimizationJob` Lease Cols + 3 Indexes (Part 39) | No | **NO** | **CRITICAL YES** (`PostgresWorkerQueueRepository.verifyLeaseSchema()` & raw CTE SQL refuse boot without all 7 cols) | Covered by Part 39 draft; **schema sync required** |
| `Subscription` Pending Cols + `BillingEvent` (Part 42) | No | **NO** | Not yet referenced in active Prisma queries (future cross-replica billing audit durability) | Covered by Part 42 draft; **schema sync required if adopted** |

---

## 13. Part 38 Reconciliation Findings (`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`)

- **Accuracy vs `prisma/schema.prisma`:** Matches all 4 missing tables, 3 missing enums, `Subscription_shopId_fkey`, and 25 PK/unique/indexes defined in `prisma/schema.prisma`.
- **SQL Safety & Duplicate Risks Found:**
  1. **`CREATE TABLE IF NOT EXISTS` masks pre-existing column drift:** If any of those 4 tables already exists on staging from an older schema push with missing/different columns, `CREATE TABLE IF NOT EXISTS` succeeds silently without adding missing columns.
  2. **Missing Enum-Value Addition Guard (`'SKIPPED'`):** `DO $$ CREATE TYPE "OptimizationRecordStatus" ... EXCEPTION WHEN duplicate_object THEN NULL; END $$;` silently ignores an existing enum lacking `'SKIPPED'`. If staging already holds a pre-Part-38 `OptimizationRecordStatus`, writes with `status: "SKIPPED"` will fail unless `ALTER TYPE "OptimizationRecordStatus" ADD VALUE IF NOT EXISTS 'SKIPPED';` is executed safely.
  3. **FK Duplicate Masking:** `EXCEPTION WHEN duplicate_object THEN NULL` on `Subscription_shopId_fkey` assumes any existing constraint named `Subscription_shopId_fkey` has matching `ON DELETE CASCADE` targets.

---

## 14. Part 39 Worker Migration Findings (`PART_39_WORKER_MIGRATION_DRAFT.sql`)

- **Accuracy vs [workerQueue.server.ts](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts):**
  - Matches all 7 required columns checked by `verifyLeaseSchema()` (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`) with exact types (`TEXT`, `TIMESTAMP(3)`, `INTEGER NOT NULL DEFAULT 3`) and all 3 polling/recovery indexes (`OptimizationJob_status_nextRunAt_createdAt_idx`, `OptimizationJob_status_leaseExpiresAt_idx`, `OptimizationJob_workerId_status_idx`).
- **Safety & Drift Findings:**
  1. **Schema Drift:** Neither the 7 columns nor the 3 indexes exist in `prisma/schema.prisma` yet. Converting the draft into `prisma/migrations/` without updating `model OptimizationJob` in `prisma/schema.prisma` leaves permanent Prisma drift.
  2. **Idempotent DDL Safety:** Uses `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`. Note `NOT NULL DEFAULT 3` on `maxRetries` is safe/fast on PostgreSQL 11+, though pre-existing `PROCESSING` rows will have `leaseExpiresAt = NULL` until `recoverExpiredLeases()` sweeps `orphanTimeoutMs`.
  3. **Shadow DB / Existing Table Assumption:** Requires `"OptimizationJob"` from Migration 1 (`init`) to exist first.

---

## 15. Part 42 Billing Migration Findings (`PART_42_BILLING_MIGRATION_DRAFT.sql`)

- **Accuracy & Runtime Status:**
  - Adds `"pendingPlan"`, `"pendingShopifySubscriptionId"`, `"shopifyEventUpdatedAt"`, `"lastSyncedAt"` to `"Subscription"`, creates `"BillingEvent"` with `"BillingEvent_webhookDeliveryId_key"`, two query indexes, and `"BillingEvent_shopId_fkey"` (`ON DELETE CASCADE`).
- **Safety & Drift Findings:**
  1. **Hard Dependency on Part 38:** Fails if applied before Part 38 creates `"PlanTier"`, `"Subscription"`, and (`init`) `"Shop"`.
  2. **Schema & Code Disconnect:** Neither the 4 `Subscription` columns nor `BillingEvent` exist in `prisma/schema.prisma`, and codebase search confirms `BillingEvent`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, and `Subscription.lastSyncedAt` are **not yet read or written** by `billingWebhook.server.ts` or `billing.server.ts` (`billingWebhook.server.ts` uses in-memory `billingWebhookDeliveryStore` + `updatedAt`). Promoting Part 42 requires syncing `prisma/schema.prisma` (`model BillingEvent`, `Subscription` fields, `Shop.billingEvents`).

---

## 16. Schema Drift Analysis

Four distinct drift layers exist between local codebase, checked-in migrations, SQL drafts, and the unverified staging DB:
1. **`prisma/migrations/` vs `prisma/schema.prisma`:** Checked-in migrations lack 4 tables, 3 enums, 1 FK, and 25 indexes defined in `prisma/schema.prisma`.
2. **`prisma/schema.prisma` vs `workerQueue.server.ts` + `PART_39`:** Worker raw SQL relies on 7 columns + 3 indexes omitted from `prisma/schema.prisma`.
3. **`prisma/schema.prisma` vs `PART_42`:** `PART_42` introduces columns/table omitted from `prisma/schema.prisma` and not yet wired into Prisma Client code.
4. **Repository vs Live Neon Staging (`ep-shy-leaf-axbe5lhf`):** Unknown until verified read-only (previously noted in Part 33/34 that `/image%20optimazer` vs `/neondb` could be empty `0` tables, `6` tables, or `10+` cloned tables).

---

## 17. Empty-Database Scenario (`Scenario A` — 0 Tables)

- **Strategy:** Replay `20260811154931_init` -> `20260814162455_add_shopify_session_user_id` -> reconciled Part 38 migration -> Part 39 worker migration -> Part 42 billing migration (with `prisma/schema.prisma` updated cleanly in lockstep before regenerating Prisma Client). Also confirms CI / fresh `prisma migrate dev` shadow database replay works cleanly from scratch.
- **Risks:** Applying Part 38–42 via ad-hoc SQL without `_prisma_migrations` tracking or without syncing `prisma/schema.prisma` will break subsequent `prisma migrate deploy` / Render `npm run setup`.
- **Required Verification:** Empty `information_schema.tables`, run `prisma migrate status`, verify target host `ep-shy-leaf-axbe5lhf` (not `ep-super-term-axa4tszu`).
- **Rollback/Snapshot:** Capture Neon branch restore point / snapshot on `br-bitter-cake-axgse5lt` before applying.
- **Owner Approval:** Required for generating versioned `prisma/migrations/` + running `prisma migrate deploy`.

---

## 18. Six-Table Scenario (`Scenario B` — Migrations 1 & 2 Applied)

- **Strategy:** Migrations 1 & 2 are already recorded in `_prisma_migrations`. Apply additive forward reconciliation migration (Part 38) -> Part 39 worker migration -> Part 42 billing migration (syncing `prisma/schema.prisma`), creating the missing 4/5 tables, 3 enums, FKs, 7 worker columns, 4 billing columns, and missing composite/worker/billing indexes.
- **Risks:** Base `OptimizationJob` rows already in `PROCESSING` will get `maxRetries = 3`, `leaseExpiresAt = NULL` (`orphanTimeoutMs` handles recovery cleanly); ensure Part 38 precedes Part 42.
- **Required Verification:** Confirm exact column/constraint match of the 6 existing tables + `_prisma_migrations` rows before applying additive migrations.
- **Rollback/Snapshot:** Pre-migration Neon branch snapshot on `br-bitter-cake-axgse5lt`.
- **Owner Approval:** Required prior to writing migrations and executing `prisma migrate deploy`.

---

## 19. Partially Migrated Scenario (`Scenario C` — Partial / Drifted Out-of-Band Objects)

- **Strategy:** Run live read-only inspection (`tables`, `columns`, `pg_enum`, `pg_indexes`, `constraints`, `_prisma_migrations`). Add pre-flight SQL assertions inside the forward reconciliation migration (`DO $$` verifying expected columns, PostgreSQL types/nullability, and `ALTER TYPE "OptimizationRecordStatus" ADD VALUE IF NOT EXISTS 'SKIPPED'`) before skipping existing tables/types, rather than trusting bare `CREATE TABLE IF NOT EXISTS`. Also handle whether `_prisma_migrations` lacks baseline `init` entries (`prisma migrate resolve --applied` only where verified identical).
- **Risks:** Highest silent-failure risk if a partial table lacks `'SKIPPED'` enum value, lacks a column added later, or has conflicting FK/unique constraints.
- **Required Verification:** Full column-by-column, enum-value, index, and FK diff between live `ep-shy-leaf-axbe5lhf` and target schema.
- **Rollback/Snapshot:** Mandatory Neon snapshot on `br-bitter-cake-axgse5lt`; any drifted table must stop cleanly (`RAISE EXCEPTION`) for owner decision rather than auto-dropping data.
- **Owner Approval:** Mandatory explicit review of live inspection diff before crafting SQL.

---

## 20. Fully Populated Scenario (`Scenario D` — Most or All Objects Already Exist via `db push` / Clone)

- **Strategy:** Verify 100% column, enum (including `'SKIPPED'`), constraint, FK, and index parity (including checking whether `OptimizationJob_shopId_imageId_idx` and Part 39 lease columns exist). Add idempotent missing indexes/columns cleanly via versioned forward migrations (with `DO $$` schema parity verification so migrations succeed cleanly without losing existing rows) and verify `prisma migrate status` reports zero pending migrations after deployment.
- **Risks:** Assuming parity without checking `OptimizationJob_shopId_imageId_idx`, Part 39 columns, or `OptimizationRecordStatus.'SKIPPED'`, or losing rows via destructive `db push --accept-data-loss` / `migrate reset` (strictly forbidden).
- **Required Verification:** Exact row-free catalog diff (`information_schema.columns`, `pg_enum`, `pg_indexes`, `referential_constraints`, `_prisma_migrations`).
- **Rollback/Snapshot:** Pre-migration Neon branch snapshot on `br-bitter-cake-axgse5lt`.
- **Owner Approval:** Required to baseline/mark or run idempotent forward reconciliation migration.

---

## 21. Migration Dependency Order

1. **Pre-requisite:** Read-only live inspection of `ep-shy-leaf-axbe5lhf` (`image optimazer`) + pre-migration Neon snapshot on `br-bitter-cake-axgse5lt`.
2. **Migration 1 (Existing):** `20260811154931_init` (6 base tables, `ImageStatus`, `JobStatus`, 7 FKs, 22 PK/unique/indexes).
3. **Migration 2 (Existing):** `20260814162455_add_shopify_session_user_id` (`Session.userId`).
4. **Migration 3 (Reconciliation — Part 38 refined):** `OptimizationRecordStatus` (with `'SKIPPED'` guard), `PlanTier`, `SubscriptionStatus`, `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`, `Subscription_shopId_fkey`, and 25 PK/unique/composite indexes (with column/enum parity assertions).
5. **Migration 4 (Worker Lease — Part 39):** 7 `OptimizationJob` columns (`workerId`..`lastErrorAt`) + 3 worker indexes *(paired with adding those 7 fields + 3 indexes to `prisma/schema.prisma`)*.
6. **Migration 5 (Billing Durability — Part 42):** 4 `Subscription` columns + `BillingEvent` table + 4 constraints/indexes + `BillingEvent_shopId_fkey` *(strictly after Migration 3; paired with adding `BillingEvent` + fields to `prisma/schema.prisma` if adopted)*.
7. **Post-migration:** `npx prisma generate`, `node scripts/ensure-prisma-commonjs.cjs`, and verify `npx prisma migrate status` + worker `verifyStartupPreflight()`.

---

## 22. Migration Risks

1. **Silent Schema Drift via `CREATE TABLE IF NOT EXISTS`:** Masked column/type/enum-label differences on pre-populated staging DBs unless verified against `information_schema` and `pg_enum`.
2. **Missing `'SKIPPED'` Enum Value Crash at Runtime:** Older `OptimizationRecordStatus` enum without `'SKIPPED'` causes runtime upload/queue skip crashes.
3. **Missing Part 39 Lease Columns Crash Worker Boot:** Render worker service refuses polling (`SCHEMA_MIGRATION_REQUIRED`) if Migration 4 has not run before worker boot.
4. **Out-of-Sync `prisma/schema.prisma`:** Applying Part 39/42 SQL without updating `prisma/schema.prisma` breaks Prisma schema symmetry (`prisma migrate dev` / `prisma validate` vs live SQL).
5. **Local `.env` Override Hazard (`shopify.server.ts:5-6`):** Even if staging vars exist in PowerShell, `shopify.server.ts` runs `dotenv.config(..., { override: true })` against `.env` locally; CLI migration/inspection commands must point explicitly via `STAGING_*` or Render secret env without falling back to `.env`.
6. **Forward-Only PostgreSQL DDL Rollback:** Failed partial multi-statement migrations without `DO $$` / transaction boundaries or without a pre-migration Neon snapshot complicate recovery.

---

## 23. Backup and Recovery Checklist (Owner Pre-Migration Gate)

Before executing any future migration on staging:
- [ ] **1. Confirm Neon Branch:** Verify exact Neon project `quiet-math-77307046` and branch `staging` (`br-bitter-cake-axgse5lt`, endpoint `ep-shy-leaf-axbe5lhf`).
- [ ] **2. Confirm Database Name:** Confirm target database path is `/image%20optimazer` (`image optimazer`) and NOT baseline `ep-super-term-axa4tszu` (`neondb`).
- [ ] **3. Create Pre-Migration Snapshot / Restore Point:** Create a manual recovery branch or Neon point-in-time snapshot on `br-bitter-cake-axgse5lt` immediately prior to migration execution.
- [ ] **4. Confirm Isolation:** Double-check snapshot originates from `br-bitter-cake-axgse5lt` (staging), never from protected baseline `main` (`ep-super-term-axa4tszu`).
- [ ] **5. Verify Restoration Procedure:** Confirm Neon branch-restore / timeline rollback steps work cleanly in Neon Console.
- [ ] **6. Obtain Owner Approval:** Record explicit owner sign-off before converting SQL drafts into `prisma/migrations/` or executing `prisma migrate deploy`.

---

## 24. Recommended Next Action

1. **Owner Sets Valid Temporary Staging Variables in PowerShell** (using Neon Console Copy button on branch `br-bitter-cake-axgse5lt` / `image optimazer` — never pasted into chat/files/Git):
   ```powershell
   [Environment]::SetEnvironmentVariable("STAGING_DATABASE_URL", (Get-Clipboard).Trim(), "User") # must contain ep-shy-leaf-axbe5lhf-pooler and /image%20optimazer
   [Environment]::SetEnvironmentVariable("STAGING_DIRECT_URL", (Get-Clipboard).Trim(), "User")   # must contain ep-shy-leaf-axbe5lhf (no -pooler) and /image%20optimazer
   Set-Clipboard -Value $null
   ```
   Verify sanitized hosts only (`is_staging=True`, `is_baseline=False`), restart shell/host so `Process` scope inherits them, and re-run read-only staging SQL inspection to observe the actual tables/columns/enums/indexes/`_prisma_migrations` rows before finalizing `prisma/schema.prisma` and versioned `prisma/migrations/`.

---

## 25. Tests and Verification Performed

All non-destructive static checks and isolated suites passed cleanly (`exit 0`); no database-mutating tests (`npm test`) and no live SQL queries ran:

| Command | Exit Code | Observed Result |
|---|---|---|
| `npm run typecheck` | `0` | `react-router typegen && tsc --noEmit` — 0 errors |
| `npm run lint` | `0` | ESLint clean — 0 errors, 0 warnings |
| `npx --no-install prisma validate` | `0` | `The schema at prisma\schema.prisma is valid 🚀` |
| `npx tsx scripts/verify-staging-config.ts` | `0` | `Summary: 4 passed, 3 owner/deployment blocker(s)` |
| `npx tsx scripts/test-part38-backend-remediation.ts` | `0` | `PART 38 SUMMARY: 44 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part39-worker.ts` | `0` | `PART 39 SUMMARY: 37 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part42-billing-integrity.ts` | `0` | `ALL PART 42 BILLING INTEGRITY CHECKS PASSED (11/11)` |
| `npx tsx scripts/test-part44-staging-gate.ts` | `0` | `ALL PART 44 STAGING GATE TESTS PASSED (3/3)` |

---

## 26. Explicit Statement of Unverified Information & Final Safety Confirmation

### Unverified Information (Not Run — Blocked by Missing Valid Staging Credentials)
- Live Neon staging database identity (`current_database()`, `current_user`, `current_schema()`, `inet_server_addr()`, read-only transaction behavior).
- Actual public schema tables, table count (`0`, `6`, `10`, or other), column definitions/defaults/nullability, PostgreSQL enum values, indexes, foreign keys, and `_prisma_migrations` history on `ep-shy-leaf-axbe5lhf` (`image optimazer`).

### Final Safety Confirmation
- **Protected baseline database accessed?** No (`verified: ep-super-term-axa4tszu` untouched).
- **Production database accessed?** No (verified: zero production DB connections).
- **Database writes performed?** No (`INSERT`/`UPDATE`/`DELETE`/`DROP`/`ALTER`/`CREATE`/`TRUNCATE` not run).
- **Migrations applied?** No (`migrate deploy`/`reset`/`push`/`dev` not run).
- **Schema or migration files changed?** No (`prisma/schema.prisma`, `prisma/migrations/`, and SQL drafts untouched).
- **`.env` modified or secrets exposed?** No (`.env` never opened/modified; zero passwords/URLs printed).
- **Render / Shopify / Billing / Git commit/push performed?** No (none executed).
