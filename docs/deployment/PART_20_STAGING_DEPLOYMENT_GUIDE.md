# Part 20 — HTTPS Staging Deployment Guide

## 1. Executive Summary & Architecture Overview

This deployment guide details the end-to-end setup and verification process for hosting the **Shopify Image Optimizer** application in a dedicated, secure, public HTTPS staging environment.

### Application Architecture & Runtime Requirements
- **Framework:** React Router v7.12.0 with SSR Node adapter (`@react-router/node`, `@react-router/serve`).
- **Image Processing Engine:** Sharp v0.35.3 compiled with native C-bindings to `libvips`.
- **Background Worker & Job Queue:** In-memory async worker queue (`app/services/queue.server.ts` and `app/services/bulkQueue.server.ts`) processing batches of image conversions without locking the main HTTP event loop.
- **Database & Session Storage:** Neon Serverless PostgreSQL with connection pooling (`DATABASE_URL`) and direct TCP connections for migrations (`DIRECT_URL`), managed via Prisma ORM v6.16.3 and `@shopify/shopify-app-session-storage-prisma`.
- **Shopify Authentication & Webhooks:** `@shopify/shopify-app-react-router` handling embedded App Bridge sessions, OAuth token exchange, and HMAC-verified webhook ingestion.

---

## 2. Staging Hosting Evaluation & Trade-offs

Choosing the right hosting platform is critical because the application combines an HTTP SSR web server, native C++ libvips bindings (`sharp`), and asynchronous in-process queue processing.

### Evaluation of Candidate Hosting Providers

| Provider | Runtime Model | Sharp / libvips Support | Background Queue Reliability | HTTPS & Shopify Embedded Admin | Cost / Staging Tier | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Render** | Persistent Web Service (Node or Docker) | **Full Native Support** (glibc / Debian slim) | **Excellent** (Process remains alive between requests) | Automatic managed SSL, custom domains, full iframe headers | Low cost / Free tier available | **RECOMMENDED (Primary)** |
| **Railway** | Persistent Container / Nixpacks | **Full Native Support** | **Excellent** (Container remains persistent) | Automatic SSL, 1-click staging Postgres | Usage-based credits | **RECOMMENDED (Alternative)** |
| **Fly.io** | MicroVM / Docker Container | **Full Native Support** | **Excellent** (Lightweight VMs) | Automatic Anycast SSL | Free / Low tier | **Strong Alternative** |
| **Google Cloud Run** | Container-based Serverless | Native via Docker | **Risky without "CPU always allocated"** (CPU throttles when no requests arrive, freezing queue) | Automatic HTTPS | Pay-per-request | **Conditional** (Requires CPU always allocated) |
| **Vercel / Netlify** | Serverless Lambda Functions | Complex (requires specialized serverless Sharp bundle) | **INCOMPATIBLE** (Functions terminate after response; background queue is killed immediately; 15-60s timeout limits) | Automatic HTTPS | Free tier | **NOT RECOMMENDED** |

### Why Render is the Recommended Staging Host:
1. **Persistent Execution:** Background optimization queues (`queue.server.ts`) run on intervals and continue compressing image batches even when the merchant navigates away from the browser. Serverless functions would terminate mid-batch.
2. **Sharp & libvips Native Compatibility:** Render's standard Linux runtime or our multi-stage Docker container runs Debian bookworm with full glibc support, eliminating musl libc memory fragmentation.
3. **Automatic SSL / Public HTTPS:** Render provisions and renews Let's Encrypt TLS certificates automatically for both `*.onrender.com` subdomains and custom domains. This satisfies Shopify's strict HTTPS requirement for OAuth callbacks and App Bridge iframes.
4. **Environment & Secrets Isolation:** Staging environment variables are stored in Render's encrypted environment manager and injected securely into the process without committing `.env` files to git.

---

## 3. Database Isolation Strategy (Neon PostgreSQL)

> [!IMPORTANT]
> Staging data must NEVER mix with production or local development data. A separate database ensures that testing uninstalls, GDPR redacts, or bulk deletions cannot corrupt real merchant stores.

### Recommended Approach: Neon Database Branching
Neon PostgreSQL provides instant zero-copy database branching. To create an isolated staging database:

