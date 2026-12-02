# Part 34 — Staging Database Inspection & Migration Reconciliation Report

**Overall Status:** **`BLOCKED — OWNER ACTION REQUIRED`** (Staging Environment Variables Absent Locally; Read-Only Staging DB Inspection `NOT RUN`)

Phase 1 environment verification found zero staging connection variables (`DATABASE_URL`, `DIRECT_URL`) configured in `Process`, `User`, or `Machine` Windows environment scopes, while `.env` targets only the baseline database (`ep-super-term-axa4tszu` / `neondb`). In strict compliance with Part 34 security and safety rules (`no credential exposure`, `no .env modification`, `if verification fails, stop`), no database writes or unconfigured credential injections were executed.

---

## 1. Phase 1 — Environment Target Verification

| Check | Observed Result | Status |
| :--- | :--- | :--- |
| **`Process` / `User` / `Machine` `DATABASE_URL` & `DIRECT_URL`** | All 6 scope checks returned `set=False` | `BLOCKED — OWNER ACTION REQUIRED` |
| **Local `.env` File Inspection** | `.env::DATABASE_URL` (`ep-super-term-axa4tszu-pooler`, `/neondb`) and `.env::DIRECT_URL` (`ep-super-term-axa4tszu`, `/neondb`): `is_baseline=True`, `is_staging=False` | `PASS — AUTOMATED ONLY` |
| **Baseline Isolation & `.env` Protection** | `.env` was preserved untouched; zero writes, zero `prisma migrate deploy/reset/db push`, and zero Render deployments occurred | `PASS — AUTOMATED ONLY` |

---

## 2. Actual Staging Database State (`ep-shy-leaf-axbe5lhf` / `br-bitter-cake-axgse5lt`)

- **Classification:** **`NOT RUN`** (`BLOCKED — OWNER ACTION REQUIRED`)
- **Actual Staging Table Count:** Unknown (`0`, `6`, or `10` model tables could not be queried because staging environment variables are not configured locally).
- **Target Database Note:** Previously shared staging Neon URLs target `/image%20optimazer` (`ep-shy-leaf-axbe5lhf` / `ep-shy-leaf-axbe5lhf-pooler`), whereas the baseline `.env` and parent `main` branch used `/neondb`. Live read-only SQL inspection is required before running any migration to confirm whether `/image%20optimazer` currently holds `0` tables (newly created DB), `6` tables, or `10` tables.

---

## 3. Migration History, Enum, Index & Constraint Comparison

Using verified schema analysis ([`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma)), migration SQL inspection ([`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations)), and Part 33 read-only baseline DB evidence (`ep-super-term-axa4tszu` / `neondb`):

### 3.1 Table & Migration History Comparison

| Source | Migration Rows | Prisma Model Tables | Missing From Checked-In SQL | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Checked-In `prisma/migrations/`** | 2 SQL folders (`20260811154931_init`, `20260814162455_add_shopify_session_user_id`) | 6 (`Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings`) | `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription` | `PASS — AUTOMATED ONLY` |
| **Baseline DB (`ep-super-term-axa4tszu`, read-only)** | 2 rows in `_prisma_migrations` (`rolled_back_at: null`) | 10 model tables (+ `_prisma_migrations` = 11 total) | Baseline matches all 10 tables via prior out-of-band `db push` | `PASS — LIVE EVIDENCE` |
| **Staging DB (`ep-shy-leaf-axbe5lhf`)** | Unknown (`NOT RUN`) | Unknown (`NOT RUN`) | Must be verified read-only before reconciliation | `NOT RUN` |

### 3.2 Enum Comparison (5 Expected in `prisma/schema.prisma`)

