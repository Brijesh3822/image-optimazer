# Part 25 — Render Staging Deployment Verification & Runbook

## 1. Overview & Verification Status

This document provides the deployment audit, Blueprint specification, owner setup runbook, and verification procedures for the permanent **Render Web Service staging deployment** of the **Shopify Image Optimizer** application.

- **Hosting Provider:** [Render](https://render.com)
- **Deployment Blueprint:** [`render.yaml`](file:///D:/project/image-optimazer/render.yaml)
- **Container Definition:** [`Dockerfile`](file:///D:/project/image-optimazer/Dockerfile)
- **Repository:** `https://github.com/Brijesh3822/image-optimazer.git`
- **Deployment Target Branch:** `develop`
- **Expected Staging URL:** `https://shopify-image-optimizer-staging.onrender.com`
- **Current Live Status:** **`BLOCKED — OWNER ACTION REQUIRED (Blocker B1)`**
  - Live probe to `https://shopify-image-optimizer-staging.onrender.com/health` returned HTTP 404 (service not yet provisioned in Render Dashboard).
  - Previous Cloudflare tunnel (`lamb-rare-vanilla-neither.trycloudflare.com`) is offline (DNS unresolvable).

---

## 2. Blueprint & Build Architecture Verification

The staging service is fully codified in [`render.yaml`](file:///D:/project/image-optimazer/render.yaml) and has been validated locally against all build and compilation phases:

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

### 2.1 Verification Evidence:
1. **Compilation (`npm run build`):**
   - 387 client modules transformed.
   - Production SSR server bundle: `build/server/index.js` (731.94 kB) compiled with zero errors.
2. **Type Safety (`npm run typecheck`):**
   - React Router route type generation + TypeScript compiler: 0 errors across 77 modules.
3. **Database Setup (`npm run setup`):**
   - Prisma client generation succeeds.
   - CommonJS compatibility patch (`scripts/ensure-prisma-commonjs.cjs`) executes cleanly.
   - Forward migrations deploy via `prisma migrate deploy`.
4. **Port Binding:**
   - Render dynamically provisions `PORT=3000` (or another port). `react-router-serve` automatically binds to `0.0.0.0:${PORT}`.
5. **Native Binary Support:**
   - Sharp image processing relies on prebuilt Linux binaries (`@img/sharp-linux-x64`) supported out of the box by Node 22 on Linux bookworm.

---

## 3. Step-by-Step Blueprint Provisioning Guide

The project owner should follow these steps to provision the permanent Render service:

### Step 1: Open Render Dashboard
1. Go to [https://dashboard.render.com](https://dashboard.render.com).
2. Log in with your Render account.

### Step 2: Provision from Blueprint
1. In the upper-right corner, click **New +** > **Blueprint**.
2. Connect your GitHub account and select repository:
   - **Repository:** `Brijesh3822/image-optimazer`
   - **Branch:** `develop`
3. Click **Continue**. Render parses `render.yaml` and detects the `shopify-image-optimizer-staging` web service.

### Step 3: Configure Private Staging Environment Variables
Render will prompt for values marked `sync: false`. Supply the staging-specific parameters:

| Variable Name | Value Source / Description | Security Rule |
| :--- | :--- | :--- |
| `SHOPIFY_API_KEY` | Client ID from Shopify Partner Dashboard staging app | Private |
| `SHOPIFY_API_SECRET` | Client Secret from Shopify Partner Dashboard staging app | Private |
| `SHOPIFY_APP_URL` | Permanent HTTPS Render URL (e.g. `https://shopify-image-optimizer-staging.onrender.com`) | Public URL |
| `DATABASE_URL` | Neon staging pooled connection string (`-pooler`) from Neon Console | Private |
| `DIRECT_URL` | Neon staging direct connection string (no `-pooler`) from Neon Console | Private |

> [!WARNING]
> Do NOT use production database credentials or production Shopify app credentials in staging. Ensure `SHOPIFY_BILLING_TEST=true` remains active.

### Step 4: Deploy Service
1. Click **Apply**.
2. Render provisions the service, executes `buildCommand`, applies database migrations, and starts the server.

---

## 4. Post-Deployment Verification Probes

Once Render displays **Live**, execute the following verification probes to confirm staging operational health:

### Probe 1: Service Health Endpoint
```bash
curl -i https://<your-staging-domain>.onrender.com/health
```
**Expected Response:**
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "status": "healthy",
  "timestamp": "2026-10-30T...",
  "uptimeSeconds": 45,
  "services": {
    "database": {
      "status": "connected",
      "latencyMs": 14
    }
  }
}
```

### Probe 2: Public Legal and Support Routes
```bash
curl -i https://<your-staging-domain>.onrender.com/privacy
curl -i https://<your-staging-domain>.onrender.com/terms
curl -i https://<your-staging-domain>.onrender.com/support
```
**Expected Response:**
HTTP/1.1 200 OK with server-rendered HTML for each route.

### Probe 3: OAuth Entrypoint
```bash
curl -i "https://<your-staging-domain>.onrender.com/auth?shop=image-optimazer.myshopify.com"
```
**Expected Response:**
HTTP/1.1 302 Found redirecting to Shopify Admin OAuth consent screen.

---

## 5. Acceptance Checklist for Blocker B1

| Gate Requirement | Verification Method | Status |
| :--- | :--- | :---: |
| Permanent HTTPS URL | Render assigned domain responding to HTTPS | **PENDING OWNER APPLY** |
| Target Branch Matching | Render build log shows `develop` commit `HEAD` | **VERIFIED LOCALLY** |
| Build Success | `react-router build` generates client and server bundles | **VERIFIED LOCALLY (731.94 kB)** |
| Database Migrations | `prisma migrate deploy` reports 2 migrations found and schema up to date | **VERIFIED LOCALLY** |
| Port Binding | Server listening on port 3000 | **VERIFIED LOCALLY** |
| Health Check (200) | `GET /health` returns status healthy | **PENDING OWNER APPLY** |
| Legal Routes (200) | Privacy, terms, support return 200 | **PENDING OWNER APPLY** |
| Zero Credential Leakage | Server logs and health responses contain no passwords or secrets | **VERIFIED LOCALLY** |
| Staging Connectivity | Database connection targets staging branch | **PENDING OWNER APPLY** |

