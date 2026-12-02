# Part 46C — Staging Migration & Safe Render Deployment Runbook (Updated for Part 46D & Part 46E)

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Target Environment:** Neon `staging` branch (`br-bitter-cake-axgse5lt` / database `neondb`) & Render staging (`develop`)  
**Safety Policy:** **Never** store, log, print, commit, or persist database passwords or full connection URIs in files, `.env`, Git, or shell command history. **Never** run staging commands against `.env` or protected baseline (`ep-super-term-axa4tszu`).

---

## Status Distinction Guide

- **[VERIFIED OFFLINE]:** Directly verified on repository files, Prisma AST parity checks, Prisma v6.19.3 CLI status-formatting inspection, and local offline tooling in Parts 46–46E (plus recorded Part 45B baseline snapshot at `2026-12-02T06:30:59.304Z`).
- **[EXPECTED LIVE RESULT]:** Deterministic expected live staging outcome after `prisma migrate deploy` — **not yet executed or observed against Neon `staging`**.
- **[OWNER ACTION REQUIRED]:** Manual operational action the owner must perform or verify before continuing.
- **[STOP CONDITION]:** Hard abort trigger requiring immediate halt with web and worker stopped.

---

## 1. Pre-Deployment Checklist `[OWNER ACTION REQUIRED]`

