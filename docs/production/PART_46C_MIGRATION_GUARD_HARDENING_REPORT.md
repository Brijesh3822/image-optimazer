# Part 46C — Migration Guard Hardening & Staging Deployment Runbook Report

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop`  
**Final Status:** **`PASS — MIGRATION GUARDS HARDENED AND RUNBOOK READY`**

---

## 1. Executive Summary

Addressed every verification gap raised in [`PART_46B_FINAL_MIGRATION_SAFETY_AUDIT.md`](file:///d:/project/image-optimazer/docs/production/PART_46B_FINAL_MIGRATION_SAFETY_AUDIT.md) across Migrations A, B, and C (`prisma/migrations/2026120212*`), reviewed Render deployment ordering without modifying `render.yaml` or application logic, authored the owner-controlled staging runbook in [`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md), and validated all schema, build, and static SQL checks strictly offline.

---

## 2. Files Modified or Created

| File | Action | Summary |
|---|---|---|
| [`prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql) | Modified | Hardened Section 5 `DO $$` parity verification for enums, all 49 Part 38 table columns/types/nullability/defaults, all 25 indexes/PKs/uniques with exact ordered `pg_index`/`pg_attribute` definitions (including `OptimizationJob_shopId_imageId_idx`), and `Subscription_shopId_fkey` columns + `CASCADE` actions. |
| [`prisma/migrations/20261202120100_add_part39_worker_lease_queue/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120100_add_part39_worker_lease_queue/migration.sql) | Modified | Hardened Section 3 `DO $$` guard for all 7 lease columns, PG types, nullability, `maxRetries` default `3` (`NONE` default on remaining 6), and exact ordered columns for all 3 composite worker indexes. |
| [`prisma/migrations/20261202120200_add_part42_billing_events_and_pending_fields/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120200_add_part42_billing_events_and_pending_fields/migration.sql) | Modified | Hardened Section 5 `DO $$` guard for all 4 `Subscription` columns, all 10 `BillingEvent` columns + defaults (`createdAt` = `CURRENT_TIMESTAMP`, others `NONE`), `BillingEvent_pkey`, `BillingEvent_webhookDeliveryId_key`, both secondary indexes with exact column definitions, and `BillingEvent_shopId_fkey` (`shopId -> Shop.id`, `ON DELETE CASCADE`, `ON UPDATE CASCADE`). |
| [`docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) | Created | Step-by-step owner staging deployment runbook (pre-deploy checks, Neon branch/db/rotation, snapshot, worker suspend, transient env migration steps, post-migration verification, startup sequence, health checks, stop conditions, and recovery). |
| [`docs/production/PART_46C_MIGRATION_GUARD_HARDENING_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_MIGRATION_GUARD_HARDENING_REPORT.md) | Created | This Part 46C hardening, deployment-order review, and validation report. |

*(Preserved untouched: [`20260811154931_init`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql), [`20260814162455_add_shopify_session_user_id`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql), [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma), [`render.yaml`](file:///d:/project/image-optimazer/render.yaml), `package.json`, `app/*`, `.env`, and SQL draft files.)*

---

## 3. Migration Verification Hardening Summary

### A. Migration A (`20261202120000` — Part 38 Reconciliation)
- **Enums:** Asserts all 15 `(enum_name, enum_val)` pairs across `OptimizationRecordStatus` (including `'SKIPPED'`), `PlanTier`, and `SubscriptionStatus` in `current_schema()`.
- **Columns, Types, Nullability & Defaults:** Verifies all `49` columns across `ImageOptimization` (`21`), `OptimizationSettings` (`8`), `ImageAltTextHistory` (`7`), and `Subscription` (`13`) including `c.udt_name`, `c.is_nullable`, and normalized `c.column_default` (`COMPLETED`, `CURRENT_TIMESTAMP`, `'webp'`, `80`, `true`, `'MANUAL'`, `'FREE'`, `'ACTIVE'`, `'EVERY_30_DAYS'`, `0.0`, `'USD'`, and `NULL` where expected). Numeric default parsing (`INT`, `NUM_ZERO`) uses inner `CASE WHEN ... ~ ...` guards so PostgreSQL query planner reordering cannot throw cast errors before raising explicit parity errors.
- **All 25 Part 38 Indexes, PKs & Uniques (Column Definition & Order Verified):** Queries `pg_index` + `pg_class` + `pg_am` + `pg_attribute` (`unnest(ix.indkey::int2[]) WITH ORDINALITY`) checking `indisvalid`, `indisready`, `amname = 'btree'`, `indisunique`, `indisprimary`, `indpred IS NULL`, `indexprs IS NULL`, `indnkeyatts`, ascending option flags (`indoption = 0`), and ordered `string_agg(attname, ',')` across all 25 objects—including **`OptimizationJob_shopId_imageId_idx`** (`table='OptimizationJob'`, `unique=FALSE`, `pk=FALSE`, `cols='shopId,imageId'`). An index name matching on wrong columns, reversed column order, partial predicate, or wrong uniqueness immediately fails the migration cleanly.
- **Foreign Key:** Verifies `Subscription_shopId_fkey` has `conkey = 'shopId'`, referenced `Shop(confkey = 'id')`, `confdeltype = 'c'` (`ON DELETE CASCADE`), and `confupdtype = 'c'` (`ON UPDATE CASCADE`).
- **Policy on Extra Objects (Explicitly Documented):** Unrelated extra objects and forward-additive `Subscription` Part 42 columns (`pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, `lastSyncedAt`) are intentionally not rejected by Migration A so re-entrancy against partially upgraded databases remains safe while enforcing every required Part 38 contract.

### B. Migration B (`20261202120100` — Part 39 Worker Queue)
- Asserts all `7` `OptimizationJob` columns (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`) with exact PG types, nullability, `maxRetries` default `3` (planner-safe inner `CASE`), and `NONE` default on the other 6 columns.
- Asserts all `3` worker indexes (`OptimizationJob_status_nextRunAt_createdAt_idx`, `OptimizationJob_status_leaseExpiresAt_idx`, `OptimizationJob_workerId_status_idx`) with exact `pg_index`/`pg_attribute` ordered column signatures (`'status,nextRunAt,createdAt'`, `'status,leaseExpiresAt'`, `'workerId,status'`).

### C. Migration C (`20261202120200` — Part 42 Billing Audit)
- Asserts all `4` nullable `Subscription` columns (`NONE` default) and all `10` `BillingEvent` columns (exact types, nullability, `createdAt` = `CURRENT_TIMESTAMP`, remaining `9` = `NONE` default).
- Asserts `BillingEvent_pkey` (`unique=TRUE, pk=TRUE, cols='id'`), `BillingEvent_webhookDeliveryId_key` (`unique=TRUE, pk=FALSE, cols='webhookDeliveryId'`), `BillingEvent_shopId_createdAt_idx` (`cols='shopId,createdAt'`), and `BillingEvent_shopifySubscriptionId_idx` (`cols='shopifySubscriptionId'`).
- Asserts `BillingEvent_shopId_fkey` (`shopId -> Shop.id`, `ON DELETE CASCADE`, `ON UPDATE CASCADE`).

---

## 4. Render Deployment Order Findings ([`render.yaml`](file:///d:/project/image-optimazer/render.yaml))

Inspected [`render.yaml`](file:///d:/project/image-optimazer/render.yaml), [`package.json`](file:///d:/project/image-optimazer/package.json), [`scripts/`](file:///d:/project/image-optimazer/scripts/verify-staging-config.ts), [`optimization.worker.ts`](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts), [`workerRunner.server.ts`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts), and [`health.ts`](file:///d:/project/image-optimazer/app/routes/health.ts):
- Render currently deploys `shopify-image-optimizer-staging` (`startCommand: npm run setup && npm run start`) and `shopify-image-optimizer-worker-staging` (`startCommand: npm run worker:start`) concurrently with **no service-level dependency ordering**.
- Because the updated `app/generated/prisma` Client implicitly selects new `OptimizationJob` and `Subscription` columns in web/webhook ORM queries lacking explicit `select:`, deploying or starting new web/worker instances before `prisma migrate deploy` finishes would raise Prisma `P2022` (web) or `SCHEMA_MIGRATION_REQUIRED` (worker).
- **Mitigation Delivered:** [`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) enforces: suspend worker -> pause new web deploys -> Neon snapshot -> apply & verify migrations against `staging` `neondb` -> deploy/verify web `/health` -> resume/deploy worker -> verify worker startup logs. Future optional `render.yaml` `preDeployCommand` migration hardening is documented separately for owner approval.

---

## 5. Offline Validation Results (Zero Database Connections)

All database-independent checks executed **after** finalizing Migrations A–C and exited `0`:

| Check / Command | Exit Code | Actual Observed Result |
|---|---|---|
| Migration naming, SQL file presence, unsafe-TX & `DO $$` balance | `0` | All `5` dirs valid (`validName=True`, `hasSql=True`, `unsafeTx=False`, `DO` balanced: `0/0`, `0/0`, `5/5`, `1/1`, `2/2`) |
| `npx --no-install prisma validate` | `0` | `The schema at prisma\schema.prisma is valid 🚀` |
| `npx --no-install prisma generate` | `0` | `Generated Prisma Client (v6.19.3) to .\app\generated\prisma in 465ms` (`ensure-prisma-commonjs.cjs` preserved CJS) |
| `npm run typecheck` | `0` | `react-router typegen && tsc --noEmit` passed (`0` errors) |
| `npm run lint` | `0` | ESLint passed (`0` errors) |
| `npm run build` | `0` | Client (`393` modules), SSR (`92` modules -> `build/server/index.js 839.12 kB`, `2.83s`), Worker (`build\worker\optimization.worker.mjs 463.1kb`, `725ms`) |
| `npx tsx scripts/verify-staging-config.ts` | `0` | `PASS [prisma-migrations] Checked-in migrations: 5` (`5 passed, 2 owner/deployment blocker(s)`) |
| Full static AST/DDL parity vs `prisma migrate diff --from-empty --to-schema-datamodel` | `0` | `PARITY: enums=5/5 pks=11/11 cols=166/166 fks=9/9 idxs=43/43 nonEmptyDiffs=0` |

---

## 6. Safety Attestation & Next Step

- **Zero Neon / PostgreSQL connections executed** (`prisma migrate deploy`, `migrate dev`, `db push`, and shadow DB were never invoked).
- **`.env`, `DATABASE_URL`, `DIRECT_URL`, baseline (`ep-super-term-axa4tszu`), and production were never accessed or modified** (note: Prisma CLI and React Router/Vite load `.env` implicitly at startup during offline validation/bundling without connecting to any DB).
- **`render.yaml`, Render services, and Shopify billing/webhook configs were untouched.**
- **Stopped pending explicit owner approval** to execute [`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md).
