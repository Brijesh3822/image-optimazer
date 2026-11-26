# Part 21 — Staging Deployment Operational Runbook

## 1. Overview & Operational Scope

This runbook provides the step-by-step standard operating procedure for deploying the **Shopify Image Optimizer** application to a public HTTPS staging environment (hosted on **Render** with **Neon Serverless PostgreSQL**).

---

## 2. Pre-Deployment Prerequisites

Before commencing deployment, ensure you have:
1. **GitHub Access:** Commit and push rights to `https://github.com/Brijesh3822/image-optimazer.git` on the `develop` branch.
2. **Neon Account:** Access to the Neon console (`https://console.neon.tech`) managing the `image-optimizer` project.
3. **Render Account:** Access to the Render dashboard (`https://dashboard.render.com`).
4. **Shopify Partner Account:** Access to create or configure draft/staging apps in the Shopify Partner Dashboard (`https://partners.shopify.com`).
5. **Shopify Development Store:** At least one active development store populated with sample products and images.

---

## 3. Phase 1: Git & Branch Hygiene

1. Ensure all local changes are committed and your working directory is clean:
   ```bash
   git status --short
   ```
2. Verify that no `.env`, `.env.local`, or credential files are tracked by Git:
   ```bash
   git ls-files .env*
   # MUST return only: .env.example
   ```
3. Push your latest commits to the `develop` branch:
   ```bash
   git push origin develop
   ```

---

## 4. Phase 2: Staging Database Provisioning (Neon)

To protect production and local development data from accidental modification or deletion during staging testing:

1. Log into your [Neon Console](https://console.neon.tech).
2. Open the project `image-optimizer`.
3. In the left navigation, click **Branches**.
4. Click **New Branch**, name it `staging`, and set the parent branch to `main`.
5. Once created, copy the connection details:
   - **Pooled connection string** (set as `DATABASE_URL`):
     ```
     postgresql://<username>:<password>@ep-staging-xxxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```
   - **Direct connection string** (set as `DIRECT_URL`):
     ```
     postgresql://<username>:<password>@ep-staging-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```

---

## 5. Phase 3: Staging Host Deployment (Render Web Service)

### Option A: Native Node.js Web Service (Recommended)

1. In the [Render Dashboard](https://dashboard.render.com), click **New + > Web Service**.
2. Connect the Git repository: `Brijesh3822/image-optimazer`.
3. Set the service parameters:
   - **Name:** `shopify-image-optimizer-staging`
   - **Region:** Ohio (US East) — *(matching AWS us-east-2 Neon location)*
   - **Branch:** `develop`
   - **Runtime:** `Node`
   - **Build Command:**
     ```bash
     npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build
     ```
   - **Start Command:**
     ```bash
     npm run setup && npm run start
     ```
     *(Note: `npm run setup` automatically executes `prisma migrate deploy` prior to launching the server).*
   - **Instance Type:** Starter (0.5 CPU, 512 MB RAM or 1 GB RAM recommended for Sharp image processing).

4. **Health Check Path:**
   - Under **Advanced Settings**, set **Health Check Path** to `/health`.

---

### Option B: Docker Container Deployment

If deploying via Render's Docker runtime or Railway:

1. Select **Environment: Docker**.
2. The service uses the multi-stage [`Dockerfile`](file:///d:/project/image-optimazer/Dockerfile) in the root directory.
3. Render automatically executes `npm run docker-start` on container startup.
4. Set **Health Check Path** to `/health`.

---

## 6. Phase 4: Staging Environment Variables

In the Render Dashboard under your Web Service's **Environment** tab, add the following variables:

| Key | Staging Value | Notes / Safety Rule |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Enforces production React Router optimizations |
| `PORT` | `3000` | Port for the SSR HTTP server (Render auto-routes this) |
| `SHOPIFY_API_KEY` | `<STAGING_CLIENT_ID>` | Client ID from Shopify Partner Dashboard |
| `SHOPIFY_API_SECRET` | `<STAGING_CLIENT_SECRET>` | Shared secret from Shopify Partner Dashboard |
| `SCOPES` | `read_products,write_products,read_files,write_files` | Required Admin API scopes |
| `SHOPIFY_APP_URL` | `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com` | No trailing slash! |
| `DATABASE_URL` | `<NEON_STAGING_POOLED_URL>` | Pooled connection string from Neon `staging` branch |
| `DIRECT_URL` | `<NEON_STAGING_DIRECT_URL>` | Direct TCP connection string from Neon `staging` branch |
| `SHOPIFY_BILLING_TEST` | `true` | **CRITICAL:** Enforces test mode; prevents charging real credit cards |
| `ALLOW_TEST_LOOPBACK` | `false` | **SECURITY:** Strictly blocks SSRF loopback/cloud metadata access |

Click **Save Changes**. Render will automatically trigger a build and deployment.

---

## 7. Phase 5: Shopify Partner Dashboard Configuration

Once Render reports that your deployment is live, configure your staging app in the Shopify Partner Dashboard:

1. Log into [Shopify Partners](https://partners.shopify.com) > **Apps**.
2. Select your staging app (or click **Create app** if not yet created).
3. Under **App setup**:
   - **App URL:** `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com`
   - **Allowed redirection URLs:**
     ```
     https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/auth/callback
     ```
   - **Embedded app:** Toggle to **Enabled**.
4. Under **Webhooks**:
   - **API version:** `2026-07`
   - **Privacy compliance endpoints:**
     - Customer data request: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/customers/data_request`
     - Customer data deletion: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/customers/redact`
     - Shop data deletion: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/shop/redact`
5. Alternatively, deploy configuration via Shopify CLI:
   ```bash
   shopify app deploy --config staging
   ```

---

## 8. Phase 6: Post-Deployment Smoke Verification

Execute these quick verification checks immediately following deployment:

1. **Health Check Probe:**
   ```bash
   curl -i https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/health
   ```
   *Verify HTTP 200 and `"status": "healthy"`, `"database": {"status": "connected"}`.*

2. **Public Pages:**
   - `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/privacy` (HTTP 200)
   - `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/support` (HTTP 200)
   - `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/terms` (HTTP 200)

3. **Install on Development Store:**
   - In browser, visit: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/auth?shop=<dev-store>.myshopify.com`
   - Complete OAuth authorization.
   - Confirm embedded dashboard loads cleanly with metrics cards.

---

## 9. Phase 7: Operational Troubleshooting & Rollbacks

### Issue: Health Check Fails with HTTP 503 / "database disconnected"
1. Verify `DATABASE_URL` in Render Environment tab.
2. Confirm the Neon `staging` branch is active and not suspended due to inactivity (visit Neon console to awaken).
3. Verify that `?sslmode=require` is present at the end of the connection string.

### Issue: OAuth Fails with "Invalid OAuth redirect URI"
1. Verify that `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/auth/callback` exactly matches the Partner Dashboard whitelist.
2. Confirm `SHOPIFY_APP_URL` does NOT contain a trailing slash.

### Issue: Staged Database Migration Rollback
If a migration fails during `npm run setup`:
1. Check Render deploy logs to identify the failing migration step.
2. Never drop or wipe the staging database manually.
3. Fix the migration script in `prisma/migrations` or apply a forward migration fix.
4. Push to `develop` to trigger automatic re-deployment.