- [ ] **[VERIFIED OFFLINE]** Part 46, Part 46A, Part 46B, Part 46C, Part 46D, and Part 46E local validations passed (`prisma validate`, `prisma generate`, `typecheck`, `lint`, `build`, static SQL/transaction checks, exact hostname tests, synthetic status parser tests).
- [ ] **[OWNER ACTION REQUIRED]** Confirm latest `develop` commit with hardened atomic (`BEGIN;` / `COMMIT;`) Migrations A–C (`20261202120000`, `20261202120100`, `20261202120200`), updated `prisma/schema.prisma`, and read-only-transaction [`scripts/inspect-staging-readonly.ts`](file:///d:/project/image-optimazer/scripts/inspect-staging-readonly.ts) is checked out cleanly.
- [ ] **[OWNER ACTION REQUIRED]** Copy or archive [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) before re-running `inspect-staging-readonly.ts` (which overwrites that report path).
- [ ] **[OWNER ACTION REQUIRED]** Quiesce manual staging bulk/file optimization runs during the migration window because transactional `CREATE INDEX` holds brief `SHARE` locks on `OptimizationJob` and `Image`.

---

## 2. Neon Staging Target, Credential Rotation & Pre-Migration Backup `[OWNER ACTION REQUIRED]`

1. **Verify Neon Staging Identity in Neon Console:**
   - Project: `image optimazer`
   - Branch: `staging` (`br-bitter-cake-axgse5lt`, parent `production`)
   - Expected Pooled Host: `ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech`
   - Expected Direct Host: `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech`
   - Expected Database Name: **`neondb`** *(NEVER `/image%20optimazer`, which holds 0 tables and fails Prisma URI parsing)*
   - Forbidden Baseline Host (DO NOT ACCESS): `ep-super-term-axa4tszu`

2. **Rotate Staging Password First:**
   - Rotate `neondb_owner` password in Neon Console **before** entering session URIs or updating Render staging environment variables.
   - Update `DATABASE_URL` (pooled host + `/neondb?sslmode=require...`) and `DIRECT_URL` (direct host + `/neondb?sslmode=require...`) on **both** `shopify-image-optimizer-staging` and `shopify-image-optimizer-worker-staging` in Render Dashboard.

3. **Confirm Neon Restore Point / Backup Branch BEFORE Running DDL:**
   - In **Neon Console -> Branches -> `staging` (`br-bitter-cake-axgse5lt`) -> Backup & Restore** (or **Create child branch**), create a named restore point / child branch (e.g., `staging-pre-part46-backup`) from current head LSN and confirm its creation succeeds before touching DDL.
   - **Why required:** Even though each individual migration runs inside an atomic `BEGIN; ... COMMIT;` transaction, if Migration A commits and Migration B or C fails—or if a post-deploy runtime issue emerges—a confirmed pre-migration Neon branch backup gives immediate point-in-time recovery across the whole migration sequence without risky manual `DROP`/`ALTER` surgery.

---

## 3. Safe Render Deployment Order & Stopping Worker/Web First `[OWNER ACTION REQUIRED]`

[`render.yaml`](file:///d:/project/image-optimazer/render.yaml) deploys two services tracking `develop`:
- **Web (`shopify-image-optimizer-staging`):** `startCommand: npm run setup && npm run start` (`prisma generate && node scripts/ensure-prisma-commonjs.cjs && prisma migrate deploy`), health check `/health`.
- **Worker (`shopify-image-optimizer-worker-staging`):** `startCommand: npm run worker:start` (`node ./build/worker/optimization.worker.mjs`).

**Why Render Auto-Deploy Alone Is Unsafe `[VERIFIED OFFLINE]`:**
- Render builds and deploys web and worker concurrently without cross-service ordering.
- Regenerated `app/generated/prisma` Client implicitly `SELECT`s new `OptimizationJob` (Part 39) and `Subscription` (Part 42) columns on ORM calls without `select:` (`getOrCreateShopSubscription`, `queue.server.ts`, `api.optimization.bulk.ts`, `api.optimize-file.ts`, `api.sync-products.ts`, `productWebhook.server.ts`). Running new web code against a pre-migration database causes Prisma `P2022`; running new worker code causes `SCHEMA_MIGRATION_REQUIRED` exit `1`.

**Required Pre-Migration Stops:**
1. **Suspend Worker (`shopify-image-optimizer-worker-staging`):** In Render Dashboard -> Settings -> **Suspend Service**. Wait up to `WORKER_SHUTDOWN_GRACE_MS=25000` and confirm logs show `worker_stopping` -> `worker_stopped`.
2. **Ensure Updated Web Is Not Serving Yet:** Temporarily disable Auto-Deploy on `shopify-image-optimizer-staging` (or complete database migration before pushing/deploying the updated `develop` commit). Do **not** let the updated web build serve requests until migration verification succeeds.

---

## 4. Required Environment Variables (Names Only — Never Print Values)

### A. Render Staging Services (`web` and `worker`)
- `NODE_ENV` (`production`)
- `DATABASE_URL` *(staging pooled host `ep-shy-leaf-axbe5lhf-pooler.../neondb`, `sslmode=require`)*
- `DIRECT_URL` *(staging direct host `ep-shy-leaf-axbe5lhf.../neondb`, `sslmode=require`)*
- `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SCOPES`, `SHOPIFY_BILLING_TEST`, `ALLOW_TEST_LOOPBACK`
- Worker tuning env vars defined in [`render.yaml`](file:///d:/project/image-optimazer/render.yaml#L44-L61): `WORKER_CONCURRENCY`, `WORKER_POLL_INTERVAL_MS`, `WORKER_LEASE_DURATION_MS`, `WORKER_HEARTBEAT_INTERVAL_MS`, `WORKER_RECOVERY_INTERVAL_MS`, `WORKER_MAX_RETRIES`, `WORKER_RETRY_BASE_DELAY_MS`, `WORKER_RETRY_MAX_DELAY_MS`, `WORKER_SHUTDOWN_GRACE_MS`

### B. Owner PowerShell Session Variables (Process Scope Only)
- `STAGING_DATABASE_URL`, `STAGING_DIRECT_URL`
- Temporarily scoped `DATABASE_URL`, `DIRECT_URL` (assigned strictly during migration execution from validated staging variables inside `try { ... } finally { ... }`, overriding `.env` only inside that single PowerShell process and cleared immediately afterwards).

---

## 5. Safe Masked PowerShell Credential-Entry & Migration Procedure `[OWNER ACTION REQUIRED]`

### Credential Memory & Scope Limitations (`Read-Host -AsSecureString`) `[VERIFIED OFFLINE]`
- `Read-Host -AsSecureString` masks terminal keystrokes/paste and keeps pasted URIs out of PSReadLine command history (`ConsoleHost_history.txt`).
- `SecureString` **cannot** be passed directly to Prisma CLI or Node; converting it to a plain .NET `System.String` inside the PowerShell process is necessary to assign `STAGING_DATABASE_URL`, `STAGING_DIRECT_URL`, `DATABASE_URL`, and `DIRECT_URL`.
- Once converted, the resulting managed .NET `string` and `Process`-scoped environment variables exist as **plaintext in process memory** (and are inherited by child Prisma/Node processes during execution).
- `Marshal.ZeroFreeBSTR` clears the temporary unmanaged BSTR buffer, **but does not erase or guarantee overwriting immutable managed .NET `string` copies**.
- Clearing environment variables (`Remove-Item Env:\...`) and temporary variables (`Remove-Variable`) in `finally` blocks prevents subsequent shell commands/child processes from reading them, **but is NOT a cryptographic memory wipe**—close the PowerShell window immediately after Step 5.2 completes so OS process termination reclaims process memory.
- Never write connection strings to `.env`, disk files, Git, logs, or shell command history.

**Required Working Directory:** `D:\project\image-optimazer`

### Step 5.1 — Exact Identity Validation & Pre-Migration Read-Only Inspection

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

**[STOP CONDITION]:** Stop immediately (variables are already cleared on error) if exit code `!= 0` or output does not match `host='ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech'`, `database='neondb'`, `transaction_read_only='on'`, `rolled_back=true`, `_prisma_migrations=2` (`20260811154931_init`, `20260814162455_add_shopify_session_user_id`), and `Scenario 3 — Partially migrated or drifted schema`.

### Step 5.2 — Fail-Closed Migration Status Preflight, Deploy & Post-Deploy Verification

**Important Note on Prisma v6.19.3 `prisma migrate status` Output `[VERIFIED OFFLINE]`:**
- Direct inspection of Prisma CLI (`node_modules/prisma/build/index.js`) shows `prisma migrate status` exits `1` for **all four** non-current states (`databaseIsBehind`, `historiesDiverge`, `failedMigrationNames`, and unmanaged database) and prints **only the unapplied/pending migration names**, omitting the 2 already-applied historical migration names from stdout.
- Therefore, preflight below **refuses** to accept `$LASTEXITCODE -eq 1` blindly: it (1) verifies the exact `2` applied historical migrations from Step 5.1's read-only database inspection report ([`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md)), (2) parses sanitized `prisma migrate status` output to prove `5 migrations found in prisma/migrations`, zero failure/divergence messages, and **exact** 3 expected pending migration names (`20261202120000`, `20261202120100`, `20261202120200`), (3) displays sanitized output without credentials, and (4) requires explicit manual owner confirmation (`DEPLOY`) before executing `prisma migrate deploy`.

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

---

## 6. Before & After Database Count Reconciliation

| Metric | Pre-Migration Verified Baseline *(Part 45B Live Report)* | Post-Migration `[EXPECTED LIVE RESULT]` | Delta Calculation Explanation |
|---|---|---|---|
| **Completed `_prisma_migrations` rows** | **`2`** (`init`, `add_shopify_session_user_id`) | **`5`** | `+3` atomic migrations: `20261202120000` (Migration A), `20261202120100` (Migration B), `20261202120200` (Migration C) |
| **Application tables (`public`)** | **`10`** (`11` total incl. `_prisma_migrations`) | **`11`** (`12` total incl. `_prisma_migrations`) | `+1` table created by Migration C: `BillingEvent` |
| **Enums (`public`)** | **`5`** | **`5`** | Unchanged (`OptimizationRecordStatus` including `'SKIPPED'`, `PlanTier`, `SubscriptionStatus`, `ImageStatus`, `JobStatus`) |
| **Foreign keys (`public`)** | **`8`** | **`9`** | `+1` FK created by Migration C: `BillingEvent_shopId_fkey` (`shopId -> Shop.id`, `CASCADE`) |
| **Total indexes (`public` `pg_indexes`)** | **`47`** (`10` app PKs + `_prisma_migrations_pkey` + `36` non-PK) | **`55`** (`11` app PKs + `_prisma_migrations_pkey` + `43` non-PK) | `47` baseline `+ 1` (`OptimizationJob_shopId_imageId_idx` in M-A) `+ 3` (`status_nextRunAt_createdAt`, `status_leaseExpiresAt`, `workerId_status` in M-B) `+ 4` (`BillingEvent_pkey`, `BillingEvent_webhookDeliveryId_key`, `BillingEvent_shopId_createdAt_idx`, `BillingEvent_shopifySubscriptionId_idx` in M-C) `= 55` |

> **Important:** The "Post-Migration" column reflects `[VERIFIED OFFLINE]` schema parity math (`55 = 11 + 1 + 43`) and `[EXPECTED LIVE RESULT]` after deployment — **live post-migration staging verification has not yet occurred**.

---

## 7. Web & Worker Startup Sequence and Health Checks `[OWNER ACTION REQUIRED]`

1. **Deploy Updated Web Service First (`shopify-image-optimizer-staging`):**
   - Strictly after Step 5.2 prints `Scenario 4 — Fully reconciled schema`, `_prisma_migrations=5`, `Tables: 11`, `Foreign Keys: 9`, and `Indexes: 55`, trigger Manual Deploy / re-enable Auto-Deploy on `shopify-image-optimizer-staging`.
   - `npm run setup` runs `prisma migrate deploy` as a clean no-op (`No pending migrations to apply`) before `npm run start`.
   - Verify health check: `GET https://<staging-web-domain>/health` returns HTTP `200` (`{"status":"healthy","services":{"database":{"status":"connected"}}}`).

2. **Resume & Deploy Updated Worker Service Last (`shopify-image-optimizer-worker-staging`):**
   - Strictly after `/health` passes on web, click **Resume Service** -> **Manual Deploy (Latest Commit on `develop`)** on `shopify-image-optimizer-worker-staging`.
   - Inspect structured JSON logs in Render Worker Logs:
     - `[EXPECTED LIVE RESULT]` `"event":"worker_starting"` -> `verifyStartupPreflight()` passes all 7 `OptimizationJob` lease columns -> `"event":"worker_started"`.
     - **Zero** `"event":"worker_schema_mismatch"` or `SCHEMA_MIGRATION_REQUIRED` messages.
     - Optional internal `WORKER_HEALTH_PORT` `/readyz` returns `200` (`schemaReady: true, dbConnected: true`).

---

## 8. Mandatory Stop Conditions

Halt immediately and **keep both web and worker stopped** if ANY condition triggers:
- Pre-flight URI check fails exact equality (`ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech` / `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech`, `/neondb`, `sslmode=require`) or detects baseline `ep-super-term-axa4tszu`.
- `prisma migrate status` reports failed migration, diverged history, unmanaged database, unexpected applied/pending migration names, or exit code other than strict `1` (with 3 expected pending migrations) before deploy.
- `inspect-staging-readonly.ts` fails `transaction_read_only='on'` enforcement or returns unexpected baseline schema drift.
- `prisma migrate deploy` returns non-zero exit code or raises any `Reconciliation parity error` / `Part 39 migration error` / `Part 42 migration error`.
- Post-deploy `prisma migrate status` shows failed/pending migrations or `inspect-staging-readonly.ts` fails to classify **`Scenario 4 — Fully reconciled schema`** (`5` migrations, `11` tables, `5` enums, `9` FKs, `55` indexes).
- Web `/health` returns `503` or `P2022`, or worker emits `worker_schema_mismatch`.

---

## 9. Failure Matrix, `_prisma_migrations` Inspection & Recovery Rules

### Scenario A: Migration A (`20261202120000`) Succeeds, Migration B (`20261202120100`) Fails
- **Database State:** Migration A is atomically committed (`_prisma_migrations` has 3 finished rows: M1, M2, A; `OptimizationJob_shopId_imageId_idx` exists). Because Migration B is wrapped in `BEGIN; ... COMMIT;`, B rolls back completely on any DDL or Section 3 guard failure—leaving **no** partial Part 39 columns or worker indexes on `OptimizationJob`. `_prisma_migrations` contains a failed row for `20261202120100_add_part39_worker_lease_queue` (`finished_at IS NULL`, `logs` populated), and Prisma stops before attempting Migration C.
- **Runtime Impact:** Keep worker suspended (`verifyStartupPreflight()` would fail) and do **not** deploy new web build (Prisma Client `OptimizationJob` queries would hit `P2022`).

### Scenario B: Migrations A & B Succeed, Migration C (`20261202120200`) Fails
- **Database State:** Migrations A and B remain cleanly committed (`_prisma_migrations` has 4 finished rows). Migration C's `BEGIN; ... COMMIT;` rolls back completely—leaving **no** partial `Subscription` Part 42 columns, no `BillingEvent` table, and no partial FK/indexes. `_prisma_migrations` contains a failed row for `20261202120200_add_part42_billing_events_and_pending_fields` (`finished_at IS NULL`, `logs` populated).
- **Runtime Impact:** Keep worker suspended and new web stopped (`getOrCreateShopSubscription` `include: { subscription: true }` would fail with `P2022`).

### How to Inspect `_prisma_migrations` Safely After Failure
1. Run read-only inspection (`npx tsx scripts/inspect-staging-readonly.ts` inside verified `SET TRANSACTION READ ONLY` transaction) and check `Section 4. Prisma Migration History` in [`PART_45_STAGING_DATABASE_LIVE_INSPECTION.md`](file:///d:/project/image-optimazer/docs/production/PART_45_STAGING_DATABASE_LIVE_INSPECTION.md) (`finished_at`, `rolled_back_at`, `applied_steps_count`, `has_logs`).
2. Or run `npx --no-install prisma migrate status` (with staging process env vars), or execute a single read-only query in **Neon Console -> SQL Editor (`staging` / `neondb`)**:
   ```sql
   SELECT migration_name, started_at, finished_at, rolled_back_at, applied_steps_count, logs
   FROM "_prisma_migrations"
   ORDER BY started_at ASC;
   ```

### Why You Must NEVER Blindly Run `prisma migrate resolve`
- Running `prisma migrate resolve --applied "<name>"` after a rolled-back failure forces Prisma to treat missing columns/tables (`workerId`, `BillingEvent`, `pendingPlan`) as applied forever, causing immediate production/staging `P2022` and `SCHEMA_MIGRATION_REQUIRED` crashes.
- Running `prisma migrate resolve --rolled-back "<name>"` blindly when failure was caused by a schema drift / parity guard error (`RAISE EXCEPTION`) ignores the underlying conflict and immediately fails again on retry.

### Retry vs Manual Review / Neon Restore Decision Rule
- **Retry ONLY IF ALL are true:**
  1. `_prisma_migrations.logs` confirms a transient infrastructure error (connection drop, cold-start timeout, lock timeout)—**not** a `parity error` or SQL schema conflict.
  2. Read-only `inspect-staging-readonly.ts` confirms the failed migration's DDL rolled back completely with zero partial columns/tables left behind.
  3. You explicitly execute `npx --no-install prisma migrate resolve --rolled-back "<exact_failed_migration_name>"`, re-verify `prisma migrate status`, and then re-run `npx --no-install prisma migrate deploy`.
- **Manual Review / Neon Restore Required IF:**
  - Failure came from a `Reconciliation parity error`, `Part 39 migration error`, or `Part 42 migration error` guard, an unexpected existing object conflict, or unclear `_prisma_migrations` logs.
  - Keep web and worker stopped, diagnose root cause offline, or restore Neon `staging` branch `br-bitter-cake-axgse5lt` to the pre-migration backup snapshot created in Section 2.

---

## 10. Recommended Future `render.yaml` Improvement `[OWNER APPROVAL ONLY — NOT MODIFIED]`

In a separate future change after owner approval, move `prisma migrate deploy` out of `shopify-image-optimizer-staging`'s `startCommand` into Render's `preDeployCommand` (or a CI release gate prior to web/worker deploy) so Render completes migrations before booting either updated container.
