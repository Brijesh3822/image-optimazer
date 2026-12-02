# Part 46I — Staging Migration Execution Preparation & Final Go/No-Go Audit

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop` (`37dceab`, synced with `origin/develop`)  
**Audit Date (UTC):** `2026-12-02`  
**Target:** Neon `staging` (`br-bitter-cake-axgse5lt` / database `neondb`)  
**Current Execution State:** **Migrations A, B, and C have NOT been applied.**

---

## Final Status

**`READY FOR OWNER APPROVAL`**

*(Go/No-Go assessment: All repository, schema, SQL, live read-only database inspection, and Part 46E preflight evidence passed offline/read-only review with **zero technical issues** (`0` AST/schema mismatches). However, external control-plane checks—Neon Console backup verification, Render Free dashboard state, pre-overwrite archival of the pre-migration report, `Subscription_shopId_fkey` `confupdtype`, and live `prisma migrate status` checksum parity—cannot be assumed without direct owner confirmation and therefore remain gated in the mandatory owner checklists and Step 5.2 manual `DEPLOY` prompt below.)*

---

## 1. Evidence Reviewed

Verified directly from repository files and offline validation checks:

- [`docs/production/PART_46H_STAGING_MIGRATION_READINESS_REVIEW.md`](file:///d:/project/image-optimazer/docs/production/PART_46H_STAGING_MIGRATION_READINESS_REVIEW.md) — Part 46H verdict (`READY FOR OWNER-CONTROLLED MIGRATION`), programmatic parity verification (`TOTAL_MISMATCHES: 0`, `BASE_AND_ALL_DEFAULT_MISMATCHES: 0`), and operational prerequisite gates.
- [`docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) — Owner-controlled staging migration runbook hardened for Parts 46D & 46E (`Test-StagingConnectionPair`, `Assert-ExpectedPreDeployStatus`, manual `DEPLOY` gate, cleanup `finally` ordering, and failure matrix).
- [`docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) — Live read-only inspection (`2026-12-02T08:54:17.429Z`) confirming:
  - Pooled host `ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech` (`pooler=true`, `baseline=false`) and direct host `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech` (`pooler=false`, `baseline=false`)
  - Active database `neondb`, role `neondb_owner`, schema `public`, PostgreSQL `18.7`
  - `transaction_read_only='on'` and `rolled_back=true`
  - Strictly `2` completed historical migrations (`20260811154931_init`, `20260814162455_add_shopify_session_user_id`), zero incomplete/failed/rolled-back/log rows
  - `10` application tables (`145` columns), `5` enums (`24` values including `'SKIPPED'`), `8` `CASCADE`-delete FKs, `47` indexes (`46` app + `_prisma_migrations_pkey`), missing `OptimizationJob_shopId_imageId_idx`, Part 39's `7` worker columns + `3` worker indexes, and Part 42's `BillingEvent` table + `4` `Subscription` columns.
- [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma) — Complete target schema (`11` models, `166` columns, `5` enums, `9` FKs, `43` non-PK indexes).
- All five migration SQL files under [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations/migration_lock.toml) (`provider = "postgresql"`).
- [`scripts/inspect-staging-readonly.ts`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts) — Read-only transaction & rollback enforcement, exact host/DB validation, and report writer targeting `docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`.
- [`render.yaml`](file:///d:/project/image-optimazer/render.yaml), [`app/workers/optimization.worker.ts`](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts), [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts), [`app/services/workerQueue.server.ts`](file:///d:/project/image-optimazer/app/services/workerQueue.server.ts), [`app/services/workerRunner.server.ts`](file:///d:/project/image-optimazer/app/services/workerRunner.server.ts), [`app/routes/api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts), and [`app/routes/api.optimize-file.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts) — Inspected to confirm Render Free constraints and worker/web startup dependencies.

---

## 2. Migration List, Execution Order & Verified Local Checksums

All 5 checked-in migration files use clean LF (`hasCRLF=false`) line endings with matching raw and LF-normalized SHA-256 digests:

| Order | Migration Directory | Staging State | Scope / Dependencies | Local `migration.sql` SHA-256 |
|---:|---|---|---|---|
| 1 | `20260811154931_init` | **Applied** (`finished_at` `2026-08-11 15:49:34+00`) | 2 base enums, 6 base tables, 10 indexes, 7 `CASCADE` FKs | `8f9c02e956f75a8b003e1fc31ce3d87eef2d6035f7fc581cdbcd264004fa4952` |
| 2 | `20260814162455_add_shopify_session_user_id` | **Applied** (`finished_at` `2026-08-14 16:24:58+00`) | Adds nullable `Session.userId` (`BIGINT`) | `d9c666f7972bef23b7d7b24863210eb229588334117b991bd1334938f26f337d` |
| 3 | **`20261202120000_reconcile_part38_models_enums_and_indexes`** *(Migration A)* | **Pending** | Atomic `BEGIN;...COMMIT;`: idempotent Part 38 enums (`'SKIPPED'` PG-18-safe) + 4 tables, creates `OptimizationJob_shopId_imageId_idx`, verifies `Subscription_shopId_fkey` + 49 cols + 25 indexes. Depends on `init`. | `b10a8d8769bba68e8a814c4dc914f817415d19bd3e42690f671c3f79fbc39566` |
| 4 | **`20261202120100_add_part39_worker_lease_queue`** *(Migration B)* | **Pending** | Atomic `BEGIN;...COMMIT;`: adds 7 worker columns (`maxRetries INTEGER NOT NULL DEFAULT 3`, rest nullable) + 3 composite indexes on `OptimizationJob`, verifies all 7 cols & 3 indexes. Depends on `init` & ordered after M-A. | `b5632b62fcf1af9af82803f61b7ffe7129f11e862e56c1468fac8cd47cb405c1` |
| 5 | **`20261202120200_add_part42_billing_events_and_pending_fields`** *(Migration C)* | **Pending** | Atomic `BEGIN;...COMMIT;`: adds 4 nullable `Subscription` cols + `BillingEvent` table (10 cols, PK, 3 indexes/unique, `BillingEvent_shopId_fkey` `CASCADE`), verifies 14 cols, 4 indexes/PK, FK. Hard dependency on M-A (`Subscription`, `PlanTier`) & `init` (`Shop`). | `b138b66c0f4144d17346568e06adcd8652776d12e8496ce3629b79f42d6380ed` |

Confirmed pending list matches **exact** 3 expected migrations:
1. `20261202120000_reconcile_part38_models_enums_and_indexes`
2. `20261202120100_add_part39_worker_lease_queue`
3. `20261202120200_add_part42_billing_events_and_pending_fields`

---

## 3. Unresolved Risks & Render Free Plan Constraints

### A. Unresolved Technical & Verification Risks Investigated

1. **`Subscription_shopId_fkey` `ON UPDATE CASCADE` (`confupdtype`) Is Unverified Live:**
   - [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md#L255-L267`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md#L255-L267) proves `Subscription_shopId_fkey` exists (`shopId -> Shop(id)`) with **`Delete Rule = CASCADE`** (`confdeltype = 'c'`).
   - [`scripts/inspect-staging-readonly.ts#L377-L414`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts#L377-L414) did **not** select `c.confupdtype` (`update_rule`).
   - Meanwhile, Migration A Section 5D ([line 377](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql#L377)) requires **both** `c.confdeltype = 'c'` AND `c.confupdtype = 'c'`.
   - **Compatibility Assessment:** If `Subscription_shopId_fkey` was originally created via Prisma (`db push` / `migrate`), Prisma creates `ON DELETE CASCADE ON UPDATE CASCADE` (`'c'`/`'c'`), so Migration A succeeds. If it was manually created with a different `ON UPDATE` action (e.g., `NO ACTION` `'a'`), Migration A's `EXCEPTION WHEN duplicate_object THEN NULL` ([lines 151–159](file:///d:/project/image-optimazer/prisma/migrations/20261202120000_reconcile_part38_models_enums_and_indexes/migration.sql#L151-L159)) skips replacement and **Section 5D immediately throws `Reconciliation parity error (Migration A)`, atomically rolling back Migration A** (`BEGIN; ... COMMIT;`) before Migrations B or C execute—causing zero partial DDL and zero data loss, though staging would remain unmigrated until `Subscription_shopId_fkey` is reconciled.

2. **Backup Branch Is NOT Verifiable Offline From Workspace Artifacts:**
   - No local file, Git commit, or PostgreSQL SQL query in `neondb` inspects Neon control-plane branches.
   - Existence, parent branch (`staging` / `br-bitter-cake-axgse5lt`), head LSN alignment with `2026-12-02T08:54:17.429Z`, presence of `neondb`, and branch protection on `staging-backup-before-migrations` **cannot be assumed** and must be verified by the owner directly in **Neon Console**.

3. **Pre-Migration Inspection Report Will Be Overwritten Unless Archived First:**
   - [`scripts/inspect-staging-readonly.ts#L511`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts#L511) & [line 777](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts#L777) hardcode and overwrite `docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`.
   - Step 5.2 of the runbook re-runs `inspect-staging-readonly.ts` post-migration ([`PART_46C#L348`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md#L348)), and `docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md` currently holds uncommitted working-tree edits (`M` in Git) from the `08:54:17Z` inspection. It **must** be copied/archived (e.g., to an archive path outside overwritten files) before Step 5.2 runs post-migration inspection.

4. **Render Web/Worker Live State Cannot Be Verified Offline:**
   - Neither Render service pause/auto-deploy state nor absence of active worker instances can be observed from repository files.
   - Regenerated `app/generated/prisma` Client code in `37dceab` implicitly selects Part 39 (`OptimizationJob`) and Part 42 (`Subscription`) columns on queries without `select:`. Running any updated `37dceab` web or worker process against pre-migration `neondb` triggers Prisma `P2022` / worker `SCHEMA_MIGRATION_REQUIRED` exit `1`.

5. **Historical Checksums & Live `prisma migrate status` Pending Confirmation Until Step 5.2:**
   - [`scripts/inspect-staging-readonly.ts#L428-L436`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts#L428-L436) verified `migration_name`, `finished_at`, `rolled_back_at`, `applied_steps_count`, and `has_logs`, without printing `_prisma_migrations.checksum`. Step 5.2's `Assert-ExpectedPreDeployStatus` executes `prisma migrate status` fail-closed before prompting `DEPLOY` to verify checksum/history parity.

---

### B. Render Free Plan Constraint & Operational Impact

- **Owner-selected plan:** **Render Free** (explicitly constrained: do **not** create or deploy a paid worker, do **not** change the Render plan, and do **not** enable automatic deployment).
- **Blueprint mismatch reminder (do not edit `render.yaml`):** [`render.yaml`](file:///d:/project/image-optimazer/render.yaml#L5-L40) specifies `plan: starter` and defines both web (`shopify-image-optimizer-staging`) and background worker (`shopify-image-optimizer-worker-staging`). Do **not** deploy the multi-service Blueprint as a paid worker stack or switch plans.
- **No running updated app pre-migration:** Before migrations A, B, and C commit and pass post-deploy verification, confirm no updated `37dceab` web or worker service is deployed/running against pre-migration `neondb`.
- **Asynchronous optimization limitation on Render Free:**
  - Queued `PENDING` `OptimizationJob` rows created by [`api.optimization.bulk.ts#L595-L604`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts#L595-L604), `api.sync-products.ts` (`lines 354, 542`), and `productWebhook.server.ts` (`line 515`) are drained solely by `OptimizationWorkerRunner` + `executeClaimedOptimizationJob` in [`app/workers/optimization.worker.ts#L82-L90`](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts#L82-L90) (`npm run worker:start`). The web server (`npm run start`) has no background queue poller.
  - Only synchronous single-file optimization ([`api.optimize-file.ts#L284-L335`](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts#L284-L335)), admin UI/settings/history/billing, webhooks, and DB persistence work on a web-only Free service. **Asynchronous `OptimizationJob` queue execution cannot be fully tested until a suitable worker runtime is deployed in a later phase.**

---

## 4. Neon Owner Checklist (Complete Before Step 5.1/5.2)

- [ ] Confirm Neon project is **`image optimazer`** (`quiet-math-77307046`) and target branch is **`staging`** (`br-bitter-cake-axgse5lt`). Never use protected baseline (`ep-super-term-axa4tszu`).
- [ ] Confirm target database is **`neondb`** (direct host `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech`, pooled host `ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech`; never `/image%20optimazer`).
- [ ] Verify backup branch **`staging-backup-before-migrations`** in **Neon Console** exists, branches off `staging` (`br-bitter-cake-axgse5lt`) at current `neondb` head LSN, holds `neondb`, and is protected against edits or deletion. **Do not modify or delete it.**
- [ ] Confirm `neondb_owner` password has been rotated (if previously exposed) and rotated staging URIs (ending in `/neondb?sslmode=require`) are ready locally for masked entry into PowerShell `Process` scope only (never saved in `.env`, files, history, or Git).
- [ ] *(Optional read-only check in Neon SQL Editor on `staging`/`neondb` before running Prisma)* Verify `Subscription_shopId_fkey` has `confupdtype = 'c'` (`ON UPDATE CASCADE`) and `_prisma_migrations.checksum` matches Table 2 (`8f9c02e9...`, `d9c666f7...`):
  ```sql
  SELECT conname, confdeltype, confupdtype FROM pg_constraint WHERE conname = 'Subscription_shopId_fkey';
  SELECT migration_name, checksum, finished_at, rolled_back_at FROM "_prisma_migrations" ORDER BY started_at ASC;
  ```
- [ ] Archive/copy the pre-migration [`docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) (`2026-12-02T08:54:17.429Z`) so Step 5.2 does not overwrite the pre-migration baseline evidence.

---

## 5. Render Owner Checklist (Complete Before Step 5.1/5.2)

- [ ] Confirm the Render staging account/service remains on the **Render Free** plan; do **not** change the plan.
- [ ] Confirm **no worker service** (`shopify-image-optimizer-worker-staging` or any other Background Worker) exists or is running, and do **not** create or deploy a paid worker.
- [ ] Confirm **automatic deployment is disabled** on the staging web service and no active deployment of commit `37dceab` is running against the unmigrated database (`neondb`).
- [ ] Confirm Render staging Web Service `DATABASE_URL` and `DIRECT_URL` (for use after migration succeeds) point to rotated `/neondb?sslmode=require` staging URIs (pooled for `DATABASE_URL`, direct for `DIRECT_URL`), never baseline `ep-super-term-axa4tszu` and never `/image%20optimazer`.
- [ ] Acknowledge staging smoke-test limitation on Render Free: synchronous endpoints/routes work once deployed after migration, while **asynchronous `OptimizationJob` processing (`PENDING` bulk/sync/webhook jobs) cannot be end-to-end tested without a worker runtime**.

---

## 6. Exact Commands From Runbook (With Explanations)

Source: [`docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md) (Sections 1 & 5). **Do not run automatically; owner executes interactively.**

### Phase A — Archive Pre-Migration Inspection Snapshot
*Explanation:* [`scripts/inspect-staging-readonly.ts`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts#L511) overwrites `docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md` during Step 5.2. Copy it first to preserve the `08:54:17Z` pre-migration record:

```powershell
Set-Location D:\project\image-optimazer
Copy-Item "docs\production\PART_45_STAGING_DATABASE_LIVE_INSPECTION.md" "docs\production\PART_45_STAGING_DATABASE_LIVE_INSPECTION_PRE_MIGRATION_ARCHIVE.md"
```
*(Or copy to an external backup folder outside Git so the working tree stays tidy.)*

### Phase B — Runbook Step 5.1: Masked Credential Entry, Exact Host Guard & Pre-Check
*Explanation:* Prompts masked URIs without writing to disk or command history, parses URIs and validates exact `ep-shy-leaf-axbe5lhf-pooler` / `ep-shy-leaf-axbe5lhf` hosts, `/neondb`, `sslmode=require`, and exclusion of `ep-super-term-axa4tszu` **before** assigning Process-scoped `STAGING_DATABASE_URL` / `STAGING_DIRECT_URL`, disposes `SecureString`/BSTR handles, and runs read-only inspection inside `SET TRANSACTION READ ONLY` + `ROLLBACK`:

```powershell
Set-Location D:\project\image-optimazer

function Test-StagingConnectionPair {
  param(
    [Parameter(Mandatory = $true)][string]$PooledUriText,
    [Parameter(Mandatory = $true)][string]$DirectUriText
  )

  $ExpectedPooledHost = "ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech"
  $ExpectedDirectHost = "ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech"
  $ForbiddenBaselineSegment = "ep-super-term-axa4tszu"

  $uPool = [System.Uri]$PooledUriText
  $uDir  = [System.Uri]$DirectUriText

  if (-not $uPool.IsAbsoluteUri -or -not $uDir.IsAbsoluteUri) {
    throw "ABORT: Both connection strings must be absolute URIs."
  }
  if ($uPool.Scheme -notin @("postgresql", "postgres") -or $uDir.Scheme -notin @("postgresql", "postgres")) {
    throw "ABORT: Both URIs must use postgresql:// or postgres://."
  }

  $poolHost = $uPool.Host.ToLowerInvariant()
  $dirHost  = $uDir.Host.ToLowerInvariant()

  if ($poolHost.Contains($ForbiddenBaselineSegment) -or $dirHost.Contains($ForbiddenBaselineSegment)) {
    throw "ABORT: Protected baseline host segment detected ($ForbiddenBaselineSegment)."
  }
  if (-not [System.String]::Equals($poolHost, $ExpectedPooledHost, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "ABORT: Pooled host '$poolHost' does not exactly equal '$ExpectedPooledHost'."
  }
  if (-not [System.String]::Equals($dirHost, $ExpectedDirectHost, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "ABORT: Direct host '$dirHost' does not exactly equal '$ExpectedDirectHost'."
  }
  if (-not [System.String]::Equals($uPool.AbsolutePath, "/neondb", [System.StringComparison]::Ordinal) -or
      -not [System.String]::Equals($uDir.AbsolutePath, "/neondb", [System.StringComparison]::Ordinal)) {
    throw "ABORT: Both URIs must exactly target database path '/neondb'."
  }
  if ($uPool.Query -notmatch "(?i)(?:^\?|&)sslmode=require(?:&|$)" -or
      $uDir.Query -notmatch "(?i)(?:^\?|&)sslmode=require(?:&|$)") {
    throw "ABORT: Both URIs must include sslmode=require."
  }
  if ([string]::IsNullOrWhiteSpace($uPool.UserInfo) -or $uPool.UserInfo -notmatch "^[^:]+:[^:]+$" -or
      [string]::IsNullOrWhiteSpace($uDir.UserInfo) -or $uDir.UserInfo -notmatch "^[^:]+:[^:]+$") {
    throw "ABORT: Both URIs must include non-empty username and password."
  }

  return $true
}

# 1. Enter credentials masked (not logged in shell history or printed)
$secPool = Read-Host "Paste rotated STAGING_DATABASE_URL (pooled)" -AsSecureString
$secDir  = Read-Host "Paste rotated STAGING_DIRECT_URL (direct)" -AsSecureString

$tmpPool = $null
$tmpDir  = $null
$bPool   = [System.IntPtr]::Zero
$bDir    = [System.IntPtr]::Zero

try {
  $bPool = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPool)
  $bDir  = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secDir)
  $tmpPool = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bPool).Trim()
  $tmpDir  = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bDir).Trim()

  # 2. Verify exact staging hosts, /neondb database, sslmode=require & baseline exclusion BEFORE assigning env vars
  $null = Test-StagingConnectionPair -PooledUriText $tmpPool -DirectUriText $tmpDir

  $env:STAGING_DATABASE_URL = $tmpPool
  $env:STAGING_DIRECT_URL   = $tmpDir
  Write-Output "Verified exact target identity (pooled=ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech, direct=ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech, db=/neondb, sslmode=require)."
} catch {
  Remove-Item Env:\STAGING_DATABASE_URL, Env:\STAGING_DIRECT_URL, Env:\DATABASE_URL, Env:\DIRECT_URL -ErrorAction SilentlyContinue
  throw
} finally {
  if ($bPool -ne [System.IntPtr]::Zero) { [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bPool) }
  if ($bDir  -ne [System.IntPtr]::Zero) { [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bDir) }
  if ($secPool) { $secPool.Dispose() }
  if ($secDir)  { $secDir.Dispose() }
  Remove-Variable tmpPool, tmpDir, bPool, bDir, secPool, secDir -ErrorAction SilentlyContinue
}

# 3. Pre-migration read-only transaction check (enforces SET TRANSACTION READ ONLY + ROLLBACK)
try {
  npx tsx scripts/inspect-staging-readonly.ts
  if ($LASTEXITCODE -ne 0) {
    throw "ABORT: Pre-migration inspect-staging-readonly.ts failed."
  }
} catch {
  Remove-Item Env:\STAGING_DATABASE_URL, Env:\STAGING_DIRECT_URL, Env:\DATABASE_URL, Env:\DIRECT_URL -ErrorAction SilentlyContinue
  throw
}
```

### Phase C — Runbook Step 5.2: Fail-Closed Status Preflight, Owner Gate, `migrate deploy` & Post-Check
*Explanation:* Validates `PART_45_STAGING_DATABASE_LIVE_INSPECTION.md` Section 4 has strictly the 2 clean applied historical migrations, temporarily scopes `DATABASE_URL` / `DIRECT_URL` inside PowerShell `Process` memory (overriding `.env` for child Prisma processes only inside `try ... finally`), executes `npx --no-install prisma migrate status`, fails closed unless exit code is `1` with `5 migrations found in prisma/migrations`, zero failure/divergence messages, and the exact 3 pending migration names, requires manual owner `DEPLOY` input before executing `npx --no-install prisma migrate deploy`, verifies post-deploy status (`Database schema is up to date!`), clears write vars (`DATABASE_URL` / `DIRECT_URL`), re-runs read-only inspection expecting **`Scenario 4 — Fully reconciled schema`**, and clears all remaining env vars.

```powershell
function Assert-ExpectedPreDeployStatus {
  param(
    [Parameter(Mandatory = $true)][int]$StatusExitCode,
    [Parameter(Mandatory = $true)][string]$RawStatusText,
    [Parameter(Mandatory = $true)][string]$InspectionReportPath
  )

  # A. Verify exact 2 historical applied migrations from Step 5.1 read-only inspection report
  if (-not (Test-Path $InspectionReportPath)) {
    throw "ABORT: Missing read-only inspection report '$InspectionReportPath'. Run Step 5.1 first."
  }
  $reportRaw = Get-Content -Path $InspectionReportPath -Raw -Encoding UTF8
  $histMatch = [regex]::Match($reportRaw, '(?s)## 4\. Prisma Migration History \(`_prisma_migrations`\)(.*?)\r?\n---')
  if (-not $histMatch.Success) {
    throw "ABORT: Could not locate Section 4 migration history table in inspection report."
  }
  $migRows = [regex]::Matches($histMatch.Groups[1].Value, '(?m)^\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|\s*(Yes|No)\s*\|$')
  $expectedApplied = @("20260811154931_init", "20260814162455_add_shopify_session_user_id")
  $observedApplied = @()
  foreach ($r in $migRows) {
    $mName = $r.Groups[1].Value.Trim()
    $mFin  = $r.Groups[3].Value.Trim()
    $mRb   = $r.Groups[4].Value.Trim()
    $mLogs = $r.Groups[6].Value.Trim()
    if ($mFin -eq "—" -or $mRb -ne "—" -or $mLogs -eq "Yes") {
      throw "ABORT: Existing migration '$mName' in _prisma_migrations is incomplete, rolled back, or has error logs."
    }
    $observedApplied += $mName
  }
  if (($observedApplied -join ",") -cne ($expectedApplied -join ",")) {
    throw "ABORT: Applied migrations mismatch. Expected [$($expectedApplied -join ', ')], observed [$($observedApplied -join ', ')]."
  }

  # B. Normalize newlines, strip ANSI escapes & redact any accidental URI before parsing/display
  $clean = $RawStatusText -replace "\r\n", "`n"
  $clean = [regex]::Replace($clean, '\x1B\[[0-9;]*[A-Za-z]', '')
  $clean = [regex]::Replace($clean, 'postgres(?:ql)?://\S+', '[REDACTED_URI]')

  # C. Pending-migration behind state exits 1 in Prisma 6; fail closed on any other exit code (including 0)
  if ($StatusExitCode -ne 1) {
    throw "ABORT: Expected prisma migrate status exit code 1 (strictly 3 pending migrations), got $StatusExitCode."
  }

  $forbiddenPatterns = @(
    'have failed',
    'histories.*different',
    'migrations table from your database are different',
    'not found locally',
    'not managed by Prisma Migrate',
    'prisma migrate resolve',
    '\bP[13]\d{3}\b',
    '(?im)^\s*Error:'
  )
  foreach ($pat in $forbiddenPatterns) {
    if ($clean -match $pat) {
      throw "ABORT: prisma migrate status indicates failure, divergence, or unmanaged database (matched '$pat')."
    }
  }

  if ($clean -notmatch '(?m)^5 migrations found in prisma/migrations\s*$') {
    throw "ABORT: Expected exact line '5 migrations found in prisma/migrations' not observed."
  }

  $pendingMatch = [regex]::Match(
    $clean,
    '(?ms)Following migrations? have not yet been applied:\r?\n(.*?)(?:\r?\n\s*\r?\n|\z)'
  )
  if (-not $pendingMatch.Success) {
    throw "ABORT: Pending migrations block not found in prisma migrate status output."
  }

  $pendingLines = @(
    $pendingMatch.Groups[1].Value -split '\r?\n' |
      ForEach-Object { $_.Trim() } |
      Where-Object { $_ -ne '' }
  )
  foreach ($line in $pendingLines) {
    if ($line -notmatch '^\d{14}_[a-z0-9_]+$') {
      throw "ABORT: Unexpected/unparseable line inside pending migrations block: '$line'."
    }
  }

  $expectedPending = @(
    "20261202120000_reconcile_part38_models_enums_and_indexes",
    "20261202120100_add_part39_worker_lease_queue",
    "20261202120200_add_part42_billing_events_and_pending_fields"
  )
  if (($pendingLines -join ",") -cne ($expectedPending -join ",")) {
    throw "ABORT: Pending migrations mismatch. Expected [$($expectedPending -join ', ')], found [$($pendingLines -join ', ')]."
  }

  return $clean
}

try {
  if (-not $env:STAGING_DATABASE_URL -or -not $env:STAGING_DIRECT_URL) {
    throw "ABORT: STAGING_DATABASE_URL and STAGING_DIRECT_URL missing. Complete Step 5.1 first."
  }

  # Re-verify exact target identity on process env vars immediately prior to setting DATABASE_URL / DIRECT_URL
  $null = Test-StagingConnectionPair -PooledUriText $env:STAGING_DATABASE_URL -DirectUriText $env:STAGING_DIRECT_URL

  try {
    # Override .env ONLY inside this PowerShell Process scope
    $env:DATABASE_URL = $env:STAGING_DATABASE_URL
    $env:DIRECT_URL   = $env:STAGING_DIRECT_URL

    # Capture stdout+stderr cleanly without triggering ErrorActionPreference=Stop on stderr lines
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    $statusLines = & npx --no-install prisma migrate status 2>&1 | ForEach-Object { $_.ToString() }
    $statusExit  = $LASTEXITCODE
    $ErrorActionPreference = $prevEap
    $rawStatusText = ($statusLines -join "`n")

    $sanitizedStatus = Assert-ExpectedPreDeployStatus `
      -StatusExitCode $statusExit `
      -RawStatusText $rawStatusText `
      -InspectionReportPath "docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md"

    Write-Output "=== SANITIZED PRE-DEPLOY STATUS OUTPUT ==="
    Write-Output $sanitizedStatus
    Write-Output "=== PREFLIGHT MATCHED: 2 APPLIED (init, user_id) + 3 PENDING (Part 38, 39, 42) ==="

    $confirm = Read-Host "Manual owner gate: verify output above, then type DEPLOY to execute prisma migrate deploy"
    if ($confirm -cne "DEPLOY") {
      throw "ABORT: Owner confirmation not granted; skipped prisma migrate deploy."
    }

    npx --no-install prisma migrate deploy
    if ($LASTEXITCODE -ne 0) {
      throw "ABORT: prisma migrate deploy failed. Keep web & worker stopped and inspect _prisma_migrations."
    }

    # Post-deploy prisma migrate status verification (must exit 0 and report up to date)
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    $postLines = & npx --no-install prisma migrate status 2>&1 | ForEach-Object { $_.ToString() }
    $postExit  = $LASTEXITCODE
    $ErrorActionPreference = $prevEap
    $postText = [regex]::Replace(($postLines -join "`n"), '\x1B\[[0-9;]*[A-Za-z]', '')
    $postText = [regex]::Replace($postText, 'postgres(?:ql)?://\S+', '[REDACTED_URI]')
    Write-Output "=== POST-DEPLOY STATUS OUTPUT ==="
    Write-Output $postText
    if ($postExit -ne 0 -or $postText -notmatch 'Database schema is up to date!') {
      throw "ABORT: Post-deploy prisma migrate status failed (exit=$postExit)."
    }
  } finally {
    # Always clear DATABASE_URL / DIRECT_URL immediately after Prisma commands while preserving STAGING_* for final inspection
    Remove-Item Env:\DATABASE_URL, Env:\DIRECT_URL -ErrorAction SilentlyContinue
  }

  # Run post-migration read-only inspection while STAGING_* are still present in Process scope
  npx tsx scripts/inspect-staging-readonly.ts
  if ($LASTEXITCODE -ne 0) {
    throw "ABORT: Post-migration read-only inspection failed."
  }
} finally {
  # Clear ALL staging/migration env vars on success OR failure
  Remove-Item Env:\STAGING_DATABASE_URL, Env:\STAGING_DIRECT_URL, Env:\DATABASE_URL, Env:\DIRECT_URL -ErrorAction SilentlyContinue
  Remove-Variable statusLines, rawStatusText, sanitizedStatus, postLines, postText, confirm -ErrorAction SilentlyContinue
  Write-Output "Cleared STAGING_DATABASE_URL, STAGING_DIRECT_URL, DATABASE_URL, and DIRECT_URL from current PowerShell session."
}
```
*After closing `finally`, close the PowerShell window immediately so OS process termination reclaims managed .NET string memory.*

---

## 7. Stop Conditions & Recovery Guidance

### Mandatory Stop Conditions
Halt immediately and keep web deploys paused (with zero workers running) if any occurs:
- `Test-StagingConnectionPair` fails exact host equality (`ep-shy-leaf-axbe5lhf-pooler` / `ep-shy-leaf-axbe5lhf`), `/neondb` path, `sslmode=require`, or detects `ep-super-term-axa4tszu`.
- `Assert-ExpectedPreDeployStatus` rejects exit code != `1`, checksum/history divergence, unexpected applied migrations, or pending list mismatch.
- `inspect-staging-readonly.ts` fails `transaction_read_only='on'` / `rolled_back=true` or finds unexpected pre-migration drift.
- `prisma migrate deploy` returns non-zero exit code or raises `Reconciliation parity error` / `Part 39 migration error` / `Part 42 migration error`.
- Post-migration inspection fails to classify **`Scenario 4 — Fully reconciled schema`** (`5` completed `_prisma_migrations` rows, `11` app tables, `5` enums, `9` `CASCADE` FKs, `55` total indexes).

### Recovery Guidance ([`PART_46C#L404-L435`](file:///d:/project/image-optimazer/docs/production/PART_46C_STAGING_MIGRATION_DEPLOYMENT_RUNBOOK.md#L404-L435))
- **Atomic Migration Rollback Guarantees:** Because Migrations A, B, and C each execute inside top-level `BEGIN; ... COMMIT;`:
  - If A succeeds and B fails -> A remains committed (`3` rows), B rolls back completely with zero partial `OptimizationJob` columns/indexes, and C does not run.
  - If A & B succeed and C fails -> A & B remain committed (`4` rows), C rolls back completely with zero partial `Subscription` columns or `BillingEvent`.
- **Safe Read-Only Diagnostics After Failure:** Run `npx tsx scripts/inspect-staging-readonly.ts`, `npx --no-install prisma migrate status`, or read-only Neon Console SQL (`SELECT migration_name, started_at, finished_at, rolled_back_at, applied_steps_count, logs FROM "_prisma_migrations" ORDER BY started_at ASC;`).
- **Strictly Forbidden:** Never blindly run `prisma migrate resolve --applied "<name>"` (causes permanent `P2022` / `SCHEMA_MIGRATION_REQUIRED`) or `--rolled-back "<name>"` on a schema drift/parity guard error (`RAISE EXCEPTION`).
- **Retry vs Neon Recovery:**
  - Retry (`prisma migrate resolve --rolled-back "<exact_failed_name>"` -> verify status -> re-run `prisma migrate deploy`) **only** if `_prisma_migrations.logs` proves a transient network/lock/cold-start fault AND read-only inspection proves clean complete rollback.
  - If failure comes from a parity guard (`confupdtype`, missing/drifted catalog object) or unclear state: diagnose offline first, or recover Neon `staging` (`br-bitter-cake-axgse5lt`) from the protected backup branch **`staging-backup-before-migrations`**.

---

## 8. Offline Verification Summary & Safety Attestation

- Verified locally without connecting to any database, Neon API, Render service, or Shopify store:
  - `npx --no-install prisma validate` (`EXIT_VALIDATE=0`)
  - Local `migration.sql` SHA-256 checksums (`hasCRLF=false` across all 5 files)
  - Full AST & live-inspection parity (`ALL_COLS_IN_DIFF: 166`, `ALL_NONPK_IDXS_IN_DIFF: 43`, `ALL_FKS_IN_DIFF: 9`, `TOTAL_MISMATCHES: 0`, `BASE_AND_ALL_DEFAULT_MISMATCHES: 0`)
  - Part 46E PowerShell `Test-StagingConnectionPair` & `Assert-ExpectedPreDeployStatus` tested against live `08:54:17Z` `PART_45_STAGING_DATABASE_LIVE_INSPECTION.md` (`TEST_PAIR_OK=True`, `ASSERT_STATUS_PASSED=True`)
- **Explicit Safety Confirmation:** Zero migrations (`prisma migrate deploy`, `migrate resolve`, `db push`, reset, or DDL) executed; `.env`, credentials, connection URIs, Render configuration, `render.yaml`, and Neon branch `staging-backup-before-migrations` were never modified or accessed.

**Stopped cleanly pending owner review and explicit confirmation of the Neon/Render checklists above before executing Phase A–C.**
