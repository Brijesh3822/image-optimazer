# Part 26 — Render Staging Deployment Verification & Runbook

## 1. Current Deployment Status

**Status:** **`BLOCKED — OWNER ACTION REQUIRED`**

- **Live HTTP Probe (`https://shopify-image-optimizer-staging.onrender.com/health`):** Returned **HTTP 404 Not Found** (`The remote server returned an error: (404) Not Found.`).
- **Render CLI / API Key:** Not present in environment (`render: False`, no `RENDER_API_KEY`).
- **GitHub Sync Prerequisite:** `origin/develop` (`bc54ede`) does not yet include `render.yaml` or the local uncommitted application changes.

---

## 2. Repository & Blueprint Readiness Verification

Inspection of [`render.yaml`](file:///D:/project/image-optimazer/render.yaml) and [`Dockerfile`](file:///D:/project/image-optimazer/Dockerfile) confirmed the following configuration:

| Parameter | Value in `render.yaml` | Staging Compliance |
| :--- | :--- | :---: |
| **Service Name** | `shopify-image-optimizer-staging` | Verified |
| **Type & Runtime** | `web` / `node` | Verified |
| **Plan & Region** | `starter` / `ohio` (colocated with Neon `us-east-2`) | Verified |
| **Branch** | `develop` | Verified |
| **Build Command** | `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build` | Verified |
| **Start Command** | `npm run setup && npm run start` | Verified |
| **Health Check Path** | `/health` | Verified |
| `NODE_ENV` | `production` | Verified |
| `PORT` | `"3000"` | Verified |
| `SHOPIFY_BILLING_TEST` | `"true"` | **Safe** |
| `ALLOW_TEST_LOOPBACK` | `"false"` | **Safe** |
| `SCOPES` | `read_products,write_products,read_files,write_files` | Verified |

---

## 3. Exact Owner Instructions — Provision Render Staging Service

### Step 1: Commit and Push Verified Code to `origin/develop`
Because Render Blueprints read `render.yaml` and source code from GitHub `origin/develop`, first push the verified working tree changes (ensuring `.env`, `.shopify/`, and `prisma/dev.sqlite` remain excluded/untracked):
1. Review `git status` to ensure `.env` is NOT included.
2. Stage and commit the clean application code, `render.yaml`, `Dockerfile`, and `shopify.app.staging.toml`.
3. Push to `origin/develop`.

### Step 2: Create the Render Blueprint Service
1. Log into [https://dashboard.render.com](https://dashboard.render.com).
2. Click **New +** > **Blueprint**.
3. Select repository **`Brijesh3822/image-optimazer`** and branch **`develop`**.
4. Confirm Render detects service `shopify-image-optimizer-staging` from `render.yaml`.

### Step 3: Enter Private Staging Environment Variables (`sync: false`)
Enter ONLY staging-specific credentials (never production values, and never paste secrets into chat):
- `DATABASE_URL`: Neon `staging` branch **pooled** (`-pooler`) URL from Phase 2.
- `DIRECT_URL`: Neon `staging` branch **direct** (no `-pooler`) URL from Phase 2.
- `SHOPIFY_API_KEY`: Staging app Client ID from Phase 4.
- `SHOPIFY_API_SECRET`: Staging app Client Secret from Phase 4.
- `SHOPIFY_APP_URL`: Permanent HTTPS URL assigned by Render (e.g., `https://shopify-image-optimizer-staging.onrender.com`).

Confirm Blueprint variables remain:
- `NODE_ENV=production`
- `SHOPIFY_BILLING_TEST=true`
- `ALLOW_TEST_LOOPBACK=false`

### Step 4: Deploy & Verify Public Endpoints
Click **Apply**, wait for build + `npm run setup` (`prisma migrate deploy`) + `react-router-serve` startup, then verify:
- `GET https://<render-staging-domain>/health` -> HTTP `200`, `status: "healthy"`, `services.database.status: "connected"`, no secrets/hostnames exposed.
- `GET https://<render-staging-domain>/privacy` -> HTTP `200`.
- `GET https://<render-staging-domain>/terms` -> HTTP `200`.
- `GET https://<render-staging-domain>/support` -> HTTP `200`.

---

## 4. Verification Matrix

| Check | Expected Result | Current Status |
| :--- | :--- | :---: |
| `origin/develop` contains `render.yaml` & latest code | Pushed to GitHub `develop` | **BLOCKED — OWNER ACTION REQUIRED** |
| Render Blueprint provisioned | Web service live on permanent HTTPS URL | **BLOCKED — OWNER ACTION REQUIRED** |
| Staging env vars configured | Dedicated Neon staging URLs + staging Shopify keys + `SHOPIFY_BILLING_TEST=true` | **BLOCKED — OWNER ACTION REQUIRED** |
| `GET /health` | HTTP 200 with DB connectivity & zero secrets | **NOT RUN** (current probe returns 404) |
| `GET /privacy`, `/terms`, `/support` | HTTP 200 HTML responses | **NOT RUN** (service not provisioned) |

