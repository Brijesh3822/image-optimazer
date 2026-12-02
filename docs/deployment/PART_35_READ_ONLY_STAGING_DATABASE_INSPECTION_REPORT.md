# Part 35 — Read-Only Staging Database Inspection Report

**Final Status:** **`BLOCKED — OWNER ACTION REQUIRED`**

**Inspection Timestamp:** `2026-11-27T23:22:46.2673099+05:30`

**Explicit Safety Statement:** No database writes, migrations (`prisma migrate deploy` / `reset`), schema pushes (`prisma db push`), `CREATE`/`ALTER`/`DROP`/`INSERT`/`UPDATE`/`DELETE`/`TRUNCATE` statements, `.env` edits, Migration 3 file creations, baseline DB writes, or Render deployments occurred.

---

## 1. Phase 1 — Environment Validation & Target Identity Verification

| Variable Name | `Process` Scope | `User` Scope | `Machine` Scope | Status |
| :--- | :--- | :--- | :--- | :--- |
| **`STAGING_DATABASE_URL`** (expected pooled `-pooler` on `ep-shy-leaf-axbe5lhf`) | Missing (`set=False`) | Missing (`set=False`) | Missing (`set=False`) | `BLOCKED — OWNER ACTION REQUIRED` |
| **`STAGING_DIRECT_URL`** (expected direct on `ep-shy-leaf-axbe5lhf`) | Missing (`set=False`) | Missing (`set=False`) | Missing (`set=False`) | `BLOCKED — OWNER ACTION REQUIRED` |

- Because both **`STAGING_DATABASE_URL`** and **`STAGING_DIRECT_URL`** are missing from the agent shell process environment (and `DATABASE_URL` / `DIRECT_URL` were not auto-copied or touched), target identity could not be verified and execution stopped immediately per Phase 1 & Critical Safety Rule #8.
- Baseline database `.env` (`ep-super-term-axa4tszu` / `/neondb`) was **not** queried or modified.

---

## 2. Live Database Inspection Summary (Phases 2–4)

All live SQL checks against `ep-shy-leaf-axbe5lhf` / `image optimazer` (`br-bitter-cake-axgse5lt`) remain unexecuted:

| Phase / Section | Target Reference | Classification | Notes |
| :--- | :--- | :--- | :--- |
| **Phase 2 — Database Identity SQL** (`current_database()`, `current_user`, `inet_server_addr()`, `version()`) | `ep-shy-leaf-axbe5lhf` / `/image%20optimazer` | `NOT RUN` | Blocked on missing `STAGING_DATABASE_URL` & `STAGING_DIRECT_URL` |
| **Actual Staging Table Count** | Public schema tables | `NOT RUN` | Cannot confirm `0`, `6`, `10`, or unexpected count |
| **Actual `_prisma_migrations` History** | Expected `20260811154931_init`, `20260814162455_add_shopify_session_user_id` | `NOT RUN` | Blocked on missing staging env vars |
| **Enum Comparison** | Expected 5 enums (`ImageStatus`, `JobStatus`, `OptimizationRecordStatus`, `PlanTier`, `SubscriptionStatus`) in [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma) | `NOT RUN` | Live `pg_type`/`pg_enum` check unexecuted |
| **Column Comparison** | Expected 10 models (`Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings`, `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`) | `NOT RUN` | Live `information_schema.columns` check unexecuted |
| **Constraint & Foreign Key Comparison** | Expected 10 PKs, 9 unique constraints/indexes, 6 `ON DELETE CASCADE` FKs | `NOT RUN` | Live `table_constraints`/`referential_constraints` check unexecuted |
| **Index Comparison** | Expected 47 app PK/unique/indexes (including `OptimizationJob_shopId_imageId_idx`) | `NOT RUN` | Live `pg_indexes` check unexecuted |
| **Scenario Classification** (A / B / C / D) | Fresh (`0`), Partial (`6`), Full (`10`), or Drifted | `NOT RUN` | Cannot classify without live staging evidence |

---

## 3. Recommended Next Action (Owner Action Required Without Pasting Secrets in Chat)

### Option A — Set Temporary Windows `"User"` Environment Variables Using `Read-Host -AsSecureString`
Because each tool command runs in a fresh PowerShell process, `"Process"` variables set inside a separate user PowerShell window are invisible to agent commands. Setting `"User"` variables safely via masked prompt allows read-only SQL inspection here without writing `.env`, without touching Git, and without passing credentials in chat or command logs:

```powershell
function Set-UserSecretEnvVar($name) {
    $secure = Read-Host "Enter $name" -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try {
        $value = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
        [Environment]::SetEnvironmentVariable($name, $value, "User")
    }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    }
}

# Enter POOLED URI (hostname MUST contain ep-shy-leaf-axbe5lhf-pooler):
Set-UserSecretEnvVar "STAGING_DATABASE_URL"
# Enter DIRECT URI (hostname MUST contain ep-shy-leaf-axbe5lhf without -pooler):
Set-UserSecretEnvVar "STAGING_DIRECT_URL"
```

After running those two prompts (and confirming `STAGING_DATABASE_URL` has `-pooler` while `STAGING_DIRECT_URL` does **not**), reply here to run the Part 35 read-only inspection (`User` variables can be cleared immediately afterward via `[Environment]::SetEnvironmentVariable(..., $null, "User")`).

### Option B — Run Read-Only Inspection in Your Same `"Process"` Shell
Alternatively, inside your `"Process"` PowerShell window where `STAGING_DATABASE_URL` and `STAGING_DIRECT_URL` are entered, run a read-only SQL query using `process.env.STAGING_DIRECT_URL` and paste back **only the non-secret table/enum/index/migration JSON** (never any connection string or password).

