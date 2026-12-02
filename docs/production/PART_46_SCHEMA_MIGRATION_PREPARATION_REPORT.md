# Part 46 — Prisma Schema Reconciliation & Staging Migration Preparation Report

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop`  
**Final Status:** **`PASS — MIGRATION FILES PREPARED AND LOCALLY VALIDATED`**

---

## 1. Executive Summary

Based on verified live read-only findings from [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) (`staging` branch `br-bitter-cake-axgse5lt` / database `neondb`), Part 46 updated [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma) cleanly with Part 39 worker lease fields/indexes and Part 42 billing fields/`BillingEvent`, regenerated the Prisma Client locally (`v6.19.3`), created **three ordered versioned migrations** after the two existing migrations, and verified all schema, TypeScript, ESLint, worker, billing, and production bundle checks strictly offline without touching any database or `.env`.

---

## 2. Files Inspected (Task 1)

- [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma)
- [`prisma/migrations/20260811154931_init/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql) and [`prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql)
- [`docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql)
- [`docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql)
- [`docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql)
- [`docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md)
- [`app/services/workerQueue.server.ts`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts) (lease schema preflight & raw CTE SQL queries)
- [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts)
- [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts), [`app/services/plans.server.ts`](file:///d:/project/image-optimazer/app/services/plans.server.ts), and [`app/types/billing.ts`](file:///d:/project/image-optimazer/app/types/billing.ts)

---

## 3. Files Created or Modified

| File / Directory | Action | Purpose |
|---|---|---|
| [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma) | Modified | Added Part 39 worker lease fields/indexes (`OptimizationJob`), Part 42 pending/sync fields (`Subscription`), `BillingEvent` model, and `Shop.billingEvents`. |
| `app/generated/prisma/*` (`edge.js`, `index-browser.js`, `index.d.ts`, `index.js`, `package.json`, `schema.prisma`, `wasm.js`) | Regenerated (`prisma generate` + `postgenerate`) | Updated Prisma Client v6.19.3 runtime + TypeScript definitions with `"type": "commonjs"` preserved. |
| [`prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql) | Created | Migration A — Part 38 reconciliation with enum/table/FK/index parity verification & missing `OptimizationJob_shopId_imageId_idx`. |
| [`prisma/migrations/20261202120100_add_part39_worker_lease_queue/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120100_add_part39_worker_lease_queue/migration.sql) | Created | Migration B — Part 39 worker lease columns (`workerId`..`lastErrorAt`) and 3 queue indexes on `OptimizationJob`. |
| [`prisma/migrations/20261202120200_add_part42_billing_events_and_pending_fields/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120200_add_part42_billing_events_and_pending_fields/migration.sql) | Created | Migration C — Part 42 `Subscription` columns (`pendingPlan`..`lastSyncedAt`), `BillingEvent` table, indexes, and `CASCADE` FK. |
| [`docs/production/PART_46_SCHEMA_MIGRATION_PREPARATION_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_46_SCHEMA_MIGRATION_PREPARATION_REPORT.md) | Created | This preparation, safety review, and local validation report. |

*(Existing migrations `20260811154931_init` and `20260814162455_add_shopify_session_user_id`, `.env`, SQL drafts in `docs/production/`, and application runtime files were preserved untouched.)*

---

## 4. Exact Prisma Schema Changes ([`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma))

1. **`model Shop`:** Added inverse relation `billingEvents BillingEvent[]`.
2. **`model OptimizationJob` (Part 39):**
   - Fields added matching `workerQueue.server.ts` (`REQUIRED_WORKER_LEASE_COLUMNS`) and `PART_39_WORKER_MIGRATION_DRAFT.sql`:
     - `workerId String?`
     - `leaseToken String?`
     - `leaseExpiresAt DateTime?`
     - `heartbeatAt DateTime?`
     - `nextRunAt DateTime?`
     - `maxRetries Int @default(3)`
     - `lastErrorAt DateTime?`
   - Indexes added:
     - `@@index([status, nextRunAt, createdAt])`
     - `@@index([status, leaseExpiresAt])`
     - `@@index([workerId, status])`
3. **`model Subscription` (Part 42):**
   - Fields added matching `PART_42_BILLING_MIGRATION_DRAFT.sql`:
     - `pendingPlan PlanTier?`
     - `pendingShopifySubscriptionId String?`
     - `shopifyEventUpdatedAt DateTime?`
     - `lastSyncedAt DateTime?`
4. **`model BillingEvent` (Part 42):**
   - Added model with:
     - `id String @id @default(cuid())`
     - `shopId String` + `shop Shop @relation(fields: [shopId], references: [id], onDelete: Cascade)`
     - `webhookDeliveryId String? @unique`
     - `topic String`
     - `shopifySubscriptionId String?`
     - `plan PlanTier?`
     - `status String`
     - `eventOccurredAt DateTime?`
     - `payloadSummary Json?`
     - `createdAt DateTime @default(now())`
     - `@@index([shopId, createdAt])`
     - `@@index([shopifySubscriptionId])`

---

## 5. Migration Names & Execution Order

Lexicographical execution order verified inside [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql):

1. `20260811154931_init` *(existing — applied on `staging`)*
2. `20260814162455_add_shopify_session_user_id` *(existing — applied on `staging`)*
3. `20261202120000_reconcile_part38_models_enums_and_indexes` *(Migration A — Part 38)*
4. `20261202120100_add_part39_worker_lease_queue` *(Migration B — Part 39)*
5. `20261202120200_add_part42_billing_events_and_pending_fields` *(Migration C — Part 42)*

---

## 6. Migration Safety Review (Task 4)

### Why Raw Drafts Were Improved Instead of Blindly Copied
- `PART_38_RECONCILIATION_MIGRATION_DRAFT.sql` previously relied on `CREATE TABLE IF NOT EXISTS` and `EXCEPTION WHEN duplicate_object THEN NULL`, which would silently mask partial table/column drift or a pre-existing `OptimizationRecordStatus` enum missing `'SKIPPED'` (and hardcoding `'SKIPPED'` inside initial `CREATE TYPE` wouldn't add it if the type pre-existed with 5 values).
- Part 46 added:
  - Explicit `ALTER TYPE "OptimizationRecordStatus" ADD VALUE IF NOT EXISTS 'SKIPPED';` (preserving existing values cleanly without referencing `'SKIPPED'` as a column default in the same transaction),
  - Portable `current_schema()` `DO $$` parity verification blocks across all 3 migrations validating enum values (`pg_enum`), exact column `udt_name` + `is_nullable` (`information_schema.columns`), expected indexes (`pg_indexes`), and `ON DELETE CASCADE` FKs (`pg_constraint.confdeltype = 'c'`), failing fast via `RAISE EXCEPTION` if any existing object drifts!

### Migration A — `20261202120000_reconcile_part38_models_enums_and_indexes`
- **Objects Created / Verified:** Enums (`OptimizationRecordStatus` + `'SKIPPED'`, `PlanTier`, `SubscriptionStatus`), tables (`ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`), `Subscription_shopId_fkey` (`CASCADE`), 25 PK/unique/composite indexes including missing **`OptimizationJob_shopId_imageId_idx`**, plus parity assertions.
- **Existing Data Impact:** Zero row modifications or table drops/recreates (`CREATE TABLE IF NOT EXISTS` skips existing populated tables on `staging` `neondb`; existing data preserved 100%).
- **Idempotency:** Safe to execute both on fresh empty/shadow DBs (after Migrations 1–2) and on out-of-band populated `staging` `neondb`.
- **FK Dependencies:** Depends on `"Shop"("id")` and base `"Image"` / `"OptimizationJob"` from Migration 1 (`20260811154931_init`).
- **Index & Locking Behavior:** `CREATE INDEX IF NOT EXISTS "OptimizationJob_shopId_imageId_idx"` runs inside Prisma's transactional migration wrapper (`CREATE INDEX CONCURRENTLY` is disallowed inside transactions by PostgreSQL), holding a brief `SHARE` lock on `"OptimizationJob"` during index creation (reads allowed, concurrent writes wait until index finishes; sub-second at staging volume).
- **Assumptions Requiring Owner Verification:** `staging` `neondb` remains consistent with `PART_45_STAGING_DATABASE_LIVE_INSPECTION.md` and a Neon branch snapshot is taken prior to running `prisma migrate deploy`.

### Migration B — `20261202120100_add_part39_worker_lease_queue`
- **Objects Created / Changed:** `ALTER TABLE "OptimizationJob"` adding `workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries` (`INTEGER NOT NULL DEFAULT 3`), `lastErrorAt`; composite indexes `OptimizationJob_status_nextRunAt_createdAt_idx`, `OptimizationJob_status_leaseExpiresAt_idx`, `OptimizationJob_workerId_status_idx`; parity verification block.
- **Existing Data Impact:** Existing `OptimizationJob` rows remain intact (`6` nullable cols = `NULL`; `maxRetries = 3` via PostgreSQL 11+ metadata-only `DEFAULT 3` catalog change on PostgreSQL 18.7, no table rewrite).
- **Idempotency:** Fully idempotent (`ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, plus `DO $$` verification).
- **FK Dependencies:** Targets `"OptimizationJob"` (Migration 1), ordered after Migration A so `OptimizationJob_shopId_imageId_idx` and worker indexes land cleanly before worker boot.
- **Index & Locking Behavior:** `ALTER TABLE ... ADD COLUMN` acquires a brief `ACCESS EXCLUSIVE` metadata lock; creating 3 btree indexes acquires a brief `SHARE` lock on `"OptimizationJob"`. Stop/deploy worker after migration so worker `verifyStartupPreflight()` succeeds immediately without transitional race errors.
- **Assumptions:** Web routes/worker processes targeting `"OptimizationJob"` already tolerate nullable lease columns (`queue.server.ts` / `workerQueue.server.ts`).

### Migration C — `20261202120200_add_part42_billing_events_and_pending_fields`
- **Objects Created / Changed:** Adds nullable `pendingPlan` (`"PlanTier"`), `pendingShopifySubscriptionId` (`TEXT`), `shopifyEventUpdatedAt` (`TIMESTAMP(3)`), `lastSyncedAt` (`TIMESTAMP(3)`) to `"Subscription"`; creates `"BillingEvent"` + `BillingEvent_pkey`, `BillingEvent_webhookDeliveryId_key`, `BillingEvent_shopId_createdAt_idx`, `BillingEvent_shopifySubscriptionId_idx`, and `BillingEvent_shopId_fkey` (`ON DELETE CASCADE`); parity verification block.
- **Existing Data Impact:** Zero row loss (`Subscription` columns are nullable, existing subscriptions remain `NULL` for pending/sync metadata).
- **Idempotency:** Fully idempotent (`ADD COLUMN IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, `CREATE ... INDEX IF NOT EXISTS`, duplicate-safe `DO $$` FK block, plus `DO $$` verification).
- **FK Dependencies:** Hard dependency on Migration A (`"PlanTier"` enum & `"Subscription"` table) and Migration 1 (`"Shop"` table).
- **Index & Locking Behavior:** Instant metadata lock on `"Subscription"`, new table creation on `"BillingEvent"` has zero lock impact on active traffic. Note that runtime TypeScript code in [`billingWebhook.server.ts`](file:///d:/project/image-optimazer/app/services/billingWebhook.server.ts) / `billing.server.ts` compiles cleanly with these optional fields while still keeping existing runtime paths intact until future wiring.
- **Assumptions:** GDPR `shop/redact` deletes `Shop` rows (`CASCADE` cleans `BillingEvent` automatically via `BillingEvent_shopId_fkey`).

---

## 7. Local Validation Commands & Actual Results (Task 5 — Zero DB Connections)

All database-independent validations executed **after** the schema/migration updates and exited `0`:

| Command | Exit Code | Actual Observed Result |
|---|---|---|
| `npx --no-install prisma validate` | `0` | `The schema at prisma\schema.prisma is valid 🚀` |
| `npx --no-install prisma generate` | `0` | `Generated Prisma Client (v6.19.3) to .\app\generated\prisma in 656ms` (with `ensure-prisma-commonjs.cjs`) |
| Migration directory naming & SQL check | `0` | All `5` directories match `^\d{14}_[a-z0-9_]+$` in ascending timestamp order and contain `migration.sql` |
| `npm run typecheck` | `0` | `react-router typegen && tsc --noEmit` — `0` errors |
| `npm run lint` | `0` | ESLint clean — `0` errors, `0` warnings |
| `npx tsx scripts/verify-staging-config.ts` | `0` | `PASS [prisma-migrations] Checked-in migrations: 5` (`5 passed, 2 owner/deployment blocker(s)`) |
| `npx tsx scripts/test-part39-worker.ts` | `0` | `PART 39 SUMMARY: 37 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part42-billing-integrity.ts` | `0` | `ALL PART 42 BILLING INTEGRITY CHECKS PASSED (11/11)` |
| `npm run build` *(client + SSR + `build:worker`)* | `0` | Client (`393` modules, `7.17s`), SSR (`92` modules -> `build/server/index.js 839.12 kB`, `2.65s`), Worker (`build\worker\optimization.worker.mjs 463.1kb`, `713ms`) |

---

## 8. Remaining Concerns & Unresolved Assumptions

1. **Migrations Are Not Yet Applied to Live Neon Staging:** `prisma migrate deploy` has **not** run against `ep-shy-leaf-axbe5lhf` (`neondb`); transactional execution of the 3 new `migration.sql` scripts on PostgreSQL 18.7 remains unexecuted until owner review and approval.
2. **Pre-Migration Backup Required:** Owner must create a Neon restore snapshot/child branch on `br-bitter-cake-axgse5lt` before running `prisma migrate deploy`.
3. **Render & Staging Environment Naming:** Remember to point Render staging `DATABASE_URL` and `DIRECT_URL` at **`neondb`** (never `/image%20optimazer`) and rotate `neondb_owner` password in Neon Console before finalizing Render setup.
4. **Runtime Wiring of Part 42 Durable Fields:** `BillingEvent` and `Subscription.pendingPlan` / `pendingShopifySubscriptionId` / `shopifyEventUpdatedAt` / `lastSyncedAt` are now in the database schema and Prisma Client types cleanly without breaking current logic, while cross-replica persistence writes to `BillingEvent` remain ready for optional follow-up wiring.

---

## 9. Safety Attestation (Task 6)

- **Any database connection or query performed in Part 46?** **No** (zero live DB connections; zero `migrate deploy`, `migrate dev`, `db push`, or `migrate reset` commands run).
- **`.env` read or modified?** **No** (`.env`, baseline `ep-super-term-axa4tszu`, and production were untouched).
- **Existing migrations, drafts, or Render/Shopify/billing configs modified?** **No** (Migrations 1 & 2, draft SQLs, `.toml`, `render.yaml`, and billing settings untouched).
- **Part 46 Stopped Cleanly Before Staging Apply:** Awaiting owner review and explicit approval before applying migrations to Neon `staging`.