| Enum Name | Expected Values | In `prisma/migrations/` SQL? | In Baseline DB? | In Staging DB? |
| :--- | :--- | :--- | :--- | :--- |
| `ImageStatus` | `PENDING, PROCESSING, OPTIMIZED, FAILED` | Yes (`init`) | Yes (`PASS — LIVE EVIDENCE`) | `NOT RUN` |
| `JobStatus` | `PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED` | Yes (`init`) | Yes (`PASS — LIVE EVIDENCE`) | `NOT RUN` |
| `OptimizationRecordStatus` | `PENDING, PROCESSING, COMPLETED, FAILED, RESTORED, SKIPPED` | **NO** | Yes (`PASS — LIVE EVIDENCE`) | `NOT RUN` |
| `PlanTier` | `FREE, PRO, GROWTH` | **NO** | Yes (`PASS — LIVE EVIDENCE`) | `NOT RUN` |
| `SubscriptionStatus` | `PENDING, ACTIVE, CANCELLED, EXPIRED, DECLINED, FROZEN` | **NO** | Yes (`PASS — LIVE EVIDENCE`) | `NOT RUN` |

### 3.3 Index & Constraint Comparison (47 PK/Unique/Indexes + 6 `CASCADE` FKs Expected)

| Category | `prisma/schema.prisma` | `prisma/migrations/` SQL | Baseline DB (`pg_indexes`/`constraints`) | Staging DB |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Keys** | 10 | 6 (`Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings`) | 10 (all match) | `NOT RUN` |
| **Unique Constraints / Indexes** | 9 | 5 | 9 (all match) | `NOT RUN` |
| **Non-Unique Indexes** | 28 | 11 | **27** (`OptimizationJob_shopId_imageId_idx` missing!) | `NOT RUN` |
| **Total App Index/Constraint Entries** | **47** | **22** (`25` missing) | **46** (`1` missing) | `NOT RUN` |
| **Foreign Keys (`ON DELETE CASCADE`)** | **6** | **5** (`Subscription_shopId_fkey` missing) | **6** (all match) | `NOT RUN` |

---

## 4. Missing Objects & Existing Schema Differences Summary

1. **Missing from `prisma/migrations/` SQL (4 models, 3 enums, 1 FK, 25 PK/uniques/indexes):**
   - Models/Tables: `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`.
   - Enums: `OptimizationRecordStatus`, `PlanTier`, `SubscriptionStatus`.
   - Foreign Key: `Subscription_shopId_fkey` (`"Subscription"("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE`).
   - Indexes on existing `Image` & `OptimizationJob` tables: `Image_shopId_status_idx`, `Image_shopId_createdAt_idx`, `OptimizationJob_shopId_status_idx`, `OptimizationJob_shopId_imageId_idx`, `OptimizationJob_shopId_createdAt_idx`, `OptimizationJob_shopId_completedAt_idx` (plus all 19 PK/unique/indexes across the 4 missing tables).
