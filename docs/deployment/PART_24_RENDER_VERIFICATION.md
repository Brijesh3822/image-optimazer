# Part 24 — Render Staging Deployment Verification

## 1. Overview & Verification Status

This document audits the deployment readiness of the **Shopify Image Optimizer** on [Render](https://render.com) for the dedicated staging environment.

- **Infrastructure Blueprint:** [`render.yaml`](file:///D:/project/image-optimazer/render.yaml)
- **Container Specification:** [`Dockerfile`](file:///D:/project/image-optimazer/Dockerfile)
- **Deployment Status:** **`BLOCKED — OWNER ACTION REQUIRED (Blocker B1)`**
- **Reason:** Provisioning the web service and connecting the repository requires developer authentication in the Render Dashboard. AI agents do not possess cloud credentials or payment authority.

---

## 2. Configuration & Compatibility Audit

### 2.1 Blueprint Analysis (`render.yaml`)

```yaml
services:
  - type: web
    name: shopify-image-optimizer-staging
    runtime: node
    plan: starter
    region: ohio
    branch: develop
    buildCommand: npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build
    startCommand: npm run setup && npm run start
    healthCheckPath: /health
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: "3000"
      - key: SHOPIFY_BILLING_TEST
        value: "true"
      - key: ALLOW_TEST_LOOPBACK
        value: "false"
      - key: SCOPES
        value: read_products,write_products,read_files,write_files
      - key: SHOPIFY_API_KEY
        sync: false
      - key: SHOPIFY_API_SECRET
        sync: false
      - key: SHOPIFY_APP_URL
        sync: false
      - key: DATABASE_URL
        sync: false
      - key: DIRECT_URL
        sync: false
```

### 2.2 Verification Checklist

1. **Build Command Verification:**
   - Command: `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build`
   - Verified:
     - `npx prisma generate` generates Prisma Client to `app/generated/prisma`.
     - `node scripts/ensure-prisma-commonjs.cjs` patches `package.json` to CommonJS type for dual-module compatibility.
     - `npm run build` runs `react-router build`, compiling both client assets and SSR server bundle (`build/server/index.js`, 728.95 kB).
2. **Start Command Verification:**
   - Command: `npm run setup && npm run start`
   - Verified:
     - `npm run setup` executes `prisma generate && node scripts/ensure-prisma-commonjs.cjs && prisma migrate deploy`. This applies all forward migrations to the configured database.
     - `npm run start` executes `react-router-serve ./build/server/index.js`.
3. **Port Binding:**
   - Render automatically supplies the `PORT` environment variable. `react-router-serve` natively reads `process.env.PORT` and binds to `0.0.0.0:${PORT}`.
4. **Sharp Native Linux Binaries:**
   - Sharp v0.35.3 uses `@img/sharp-linux-x64` prebuilt binaries when running on Render's Linux (Ubuntu-based) Node environment or in the multi-stage Docker container (`node:22-bookworm-slim`).
5. **Prisma Client Pre-generation:**
   - Prisma Client generation occurs in both `buildCommand` (to enable Vite build typegen) and `startCommand` (as part of `npm run setup`) to guarantee runtime synchronization.
6. **Health Check Endpoint (`/health`):**
   - Configured in `render.yaml` as `healthCheckPath: /health`.
   - Executes `SELECT 1` against PostgreSQL via Prisma.
   - Returns HTTP 200 with `{ status: "healthy", timestamp, uptimeSeconds, services: { database: { status: "connected", latencyMs } } }`.
   - Never exposes hostnames, database URLs, credentials, or internal stack traces in response or logs.
7. **Secret Isolation:**
   - All 5 sensitive variables (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `DATABASE_URL`, `DIRECT_URL`) have `sync: false` in `render.yaml`.
   - No secrets are committed to Git, hardcoded in `render.yaml`, or baked into Docker layers.
8. **Permanent URL vs. Temporary Tunnel:**
   - Render assigns a permanent HTTPS subdomain (e.g., `https://shopify-image-optimizer-staging.onrender.com`).
   - The application does not depend on a temporary Cloudflare tunnel.

---

## 3. Step-by-Step Render Deployment Runbook

The project owner should execute the following steps in the Render web console:

### Step 1: Open Render Dashboard
1. Navigate to [https://dashboard.render.com](https://dashboard.render.com).
2. Log into your Render account.

### Step 2: Connect Repository & Select Blueprint
1. In the upper-right corner, click **New +** and select **Blueprint**.
2. Select your connected GitHub account and choose repository:
   - Repository: `Brijesh3822/image-optimazer`
   - Branch: `develop`
3. Click **Continue**. Render will parse the [`render.yaml`](file:///D:/project/image-optimazer/render.yaml) file automatically.

### Step 3: Inject Private Staging Environment Variables
Render will prompt for all environment variables marked `sync: false`. Supply the staging-specific values:

| Variable Name | Staging Value Description | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Pre-configured in Blueprint |
| `PORT` | `3000` | Pre-configured in Blueprint |
| `SHOPIFY_BILLING_TEST` | `true` | Pre-configured in Blueprint (prevents real merchant charges) |
| `ALLOW_TEST_LOOPBACK` | `false` | Pre-configured in Blueprint (blocks SSRF to local IP ranges) |
| `SCOPES` | `read_products,write_products,read_files,write_files` | Pre-configured in Blueprint |
| `SHOPIFY_API_KEY` | Staging App Client ID | From Shopify Partner Dashboard |
| `SHOPIFY_API_SECRET` | Staging App Client Secret | From Shopify Partner Dashboard |
| `SHOPIFY_APP_URL` | `https://shopify-image-optimizer-staging.onrender.com` | Use your permanent Render URL |
| `DATABASE_URL` | Neon staging pooled connection string (`-pooler`) | From Neon Console (`staging` branch) |
| `DIRECT_URL` | Neon staging direct connection string (no `-pooler`) | From Neon Console (`staging` branch) |

> [!IMPORTANT]
> Never connect the staging deployment to the production database branch. Always use the dedicated `staging` branch created in Phase 3.

### Step 4: Apply & Deploy
1. Click **Apply**.
2. Render will provision the web service `shopify-image-optimizer-staging`, clone `origin/develop`, run the build command, and start the service.
3. Observe the build log in the Render console:
   - Verify `npm ci` finishes cleanly.
   - Verify `npx prisma generate` creates the client.
   - Verify `react-router build` generates client and server bundles.
   - Verify `prisma migrate deploy` executes: `2 migrations found in prisma/migrations; Database schema is up to date!`.
   - Verify the server outputs: `[react-router-serve] listening on port 3000`.

### Step 5: Verification Probes
Once Render shows **Live**, execute the following verification probes:

```bash
# 1. Health check probe
curl -i https://<your-render-domain>.onrender.com/health

# Expected response:
# HTTP/1.1 200 OK
# Content-Type: application/json
# {"status":"healthy","timestamp":"...","uptimeSeconds":...,"services":{"database":{"status":"connected","latencyMs":...}}}

# 2. Public legal and support pages
curl -i https://<your-render-domain>.onrender.com/privacy
curl -i https://<your-render-domain>.onrender.com/terms
curl -i https://<your-render-domain>.onrender.com/support

# Expected response for each: HTTP/1.1 200 OK with server-rendered HTML.

# 3. OAuth route probe
curl -i "https://<your-render-domain>.onrender.com/auth?shop=image-optimazer.myshopify.com"

# Expected response: HTTP/1.1 302 Found redirecting to Shopify Admin OAuth consent screen.
```

---

## 4. Acceptance Criteria & Blocker Resolution

To transition Blocker B1 from `BLOCKED` to `PASS`:
1. Permanent Render HTTPS URL is provisioned.
2. The deployed commit matches `develop` (`HEAD`).
3. Build and startup logs confirm `npm run setup` completed with `prisma migrate deploy` applying 2 migrations to the staging branch.
4. `GET /health` returns HTTP 200 with `"status": "healthy"` and `"services": { "database": { "status": "connected" } }`.
5. No credentials or secrets appear in Render runtime logs or HTTP responses.
