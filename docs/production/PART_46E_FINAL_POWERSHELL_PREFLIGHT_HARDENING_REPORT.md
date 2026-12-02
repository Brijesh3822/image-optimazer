# Part 46E — Exact Staging Identity & Migration Status Preflight Hardening Report

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop`  
**Audit Date:** `2026-12-02`  
**Scope:** Strictly offline documentation, TypeScript validator alignment, and synthetic PowerShell preflight verification (zero live Neon/PostgreSQL/Render/Shopify calls)

---

## Final Status

**`PASS`** *(Local PowerShell procedure, read-only script validator, and documentation are hardened and offline-validated. Staging migrations remain unapplied until explicit owner execution.)*

---

## 1. Exact Files Changed

| File | Action | Summary |
|---|---|---|
| [`docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) | Modified | Replaced wildcard `-like` hostname checks with exact case-insensitive FQDN validation (`Test-StagingConnectionPair`), replaced raw `$LASTEXITCODE` check with fail-closed `Assert-ExpectedPreDeployStatus` + manual `DEPLOY` gate, documented `SecureString` / managed-string memory limitations, and guarded multi-stage `try`/`catch`/`finally` cleanup order. |
| [`scripts/inspect-staging-readonly.ts`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts) | Modified | Aligned script preflight from substring `.includes(...)` to exact case-insensitive equality against `ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech` (pooled) and `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech` (direct), preserving `ep-super-term-axa4tszu` rejection and printing clean applied/failed `_prisma_migrations` summaries. |
| [`docs/production/PART_46E_FINAL_POWERSHELL_PREFLIGHT_HARDENING_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_46E_FINAL_POWERSHELL_PREFLIGHT_HARDENING_REPORT.md) | Created | This Part 46E final preflight hardening report. |

---

## 2. Exact Hostname Checks Implemented

Both PowerShell `Test-StagingConnectionPair` (in [`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md)) and `validateStagingEnvVar` (in [`scripts/inspect-staging-readonly.ts`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts)) enforce:
- **Exact Pooled Host (`STAGING_DATABASE_URL` / `DATABASE_URL`):** case-insensitive exact match (`OrdinalIgnoreCase` / lowercased equality) strictly against `ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech` (rejects prefixes, suffixes, or the direct hostname).
- **Exact Direct Host (`STAGING_DIRECT_URL` / `DIRECT_URL`):** case-insensitive exact match strictly against `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech` (rejects prefixes, suffixes, or the pooler hostname).
- **Protocol, Path, Query & Baseline Exclusion:** both URIs must be absolute `postgresql://` or `postgres://` URIs, exact `AbsolutePath` equal to `/neondb`, `sslmode=require`, non-empty username/password (`UserInfo`), and explicitly reject `ep-super-term-axa4tszu`.
- **Zero Wildcards / Secret-Safe Aborts:** zero `-like "*ep-shy-leaf*"` or substring checks remain on staging host validation; neither URIs nor passwords are printed, and any failure clears all staging/migration process env vars before throwing.

---

## 3. Migration Status Handling & Reliability Analysis

### Direct CLI Source Findings (`node_modules/prisma/build/index.js` — Prisma v6.19.3)
- Inspected the installed Prisma CLI implementation of `prisma migrate status`:
  - Exits `1` for **four distinct conditions**: `databaseIsBehind`, `historiesDiverge`, `failedMigrationNames`, and unmanaged DB.
  - **Important output behavior:** While `prisma migrate status` prints `<N> migrations found in prisma/migrations` (`5`) and `Following migrations have not yet been applied:` followed by unapplied migration names, it **does not list already-applied historical migration names** to stdout.

### Fail-Closed Preflight & Manual Owner Review Gate Implemented
Because exit code `1` alone is ambiguous and stdout omits applied migration names, `Assert-ExpectedPreDeployStatus` requires **all** of the following before permitting `prisma migrate deploy`:
1. **Applied History Cross-Check (from Step 5.1 Read-Only Report):** Parses Section 4 (`_prisma_migrations`) in [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) (`-Encoding UTF8`) to confirm the **exact two historical applied migrations** (`20260811154931_init`, `20260814162455_add_shopify_session_user_id`), each finished (`!= —`), not rolled back (`== —`), and `Has Logs = No`.
2. **Sanitized `prisma migrate status` Check (`StatusExitCode -eq 1` Only):**
   - Rejects exit code `0` (`Database schema is up to date!`) and any non-`1` code.
   - Rejects any failure/divergence/unmanaged pattern (`have failed`, `histories.*different`, `migrations table from your database are different`, `not found locally`, `not managed by Prisma Migrate`, `prisma migrate resolve`, `P1xxx`/`P3xxx`, `Error:`).
   - Requires exact header `5 migrations found in prisma/migrations` and extracts the lines under `Following migrations? have not yet been applied:`, rejecting any unexpected line format (`^\d{14}_[a-z0-9_]+$`) or list mismatch against the exact 3 expected pending names:
     - `20261202120000_reconcile_part38_models_enums_and_indexes`
     - `20261202120100_add_part39_worker_lease_queue`
     - `20261202120200_add_part42_billing_events_and_pending_fields`