2. **Existing Schema Difference Found Even in Baseline `neondb`:**
   - `OptimizationJob_shopId_imageId_idx` (`@@index([shopId, imageId])` at [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma#L144)) is absent in baseline `pg_indexes` (`46` app indexes present vs `47` defined in schema).
3. **Runtime Local Env Difference:**
   - [`app/shopify.server.ts`](file:///d:/project/image-optimazer/app/shopify.server.ts#L5-L6) calls `dotenv.config(..., { override: true })` against `.env`, which would override shell `$env:DATABASE_URL` when running Node locally unless `.env` is absent (as on Render, via [`.gitignore`](file:///d:/project/image-optimazer/.gitignore)).

---

## 5. Proposed Migration SQL Strategy (Phase 4 — Not Yet Created or Executed)

To safely support **all three staging database scenarios** without rewriting migration history, losing data, or silently masking schema drift:

1. **Preserve Migrations 1 & 2 Unchanged:** Keep [`20260811154931_init`](file:///d:/project/image-optimazer/prisma/migrations/20260811154931_init/migration.sql) and [`20260814162455_add_shopify_session_user_id`](file:///d:/project/image-optimazer/prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql) intact.
2. **Pre-Migration Read-Only Inspection Gate:** Run read-only SQL against `ep-shy-leaf-axbe5lhf` first to identify whether staging `/image%20optimazer` is Scenario A (`0` tables), Scenario B (`6` tables), or Scenario C (`10` tables).
3. **Single Forward Additive Reconciliation Migration (`prisma/migrations/<timestamp>_reconcile_missing_models_and_indexes/migration.sql`):**
   - **Strict Verification Before Skipping (No Silent Mismatches):**
     - **Enums:** For `OptimizationRecordStatus`, `PlanTier`, and `SubscriptionStatus`, check `pg_type`/`pg_enum`: if absent, `CREATE TYPE ...`; if present, verify all expected enum labels exist and `RAISE EXCEPTION` if an incompatible enum conflict is detected.
     - **Tables:** For `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, and `Subscription`, if absent, run full transactional `CREATE TABLE ...` (never partial tables); if already present, execute a `DO $$` verification block against `information_schema.columns` confirming every expected column, PostgreSQL `udt_name`, and `is_nullable` attribute matches [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma) — **raising an explicit error if any column is missing or drifted** instead of silently passing `IF NOT EXISTS`.
     - **Foreign Keys & Indexes:** Verify `Subscription_shopId_fkey` (`ON DELETE CASCADE`) exists (create if absent; raise if referencing wrong table/column) and run `CREATE UNIQUE INDEX IF NOT EXISTS` / `CREATE INDEX IF NOT EXISTS` for all missing unique/non-unique indexes across `Image`, `OptimizationJob` (including `OptimizationJob_shopId_imageId_idx`), `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, and `Subscription`.
   - **Result Across All 3 Scenarios:**
     - **Scenario 1 (Fresh 0-table DB / Shadow DB / CI):** Migrations 1 -> 2 -> 3 execute sequentially cleanly, building all 10 tables, 5 enums, 6 FKs, and 47 PK/unique/indexes from scratch.
     - **Scenario 2 (Partial 6-table DB):** Migration 3 verifies the 6 base tables and creates the 4 missing tables, 3 enums, 1 FK, and 6 missing composite indexes non-destructively.
     - **Scenario 3 (Existing 10-table cloned DB):** Migration 3 verifies full column/enum/FK parity, preserves 100% of existing rows, creates missing `OptimizationJob_shopId_imageId_idx`, and records cleanly in `_prisma_migrations`.

---

## 6. Risks & Owner Approval Requirements

- **Risk 1 — Incomplete / Drifted Existing Tables:** Guarded by explicit `information_schema` & `pg_enum` `DO $$` assertions so drift causes a fast, explicit rollback instead of silent runtime failures.
- **Risk 2 — Empty `/image%20optimazer` Deployed to Render Before Reconciliation:** Render's `npm run setup` runs `prisma migrate deploy`; without Migration 3, billing (`Subscription`), analytics (`ImageOptimization`), alt-text history (`ImageAltTextHistory`), and GDPR webhooks will fail against an empty DB.
- **Risk 3 — Previously Shared Neon Password in Chat:** Rotate `neondb_owner` password in Neon Console before finalizing Render staging configuration.

### Required Owner Actions to Proceed
1. **Configure Staging Inspection Variables Safely (Without Modifying `.env` or Pasting Secrets into Chat):**
   In your local PowerShell, store temporary **User-scoped** staging variables (after rotating password if desired) so tools can run read-only SQL without passing secrets in command arguments or `.env`:
   ```powershell
   [Environment]::SetEnvironmentVariable("STAGING_DATABASE_URL", "<STAGING_POOLED_URL>", "User")
   [Environment]::SetEnvironmentVariable("STAGING_DIRECT_URL", "<STAGING_DIRECT_URL>", "User")
   ```
   *(Alternatively, share the sanitized output of running read-only table/enum/index/_prisma_migrations checks locally with `$env:DIRECT_URL` set in your shell.)*
2. **Approve Next Execution Step:**
   - Reply to authorize **read-only staging SQL inspection** against `ep-shy-leaf-axbe5lhf/image%20optimazer` (`Phase 2`), and
   - Explicitly approve generating and deploying the **additive verified reconciliation migration** (`Phase 4`) once live staging inspection confirms exact table state.

