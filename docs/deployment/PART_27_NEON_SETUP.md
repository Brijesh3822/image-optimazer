# Part 27 — Owner-Guided Neon Staging Database Setup

## 1. Current Status

**Status:** **`BLOCKED — OWNER ACTION REQUIRED`**

- **Neon CLI / API Credentials:** Not present in this environment (`neonctl` absent, no `NEON_API_KEY`).
- **Existing Baseline Branch Observed Read-Only:**
  - Project ID: `quiet-math-77307046` (AWS `us-east-2`)
  - Baseline Branch ID: `br-odd-bread-axnyo3gs`
  - Baseline Endpoint ID: `ep-super-term-axa4tszu` (`ep-super-term-axa4tszu.c-4.us-east-2.aws.neon.tech`)
  - Local `.env` points to this baseline branch and **must never** be reused for Render staging.

---

## 2. Exact Owner Instructions (Neon Console)

1. Open [https://console.neon.tech](https://console.neon.tech) and sign in.
2. Select project **`image-optimizer`** (`quiet-math-77307046`).
3. Open **Branches** > **New Branch**.
4. Configure the staging branch:
   - **Branch Name:** `staging`
   - **Parent Branch:** `main` (`br-odd-bread-axnyo3gs`)
   - **Point in Time:** `Head`
5. Click **Create Branch**.
6. Select the **`staging`** branch and open **Connection Details** (`neondb`, role `neondb_owner`):
   - **Pooled Connection (`DATABASE_URL`):** Toggle **Connection pooling ON**, copy the URI, and confirm its hostname uses a **new endpoint ID** (not `ep-super-term-axa4tszu`) with `-pooler`.
   - **Direct Connection (`DIRECT_URL`):** Toggle **Connection pooling OFF**, copy the URI, and confirm it uses the **same new staging endpoint ID** without `-pooler`.
7. Add both values directly in the Render Dashboard environment settings for `shopify-image-optimizer-staging` (Phase 6). Never paste credentials into chat, source code, or documentation.

---

## 3. Post-Provisioning Migration Verification

Only **after** confirming both URLs reference the new `staging` branch endpoint:
- Render's `startCommand` (`npm run setup && npm run start`) automatically runs `prisma migrate deploy` against `DIRECT_URL` on boot.
- To verify manually against staging credentials (never against production):
  ```bash
  npx --no-install prisma validate
  npx --no-install prisma migrate status
  ```
- Confirm `Datasource "db"` shows the **staging** endpoint ID (not `ep-super-term-axa4tszu`) and outputs `2 migrations found in prisma/migrations; Database schema is up to date!`.

