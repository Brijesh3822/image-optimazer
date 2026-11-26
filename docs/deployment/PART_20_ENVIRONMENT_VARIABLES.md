# Part 20 — Environment Variables Specification & Security Guide

## 1. Overview

This document specifies all environment variables required by the **Shopify Image Optimizer** application across Development, Staging, and Production environments.

> [!CAUTION]
> **Zero Credential Commitment Policy:**
> - Never commit `.env`, `.env.staging`, or `.env.production` files containing live credentials to Git.
> - Verify that `.gitignore` contains `.env`, `.env.*`, and `.env.local` rules.
> - In staging and production, inject secrets via your hosting provider's Secret Manager (e.g., Render Environment Variables, Railway Variables, AWS Secrets Manager, or Doppler).

---

## 2. Environment Variables Matrix

| Variable Name | Required | Staging Value Example | Production Value Example | Security Classification | Consumed By |
| :--- | :---: | :--- | :--- | :---: | :--- |
| `SHOPIFY_API_KEY` | **YES** | `a1b2c3d4e5f6...` *(Staging Client ID)* | `9f8e7d6c5b4a...` *(Production Client ID)* | **CONFIDENTIAL** | `app/shopify.server.ts`<br>`app/routes/app.tsx`<br>`app/routes/app._index.tsx`<br>`app/services/billing.server.ts`<br>`app/services/shopifyFileOptimizer.server.ts` |
| `SHOPIFY_API_SECRET` | **YES** | `shpss_staging_secret_xyz...` | `shpss_prod_secret_abc...` | **SECRET / HIGH RISK** | `app/shopify.server.ts` (OAuth exchange & HMAC webhook verification) |
| `SCOPES` | **YES** | `read_products,write_products,read_files,write_files` | `read_products,write_products,read_files,write_files` | Public Config | `app/shopify.server.ts` (Active access scopes) |
| `SHOPIFY_APP_URL` | **YES** | `https://image-optimizer-staging.onrender.com` | `https://optimizer.yourdomain.com` | Public Config | `app/shopify.server.ts` (OAuth redirect calculation & App Bridge base URL) |
| `SHOP_CUSTOM_DOMAIN` | NO | *(Leave unset for multi-merchant)* | *(Leave unset for multi-merchant)* | Public Config | `app/shopify.server.ts` (Restricts OAuth to custom store domain if set) |
| `DATABASE_URL` | **YES** | `postgresql://user:pass@ep-staging-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require` | `postgresql://user:pass@ep-prod-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require` | **SECRET / HIGH RISK** | `prisma/schema.prisma`<br>`app/db.server.ts` (Prisma connection pool) |
| `DIRECT_URL` | **YES** | `postgresql://user:pass@ep-staging.us-east-2.aws.neon.tech/neondb?sslmode=require` | `postgresql://user:pass@ep-prod.us-east-2.aws.neon.tech/neondb?sslmode=require` | **SECRET / HIGH RISK** | `prisma/schema.prisma`<br>`prisma migrate deploy` (Direct TCP connection for schema migrations) |
| `NODE_ENV` | **YES** | `production` | `production` | Public Config | `app/db.server.ts` (Logging levels)<br>`app/services/billing.server.ts`<br>`Dockerfile` |
| `PORT` | NO | `3000` (or injected by host, e.g. `10000`) | `3000` (or injected by host) | Public Config | `react-router-serve` (Listens on this port) |
| `SHOPIFY_BILLING_TEST` | **YES** | `true` | `false` | **CRITICAL SAFEGUARD** | `app/services/billing.server.ts` (Enforces test mode on recurring charges) |
| `ALLOW_TEST_LOOPBACK` | **YES** | `false` | `false` | **SECURITY CONTROL** | `app/utils/security.server.ts` (SSRF guard against loopback / internal IPs) |

---

## 3. Deep-Dive Specification by Variable

### 3.1 Shopify Partner Credentials

#### `SHOPIFY_API_KEY` (also known as Client ID)
- **Description:** The public Client ID generated for your app in the Shopify Partner Dashboard.
- **Where to find:** Shopify Partner Dashboard > Apps > *Your App* > API credentials > **Client ID**.
- **Usage in Code:**
  - `app/shopify.server.ts`: Injected into `shopifyApp({ apiKey })`.
  - Frontend routes: Passed into `@shopify/app-bridge-react` `<AppProvider isEmbeddedApp apiKey={apiKey}>`.

#### `SHOPIFY_API_SECRET` (also known as Client Secret)
- **Description:** The shared secret key used to compute and verify HMAC signatures for OAuth token exchanges and incoming webhook payloads.
- **Where to find:** Shopify Partner Dashboard > Apps > *Your App* > API credentials > **Client Secret**.
- **Security Rule:** Never expose this key to client-side code, logs, or error responses.
- **Usage in Code:**
  - `app/shopify.server.ts`: Used by Shopify SDK to sign OAuth requests and verify webhook HMAC signatures (`authenticate.webhook(request)`).