1. Log into your [Neon Console](https://console.neon.tech).
2. Select your project: `image-optimizer`.
3. In the **Branches** tab, click **New Branch**.
4. Name the branch: `staging` (branched from `main` or an empty schema).
5. Copy the connection string for the `staging` branch:
   - **Pooled connection string** (for `DATABASE_URL`):
     ```
     postgresql://<user>:<password>@ep-staging-xxxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```
   - **Direct connection string** (for `DIRECT_URL`):
     ```
     postgresql://<user>:<password>@ep-staging-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
     ```

### Database Migration Workflow
Never run `prisma db push --force-reset` or `prisma migrate reset` in staging or production.
Execute the safe migration deployment command:
```bash
npx prisma migrate deploy
```
This applies only pending migrations from `prisma/migrations` in strict sequence without dropping tables or altering unrelated data.

---

## 4. Staging Deployment Options

### Option A: Render Web Service (Native Node.js Runtime)

1. **Connect Repository:** In the Render Dashboard, click **New > Web Service** and link your Git repository (`image-optimazer`).
2. **Configure Service Settings:**
   - **Name:** `shopify-image-optimizer-staging`
   - **Region:** Ohio (US East) — *select region closest to your Neon database for lowest latency*
   - **Branch:** `develop` (or your staging branch)
   - **Runtime:** `Node`
   - **Build Command:**
     ```bash
     npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build
     ```
   - **Start Command:**
     ```bash
     npm run setup && npm run start
     ```
     *(Note: `npm run setup` automatically deploys pending Prisma migrations before launching the React Router SSR server).*
3. **Health Check Path:**
   - Set **Health Check Path** to `/health`.
   - Render will probe `GET /health` and only route traffic when the service returns HTTP 200 `{"status": "healthy"}`.

---

### Option B: Render or Railway (Docker Container)

The repository includes an optimized multi-stage [Dockerfile](file:///d:/project/image-optimazer/Dockerfile):
- **Stage 1 (`builder`):** Installs all dependencies including devDependencies on `node:22-bookworm-slim`, generates the Prisma client, compiles Vite and React Router SSR bundles, and prunes devDependencies.
- **Stage 2 (`runner`):** A lightweight production image with OpenSSL, copying only production artifacts.

1. In Render or Railway, choose **Deploy via Docker**.
2. Set the build context to root `.`.
3. Set environment variables in the dashboard.
4. Container automatically executes `CMD ["npm", "run", "docker-start"]`.

---

## 5. Public HTTPS & Routing Verification

Once deployed to your staging URL (e.g., `https://shopify-image-optimizer-staging.onrender.com`):

### 1. Verify Health Endpoint
```bash
curl -I https://<your-staging-domain>/health
```
**Expected Response:**
```http
HTTP/2 200
content-type: application/json; charset=utf-8
cache-control: no-cache, no-store, must-revalidate

{
  "status": "healthy",
  "timestamp": "2026-10-26T16:40:00.000Z",
  "uptimeSeconds": 45,
  "services": {
    "database": {
      "status": "connected",
      "latencyMs": 14
    }
  }
}
```

### 2. Verify TLS & Certificate Validity
- Open `https://<your-staging-domain>/health` in a browser.
- Inspect the padlock icon to verify that the SSL certificate is valid and issued by a trusted CA (e.g., Let's Encrypt).
- Confirm that HTTP requests automatically redirect to HTTPS (HTTP 301/308).

### 3. Verify Public Static Legal & Support Routes
- Privacy Policy: `https://<your-staging-domain>/privacy`
- Support Page: `https://<your-staging-domain>/support`
- Terms of Service: `https://<your-staging-domain>/terms`

---

## 6. Staging Configuration Synchronization with Shopify CLI

To synchronize your staging app settings with the Shopify Partner Dashboard:

1. Create a dedicated staging configuration file: `shopify.app.staging.toml`.
2. Link your staging partner app:
   ```bash
   shopify app config link
   ```
3. Deploy the staging app configuration:
   ```bash
   shopify app deploy --config staging
   ```
   This automatically registers your staging HTTPS URL and webhook subscriptions with Shopify.

