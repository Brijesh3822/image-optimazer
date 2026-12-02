# Part 46H — Staging Live Inspection Review & Migration Readiness Decision

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop` (`37dceab`, synced with `origin/develop`)  
**Review Date (UTC):** `2026-12-02`  
**Live Inspection Source:** [`docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) (`2026-12-02T08:54:17.429Z`)

---

## Final Status

**`READY FOR OWNER-CONTROLLED MIGRATION`**

*(Technical verdict: All schema, live database inspection, atomic migration SQL, and Part 46E fail-closed preflight checks verified clean with **zero code or SQL blockers** and **zero schema drift** (`0` mismatches). Readiness applies specifically to executing the owner-controlled workflow in [`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md), which gates `prisma migrate deploy` behind owner verification of Neon backup branch `staging-backup-before-migrations`, Render worker suspension, live `prisma migrate status`, and manual `DEPLOY` confirmation.)*

---

## 1. Confirmed Facts From Live Read-Only Inspection

Verified directly in [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) (`2026-12-02T08:54:17.429Z`, PostgreSQL `18.7`, schema `public`, role `neondb_owner`):

| Required Check | Verified Value in Live Report | Status |
|---|---|---|
| Staging database (`current_database()`) | `neondb` | **CONFIRMED** |
| Direct host (`STAGING_DIRECT_URL`) | `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech` (`pooler=false`, `baseline=false`) *(pooled: `ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech`)* | **CONFIRMED** |
| Transaction read-only mode | `transaction_read_only='on'` | **CONFIRMED** |
| Explicit rollback completed | `rolled_back=true` | **CONFIRMED** |
| Historical migrations applied | Strictly `2` rows: `20260811154931_init` and `20260814162455_add_shopify_session_user_id` (`applied_steps_count=1`, valid `finished_at`) | **CONFIRMED** |
| Incomplete, failed, or rolled-back migrations | None (`rolled_back_at = —`, `Has Logs = No`, both `finished_at` non-null) | **CONFIRMED** |
| Part 39 worker columns | Missing (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`) + missing 3 worker indexes | **CONFIRMED** |
| Part 42 billing table & Subscription columns | Missing (`BillingEvent` absent; missing `pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, `lastSyncedAt` on `Subscription`) | **CONFIRMED** |

Additional Part 38 baseline confirmation: all 10 existing application tables, all 5 enum types (`ImageStatus`, `JobStatus`, `OptimizationRecordStatus` including `'SKIPPED'`, `PlanTier`, `SubscriptionStatus`), all 8 existing `CASCADE` foreign keys, and 46 application indexes (`47` total including `_prisma_migrations_pkey`) are present, missing only `OptimizationJob_shopId_imageId_idx` (Section 5, [lines 66–73](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md#L66-L73)).

---

## 2. Live Findings vs Migrations A, B, and C (Part 46)

Cross-checked every row of [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) programmatically against [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma) and Migrations 1–5 (`prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script`):

| Metric | Live Pre-Migration Baseline (`08:54:17Z`) | Covered by Pending Migrations | Expected Post-Migration Total | Drift / Mismatch |
|---|---|---|---|---:|
| Completed `_prisma_migrations` rows | `2` (`init`, `add_shopify_session_user_id`) | `+3` (`20261202120000`, `20261202120100`, `20261202120200`) | `5` | `0` |
| Application tables (`public`) | `10` (`11` incl. `_prisma_migrations`) | `+1` (`BillingEvent` in Migration C) | `11` (`12` incl. `_prisma_migrations`) | `0` |
| Columns (`public` app tables) | `145` | `+7` (`OptimizationJob` in M-B) `+ 4` (`Subscription` in M-C) `+ 10` (`BillingEvent` in M-C) | `166` | `0` |
| Enums & values (`public`) | `5` enums / `24` values (incl. `'SKIPPED'`) | Verified & ensured idempotently in M-A | `5` enums / `24` values | `0` |
| Primary keys (app tables) | `10` (`11` incl. `_prisma_migrations_pkey`) | `+1` (`BillingEvent_pkey` in M-C) | `11` (`12` incl. `_prisma_migrations_pkey`) | `0` |
| Non-PK unique & secondary indexes | `36` | `+1` (`OptimizationJob_shopId_imageId_idx` in M-A) `+ 3` (M-B) `+ 3` (`BillingEvent` in M-C) | `43` (`55` total PG indexes incl. PKs) | `0` |
| Foreign keys (`public`) | `8` (`Delete Rule = CASCADE`) | `+1` (`BillingEvent_shopId_fkey` in M-C) | `9` | `0` |

Offline programmatic parity verification confirmed:
- `ALL_COLS_IN_DIFF: 166`, `ALL_NONPK_IDXS_IN_DIFF: 43`, `ALL_FKS_IN_DIFF: 9`, **`TOTAL_MISMATCHES: 0`** across all existing live columns (names, `udt_name`, `is_nullable`), enums, PKs, non-PK indexes (uniqueness + exact column order), and FK definitions.
- **`BASE_AND_ALL_DEFAULT_MISMATCHES: 0`** across all 145 existing columns in all 10 live tables.
- **`49/49`** Part 38 column/type/nullability/default assertions in Migration A Section 5B and **`24/25`** Migration A Section 5C index assertions already match live staging (`OptimizationJob_shopId_imageId_idx` is the exact single index Migration A creates).

---

## 3. Verified Migration Filenames, SQL Contents, Ordering & Dependencies

Verified inside `prisma/migrations/` (`migration_lock.toml`: `provider = "postgresql"`):

1. **[`20260811154931_init/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql)** (`205` lines — **Applied**):
   - Creates `ImageStatus`, `JobStatus`, 6 base tables (`Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings`), 6 PKs, 10 indexes/uniques, and 7 `ON DELETE CASCADE ON UPDATE CASCADE` FKs.
2. **[`20260814162455_add_shopify_session_user_id/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql)** (`2` lines — **Applied**):
   - Adds nullable `"userId" BIGINT` to `"Session"`.
3. **Migration A — [`20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql)** (`393` lines — **Pending**):
   - **Transaction:** Wrapped in explicit `BEGIN;` ... `COMMIT;`.
   - **Contents:** Duplicate-safe creation of `OptimizationRecordStatus`, `PlanTier`, `SubscriptionStatus` + `ALTER TYPE "OptimizationRecordStatus" ADD VALUE IF NOT EXISTS 'SKIPPED'`; `CREATE TABLE IF NOT EXISTS` for `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`; `CREATE [UNIQUE] INDEX IF NOT EXISTS` for 21 indexes (including `OptimizationJob_shopId_imageId_idx`); `Subscription_shopId_fkey` (`ON DELETE CASCADE ON UPDATE CASCADE`); strict Section 5 `DO $$` parity verification (`5A` enums, `5B` all 49 columns/types/nullability/defaults, `5C` all 25 indexes/PKs/uniques with exact ordered `pg_index`/`pg_attribute` columns, `5D` `Subscription_shopId_fkey` columns + cascade actions).
   - **Dependencies:** Requires `Shop`, `Image`, and `OptimizationJob` from `20260811154931_init`.
4. **Migration B — [`20261202120100_add_part39_worker_lease_queue/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120100_add_part39_worker_lease_queue/migration.sql)** (`117` lines — **Pending**):
   - **Transaction:** Wrapped in explicit `BEGIN;` ... `COMMIT;`.
   - **Contents:** `ALTER TABLE "OptimizationJob" ADD COLUMN IF NOT EXISTS` for `workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries INTEGER NOT NULL DEFAULT 3`, `lastErrorAt`; `CREATE INDEX IF NOT EXISTS` for `OptimizationJob_status_nextRunAt_createdAt_idx`, `OptimizationJob_status_leaseExpiresAt_idx`, `OptimizationJob_workerId_status_idx`; Section 3 strict `DO $$` parity verification for all 7 columns (types, nullability, `maxRetries=3`, remaining `NONE`) and all 3 ordered composite btree indexes.
   - **Dependencies:** Requires `OptimizationJob` (`init`) and executes after Migration A (`20261202120000`) so all 12 `OptimizationJob` indexes/PK land before worker startup. Matches `REQUIRED_WORKER_LEASE_COLUMNS` in [`app/services/workerQueue.server.ts`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts#L6-L14).
5. **Migration C — [`20261202120200_add_part42_billing_events_and_pending_fields/migration.sql`](file:///d:/project/image-optimazer/prisma/migrations/20261202120200_add_part42_billing_events_and_pending_fields/migration.sql)** (`176` lines — **Pending**):
   - **Transaction:** Wrapped in explicit `BEGIN;` ... `COMMIT;`.
   - **Contents:** `ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS` for `pendingPlan` (`"PlanTier"`), `pendingShopifySubscriptionId` (`TEXT`), `shopifyEventUpdatedAt` (`TIMESTAMP(3)`), `lastSyncedAt` (`TIMESTAMP(3)`); `CREATE TABLE IF NOT EXISTS "BillingEvent"` (10 cols + `BillingEvent_pkey`); unique index `BillingEvent_webhookDeliveryId_key` + secondary indexes `BillingEvent_shopId_createdAt_idx` and `BillingEvent_shopifySubscriptionId_idx`; `BillingEvent_shopId_fkey` (`shopId -> Shop.id ON DELETE CASCADE ON UPDATE CASCADE`); Section 5 `DO $$` strict parity guard for all 4 `Subscription` columns, all 10 `BillingEvent` columns + defaults (`createdAt` = `CURRENT_TIMESTAMP`), 4 indexes/PK, and FK columns + cascade rules.
   - **Dependencies:** Hard dependency on `PlanTier` & `Subscription` (`Migration A`, `20261202120000`) and `Shop` (`init`, `20260811154931`).

---

## 4. Safety Against Existing Staging Schema (`neondb`)

- **Zero destructive DDL:** Migrations A, B, and C contain zero `DROP`, `TRUNCATE`, `RENAME`, or column-type-altering statements. Existing `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`, `OptimizationJob`, and base rows are preserved cleanly.
- **PostgreSQL 18.7 enum transaction safety:** `ALTER TYPE "OptimizationRecordStatus" ADD VALUE IF NOT EXISTS 'SKIPPED'` executes inside `BEGIN; ... COMMIT;` without casting `'SKIPPED'::"OptimizationRecordStatus"` prior to commit (no SQLSTATE `55P04` risk; `ImageOptimization.status` defaults to `'COMPLETED'` and Section 5A compares `pg_enum.enumlabel` as catalog name/text). On live staging, `'SKIPPED'` already exists so the statement is an idempotent no-op.
- **Metadata-only column additions:** `maxRetries INTEGER NOT NULL DEFAULT 3` (PG 18.7) updates catalog metadata (`attmissingval`) without rewriting existing `OptimizationJob` rows; all remaining Part 39/42 added columns are nullable.
- **Fail-closed atomic rollback:** Any guard failure in Migration A, B, or C raises an exception and rolls back that migration cleanly without leaving partial DDL.
- **Locking consideration:** `CREATE INDEX IF NOT EXISTS` inside transactional Prisma migrations acquires brief `SHARE` locks and `ALTER TABLE` takes brief `ACCESS EXCLUSIVE` metadata locks; manual optimization jobs and background worker polling must be quiesced during the window.

---

## 5. Protected Backup Branch Review (`staging-backup-before-migrations`)

- **Recovery Role:** `staging-backup-before-migrations` is designated as the protected pre-migration recovery point in Neon. It must **never** be modified, migrated against, or deleted prior to completing post-migration verification and staging smoke validation.
- **Evidence Boundary (Offline Constraint):** `staging-backup-before-migrations` does not appear in local repository files, and [`scripts/inspect-staging-readonly.ts`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts) queries PostgreSQL `neondb` catalogs rather than Neon control-plane branch APIs. Therefore, this offline review **cannot independently verify from workspace artifacts** whether `staging-backup-before-migrations` exists in Neon project `quiet-math-77307046` / `image optimazer`, branches from `staging` (`br-bitter-cake-axgse5lt`) at current `neondb` head LSN, holds `neondb`, or has Neon delete protection enabled. The owner must confirm those properties directly in Neon Console before running DDL.

---

## 6. Part 46E Preflight & Owner-Controlled Execution Instructions Review

Reviewed [`docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) (Sections 1–9, updated for Parts 46D & 46E) and tested both preflight functions directly against the live `2026-12-02T08:54:17.429Z` inspection file:

- **`Test-StagingConnectionPair`:** Verified `TEST_PAIR_OK=True`. Enforces exact `OrdinalIgnoreCase` host equality (`ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech` and `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech`), exact `/neondb` path, `sslmode=require`, non-empty `UserInfo`, and hard rejection of `ep-super-term-axa4tszu` before assigning `Process`-scoped variables.
- **`Assert-ExpectedPreDeployStatus`:** Verified `ASSERT_STATUS_PASSED=True` directly against the `2026-12-02T08:54:17.429Z` `PART_45_STAGING_DATABASE_LIVE_INSPECTION.md` Section 4 table and mock Prisma 6 status output. Requires exact `2` historical applied migrations (`init`, `add_shopify_session_user_id`), exit code `1` only, `5 migrations found in prisma/migrations`, zero failure/divergence patterns, and exact 3 pending migration names before printing sanitized output and prompting for exact `DEPLOY`.
- **Credential masking & cleanup:** Uses `Read-Host -AsSecureString` + `ZeroFreeBSTR` and layered `try { ... } finally { ... }` cleanup (clearing `DATABASE_URL`/`DIRECT_URL` immediately after Prisma commands while retaining `STAGING_*` only until post-migration read-only verification completes, then clearing all four). Properly notes managed `.NET` string memory limitations and instructs closing the PowerShell window after completion.
- **Stop conditions & recovery matrix:** Explicitly blocks blind `prisma migrate resolve --applied` or `--rolled-back`, covers partial A -> B or A+B -> C failures accurately, and enforces suspending `shopify-image-optimizer-worker-staging` and holding web rollout until post-migration verification returns `Scenario 4 — Fully reconciled schema` (`5` migrations, `11` app tables, `9` FKs, `55` indexes).

---

## 7. Mismatches, Drift, Blockers & Unresolved Notes

### A. Schema / Migration Mismatches, Duplicates, or Drift
- **None (`0` found).** All 145 live columns, 5 enums, 10 PKs, 36 non-PK indexes, and 8 DELETE-CASCADE FKs match `prisma/schema.prisma` cleanly with zero unexpected extra objects or duplicates.

### B. Unverified External Checks / Operational Prerequisites Before `DEPLOY`
1. **Backup branch verification in Neon Console (External Control Plane):** Confirm `staging-backup-before-migrations` exists on `staging` (`br-bitter-cake-axgse5lt`) at current `neondb` head and is protected against edits or deletion.
2. **Live `prisma migrate status` & `_prisma_migrations.checksum` verification:** `inspect-staging-readonly.ts` did not select `_prisma_migrations.checksum`, and live `prisma migrate status` against `ep-shy-leaf-axbe5lhf/neondb` runs inside Step 5.2's fail-closed `Assert-ExpectedPreDeployStatus` gate prior to typing `DEPLOY`.
3. **`Subscription_shopId_fkey` `confupdtype` attribute:** [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md#L255-L267) verified `Delete Rule = CASCADE` (`confdeltype = 'c'`) without querying `Update Rule` (`confupdtype`), whereas Migration A ([line 377](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql#L377)) requires `c.confupdtype = 'c'` (`ON UPDATE CASCADE`). If `Subscription_shopId_fkey` was created via Prisma, both are `'c'`; if not, Migration A safely rolls back inside `BEGIN; ... COMMIT;` leaving staging unchanged.
4. **Render / Neon operational rollout gates:** Suspend `shopify-image-optimizer-worker-staging` and keep updated web deploys paused before migrating (`app/generated/prisma` implicitly selects new `OptimizationJob`/`Subscription` columns on ORM queries without `select:`, so running updated builds before migrations finish causes `P2022` / worker `SCHEMA_MIGRATION_REQUIRED` exit `1`); rotate `neondb_owner` password if still pending and confirm Render env vars use `/neondb` (never `/image%20optimazer`).
5. **Minor non-blocking repo notes:** [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) currently has uncommitted working-tree changes from the `08:54:17Z` run (expected per runbook, should be archived/preserved before Step 5.2 overwrites it), and [`app/services/workerRunner.server.ts#L187`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts#L187) remediation log wording still references legacy `*_DRAFT.sql` names (no impact on running Migrations A–C).

---

## 8. Offline Verification Commands & Exit Codes

All checks executed strictly offline (zero Neon/PostgreSQL/Render/Shopify network connections):

| Verification Command / Check | Exit Code | Observed Output |
|---|---|---|
| `npx --no-install prisma validate` | `0` | `The schema at prisma\schema.prisma is valid 🚀` (`EXIT_VALIDATE=0`) |
| `npm run typecheck` (`react-router typegen && tsc --noEmit`) | `0` | Passed (`0` errors, `EXIT_TYPECHECK=0`) |
| `npm run lint` (`eslint --ignore-path .gitignore ...`) | `0` | Passed (`0` errors, `EXIT_LINT=0`) |
| Offline Live Inspection vs Schema AST Parity (`prisma migrate diff --from-empty`) | `0` | `ALL_COLS_IN_DIFF: 166`, `ALL_NONPK_IDXS_IN_DIFF: 43`, `ALL_FKS_IN_DIFF: 9`, `TOTAL_MISMATCHES: 0`, `BASE_AND_ALL_DEFAULT_MISMATCHES: 0` |
| Migration A Section 5B (49 cols) & 5C (25 indexes) vs Live Report Cross-Check | `0` | `49/49` cols/defaults matched; `24/25` indexes matched live (`1` expected missing: `OptimizationJob_shopId_imageId_idx`) |
| Part 46E PowerShell `Test-StagingConnectionPair` & `Assert-ExpectedPreDeployStatus` vs `08:54:17Z` Inspection File | `0` | `TEST_PAIR_OK=True`, `ASSERT_STATUS_PASSED=True` |
| `npx tsx scripts/verify-staging-config.ts` | `0` | `PASS [prisma-migrations] Checked-in migrations: 5` (`5 passed, 2 owner/deployment blocker(s)`: `[shopify.app.staging.toml]` owner placeholders & `[staging-db-env]` shell vars absent; `EXIT_VERIFY=0`) |

---

## 9. Next Safe Action (Owner-Controlled Execution)

1. In **Neon Console**, confirm backup branch `staging-backup-before-migrations` is present on `staging` (`br-bitter-cake-axgse5lt`) at current `neondb` head with delete/write protection enabled, and leave it completely untouched.
2. In **Render Dashboard**, verify `shopify-image-optimizer-worker-staging` is suspended (`worker_stopped`) and web auto-deploy on `shopify-image-optimizer-staging` is paused, with staging `DATABASE_URL` and `DIRECT_URL` targeting rotated `/neondb` credentials.
3. Preserve/archive a copy of [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) (`08:54:17Z` pre-migration baseline) because Step 5.2 overwrites that path post-deploy.
4. Execute **Steps 5.1 & 5.2** from [`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) in a clean PowerShell window (`D:\project\image-optimazer`), verify `Assert-ExpectedPreDeployStatus` prints the exact 2 applied + 3 pending migrations, type `DEPLOY` only after visual inspection, confirm post-deploy `prisma migrate status` reports `Database schema is up to date!`, confirm post-deploy `npx tsx scripts/inspect-staging-readonly.ts` classifies **`Scenario 4 — Fully reconciled schema`** (`5` migrations, `11` app tables, `9` FKs, `55` indexes, `transaction_read_only='on'`, `rolled_back=true`), and then close the PowerShell session.
5. Strictly **after** `Scenario 4` verification passes, deploy web (`/health` -> HTTP `200`), then resume/deploy worker (if deploying on a `starter` plan supporting workers) and confirm clean `worker_started` logs.

---

## 10. Safety Attestation

- Executed zero migrations (`prisma migrate deploy`, `migrate dev`, `db push`, `migrate reset`, or schema-changing SQL were never run).
- Accessed zero live databases (Neon staging, production, and protected baseline `ep-super-term-axa4tszu` were untouched).
- Did not read, print, or modify `.env`, credentials, connection URIs, Render services, or backup branch `staging-backup-before-migrations`.
- Working tree changes are limited strictly to the owner-generated inspection report ([`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md)) and this readiness review ([`PART_46H_STAGING_MIGRATION_READINESS_REVIEW.md`](file:///d:/project/image-optimazer/docs/production/PART_46H_STAGING_MIGRATION_READINESS_REVIEW.md)).