#### `SCOPES`
- **Description:** Comma-separated list of Shopify Admin API access scopes granted to the app.
- **Required Minimum Value:** `read_products,write_products,read_files,write_files`
- **Justification:**
  - `read_products`: Sync product catalog metadata and image associations.
  - `write_products`: Update product image references after optimization.
  - `read_files`: Query Shopify Files CDN assets via GraphQL (`files` query).
  - `write_files`: Upload optimized image binaries to Shopify Files via `stagedUploadsCreate` and `fileUpdate`.

---

### 3.2 Public URL Configuration

#### `SHOPIFY_APP_URL`
- **Description:** The public, HTTPS-accessible URL where your staging or production app is reachable.
- **Constraints:**
  - Must begin with `https://`. HTTP is strictly rejected by Shopify Admin and App Bridge.
  - Must NOT contain a trailing slash (e.g., `https://staging.myapp.com`, not `https://staging.myapp.com/`).
  - Must match the **App URL** configured in the Shopify Partner Dashboard.
- **Usage in Code:**
  - `app/shopify.server.ts`: Configured as `appUrl`. Used to construct OAuth redirect URLs (`/auth/callback`) and return URLs for billing confirmations.

---

### 3.3 Database & ORM Connections

#### `DATABASE_URL` (Pooled Connection)
- **Description:** PostgreSQL connection string routed through Neon's connection pooler (`-pooler` subdomain).
- **Format:** `postgresql://[user]:[password]@[neon-host]-pooler.us-east-2.aws.neon.tech/[dbname]?sslmode=require`
- **Purpose:** Used for all runtime queries by `PrismaClient` to efficiently handle serverless connection spikes.

#### `DIRECT_URL` (Direct TCP Connection)
- **Description:** Direct PostgreSQL connection string bypassing the Neon pooler.
- **Format:** `postgresql://[user]:[password]@[neon-host].us-east-2.aws.neon.tech/[dbname]?sslmode=require`
- **Purpose:** Required by Prisma Migrate (`npx prisma migrate deploy`) because database schema migrations require native TCP transactions that connection poolers may not support.

---

### 3.4 Billing & Security Safeguards

#### `SHOPIFY_BILLING_TEST`
- **Description:** Determines whether recurring subscription charges created through Shopify Billing API are flagged as test charges.
- **Allowed Values:** `true` | `false`
- **Behavior:**
  - `SHOPIFY_BILLING_TEST=true`: Subscriptions created via `appSubscriptionCreate` pass `test: true`. Shopify displays a yellow banner stating "This is a test charge. You will not be billed."
  - `SHOPIFY_BILLING_TEST=false`: Subscriptions create real, billable recurring charges.
- **Rule for Staging:** **ALWAYS SET TO `true` IN STAGING**. Real credit cards must never be billed during staging verification.

#### `ALLOW_TEST_LOOPBACK`
- **Description:** Security override flag that permits HTTP requests to loopback addresses (`127.0.0.1`, `localhost`) exclusively during automated test suite runs.
- **Allowed Values:** `false` (Staging / Production) | `true` (Only inside `scripts/test-part14-security-hardening.ts` or local unit tests)
- **Rule for Staging:** **MUST BE `false`**. When set to `false`, the SSRF protection engine in `app/utils/security.server.ts` strictly blocks all internal IP ranges, loopback addresses, AWS/GCP cloud metadata endpoints (`169.254.169.254`), and private networks.

---

## 4. Environment Template for Staging Hosting Providers

When creating a new Web Service in Render, Railway, or Fly.io, paste the following key-value pairs into the environment variables configuration tab:

```env
NODE_ENV=production
PORT=3000
SHOPIFY_API_KEY=<PASTE_STAGING_CLIENT_ID>
SHOPIFY_API_SECRET=<PASTE_STAGING_CLIENT_SECRET>
SCOPES=read_products,write_products,read_files,write_files
SHOPIFY_APP_URL=https://<YOUR_STAGING_HOST>.onrender.com
DATABASE_URL=postgresql://<STAGING_USER>:<STAGING_PASSWORD>@<STAGING_HOST>-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
DIRECT_URL=postgresql://<STAGING_USER>:<STAGING_PASSWORD>@<STAGING_HOST>.us-east-2.aws.neon.tech/neondb?sslmode=require
SHOPIFY_BILLING_TEST=true
ALLOW_TEST_LOOPBACK=false
```

---

## 5. Security & Verification Checklist

- [ ] All sensitive credentials (`SHOPIFY_API_SECRET`, `DATABASE_URL`, `DIRECT_URL`) are stored in the host provider's secret manager, not in Git.
- [ ] Staging database credentials connect to a dedicated Neon branch (`staging`), completely separate from production.
- [ ] `SHOPIFY_BILLING_TEST` is verified as `true` in the staging environment.
- [ ] `ALLOW_TEST_LOOPBACK` is verified as `false` in the staging environment.
- [ ] Server log inspection confirms zero credential exposure during startup or health check probes.