3. **Owner Visual Review & Explicit Gate:** Prints sanitized output (ANSI-stripped, URI-redacted) and requires the owner to manually review the output and type exact `DEPLOY` before `prisma migrate deploy` executes.
4. **Post-Deploy Verification Preserved:** Requires post-deploy `prisma migrate status` exit `0` + `Database schema is up to date!`, followed by read-only `scripts/inspect-staging-readonly.ts`.

---

## 4. Credential Memory Limitations Documented

[`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) accurately discloses that:
- `Read-Host -AsSecureString` masks terminal display and avoids PSReadLine command history (`ConsoleHost_history.txt`).
- Converting `SecureString` to a plain `.NET` `System.String` is necessary because Prisma CLI and Node require plain string environment variables (`SecureString` cannot be passed directly to Prisma).
- Once converted, that managed `.NET` string and process environment variables exist as plaintext in process memory and are inherited by Prisma/Node child processes.
- `Marshal.ZeroFreeBSTR` clears only the temporary unmanaged BSTR buffer and does **not** erase or overwrite immutable managed `.NET` `string` copies.
- Clearing environment variables and script variables in `finally` blocks prevents subsequent shell commands from accessing them, **but is not a cryptographic memory wipe**—closing the PowerShell session immediately after completion allows the OS to reclaim process memory.

---

## 5. Cleanup & Abort Behavior Verification

- **Step 5.1:** `try`/`catch`/`finally` disposes `SecureString`, zeroes `BSTR`, clears temporary variables immediately, assigns `STAGING_DATABASE_URL` / `STAGING_DIRECT_URL` **only** after `Test-StagingConnectionPair` succeeds, and clears all four env vars if validation or pre-migration `inspect-staging-readonly.ts` fails.
- **Step 5.2 (Layered `finally` Ordering):**
  - Inner `try { ... } finally { Remove-Item Env:\DATABASE_URL, Env:\DIRECT_URL }` clears migration write URLs immediately after `prisma migrate deploy` / post-deploy `prisma migrate status` (or on any error/abort in between), while preserving `STAGING_DATABASE_URL` and `STAGING_DIRECT_URL` long enough for post-migration `npx tsx scripts/inspect-staging-readonly.ts`.
  - Outer `finally` clears all four environment variables (`STAGING_DATABASE_URL`, `STAGING_DIRECT_URL`, `DATABASE_URL`, `DIRECT_URL`) and temporary script variables on both success and failure.

---

## 6. Offline Validation Commands & Actual Exit Codes

| Check / Command | Exit Code | Observed Result |
|---|---|---|
| `npm run typecheck` (`react-router typegen && tsc --noEmit`) | `0` | Passed (`0` errors, covering [`scripts/inspect-staging-readonly.ts`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts)) |
| `npm run lint` (`eslint --ignore-path .gitignore ...`) | `0` | Passed (`0` errors) |
| Offline PowerShell Host Equality & Status Preflight Suite (dummy URIs & synthetic `migrate status` outputs + scratch mock + real recorded Part 45B report) | `0` | `UNIT_SUMMARY: passed=17 failed=0` (`exact_valid_pair`, `exact_case_insensitive_host`, rejects suffix spoof, prefix spoof, pooled/direct swap, `ep-super-term-axa4tszu`, `/image%20optimazer`, missing `sslmode=require`, missing password, `status_valid_3_pending_mock`, `status_valid_3_pending_recorded_part45b`, rejects `exit 0`, rejects `failed`, rejects `diverged`, rejects wrong order, rejects extra pending, rejects history `Has Logs=Yes`) |
| Runbook & Script Static Parity Checks | `0` | `STATIC_CHECKS: wildcardHostCheck=False roExactHost=True memLimitationsDoc=True` |

---

## 7. Remaining Owner Actions & Safety Confirmation

- **Remaining Owner Actions:** Rotate staging `neondb_owner` password in Neon, create Neon backup snapshot on `br-bitter-cake-axgse5lt`, update Render staging URIs to `/neondb`, suspend Render staging worker, hold new web rollout until migration finishes, and execute Steps 5.1–7 of [`PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) manually after explicit review.
- **Safety Confirmation:** Zero Neon, PostgreSQL, Render, Shopify, or baseline connections occurred; `.env`, real URIs, and secrets were never accessed or printed; `prisma migrate deploy` / `dev` / `resolve` / `db push` were never executed; `render.yaml` was not modified.
