# Part 26 — Neon Staging Database Verification & Provisioning Guide

## 1. Current Verification Status

**Status:** **`BLOCKED — OWNER ACTION REQUIRED`**

- **Neon CLI (`neonctl`):** Not installed (`neonctl: False`)
- **Neon API Credentials (`NEON_API_KEY`):** Not configured in environment
- **Automated Branch Creation:** Skipped intentionally (requires verified Neon Console authentication; never use unverified APIs or production credentials for staging)

---

## 2. Live Baseline Database Audit (Read-Only)

Direct read-only inspection of `pg_settings` via the configured `.env` endpoints confirmed the following baseline Neon instance without exposing passwords or connection URIs:

| Setting / Check | Observed Value | Interpretation |
| :--- | :--- | :--- |
| `neon.project_id` | `quiet-math-77307046` | Active Neon Project |
| `neon.branch_id` | `br-odd-bread-axnyo3gs` | Current baseline branch (`main` / primary) |
| `neon.endpoint_id` | `ep-super-term-axa4tszu` | Baseline compute endpoint identifier |
| `neon.compute_mode` | `primary` | Read-write primary compute node |
| `neon.timeline_id` | `64aa7ccb9094e725719f5534c4538e12` | Current storage timeline |
| `DATABASE_URL` host | `ep-super-term-axa4tszu-pooler.c-4.us-east-2.aws.neon.tech` | Pooled baseline host (`-pooler`) |
| `DIRECT_URL` host | `ep-super-term-axa4tszu.c-4.us-east-2.aws.neon.tech` | Direct baseline host (no `-pooler`) |

### Database Contents Check on Baseline Branch:
- Contains `image-optimazer.myshopify.com` (`5` products, `31` images, `2,166` optimization jobs, active `FREE` subscription, offline session `offline_image-optimazer.myshopify.com`).
- Contains residual `test-*` shop records from earlier automated test runs (`3,160` total `ImageOptimization` rows).
- **Conclusion:** Endpoint `ep-super-term-axa4tszu` (`br-odd-bread-axnyo3gs`) is the **existing baseline branch**, NOT a newly isolated staging branch.

---

## 3. Exact Owner Instructions — Create Dedicated Neon `staging` Branch

Follow these exact steps in the Neon Console to resolve Blocker B2 without touching production data:

1. **Log in to Neon Console:**
   - Open [https://console.neon.tech](https://console.neon.tech) and authenticate with your Neon account.
   - Open Project **`image-optimizer`** (Project ID: `quiet-math-77307046`, Region: AWS `us-east-2`).
2. **Verify Intended Parent Branch:**
   - Open **Branches** in the left sidebar.
   - Confirm your baseline branch (`main` / branch ID `br-odd-bread-axnyo3gs`, endpoint `ep-super-term-axa4tszu`) is healthy and note its endpoint ID so you can verify staging uses a **different** endpoint ID.
3. **Create the Dedicated `staging` Branch:**
   - Click **New Branch**.
   - **Branch Name:** `staging`
   - **Parent Branch:** `main` (`br-odd-bread-axnyo3gs`)
   - **Data / Time Point:** `Head` (inherits the 2 applied Prisma migrations)
   - Click **Create Branch**.
4. **Obtain Dual Staging Connection Strings:**
   - Select the new **`staging`** branch and open **Connection Details** (`neondb`, role `neondb_owner`).
   - **Pooled URL (`DATABASE_URL`):** Toggle **Connection pooling ON** and copy the URI. Confirm the hostname starts with a **new** endpoint ID (different from `ep-super-term-axa4tszu`) and includes `-pooler` (e.g., `ep-<staging-id>-pooler.c-4.us-east-2.aws.neon.tech`).
   - **Direct URL (`DIRECT_URL`):** Toggle **Connection pooling OFF** and copy the URI. Confirm it uses the **exact same new staging endpoint ID** without `-pooler` (e.g., `ep-<staging-id>.c-4.us-east-2.aws.neon.tech`).
   - **Do NOT paste either connection string into chat, Git, or documentation.**
5. **Confirm Staging Endpoint Isolation & Apply Migrations:**
   - Configure `DATABASE_URL` and `DIRECT_URL` in Render staging environment (Phase 3) — or test locally in an untracked staging shell session only after verifying the endpoint ID differs from `ep-super-term-axa4tszu`.
   - Verify schema and migrations against the staging target:
     ```bash
     npx prisma validate
     npx prisma migrate status
     npx prisma migrate deploy
     ```

---

## 4. Verification Checklist

| Requirement | Expected State | Current Status |
| :--- | :--- | :---: |
| Parent branch verified | `br-odd-bread-axnyo3gs` (`ep-super-term-axa4tszu`) identified | **PASS — LIVE EVIDENCE** |
| Dedicated `staging` branch exists | Separate branch `staging` visible in Neon Console | **BLOCKED — OWNER ACTION REQUIRED** |
| Separate staging endpoint ID | Staging endpoint differs from `ep-super-term-axa4tszu` | **BLOCKED — OWNER ACTION REQUIRED** |
| Pooled `DATABASE_URL` configured | Staging URL includes `-pooler` | **BLOCKED — OWNER ACTION REQUIRED** |
| Direct `DIRECT_URL` configured | Same staging endpoint without `-pooler` | **BLOCKED — OWNER ACTION REQUIRED** |
| Migrations applied on staging | `prisma migrate deploy` verified against staging branch | **NOT RUN** (waiting on staging branch) |

