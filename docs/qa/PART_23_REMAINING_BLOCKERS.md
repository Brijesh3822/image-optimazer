# Part 23 — Remaining External Blockers & Action Plan

## 1. Executive Summary

All local software development, automated test suites (154/154 passed), TypeScript verification, linting, production SSR compilation, Render Blueprint creation (`render.yaml`), and database migration checks are **100% complete**.

Additionally, an active public HTTPS tunnel (`https://lamb-rare-vanilla-neither.trycloudflare.com`) was verified returning HTTP 200 on health checks and legal pages, and real development store records for `image-optimazer.myshopify.com` were verified in Neon PostgreSQL.

However, full staging sign-off on permanent cloud infrastructure requires actions on third-party platforms that necessitate owner authentication, credit/account permissions, and interactive browser verification.

This document details each remaining blocker (B1 through B4), its exact current status, and the precise steps the developer must take.

---

## 2. Inventory of Remaining Blockers

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              REMAINING BLOCKERS INVENTORY                                   │
├────┬─────────────────────────────┬──────────────────────────┬───────────────────────────────┤
│ ID │ Blocker Domain              │ Autonomous Agent Status  │ Developer Action Required     │
├────┼─────────────────────────────┼──────────────────────────┼───────────────────────────────┤
│ B1 │ Public Render Deployment    │ BLOCKED (No Render auth) │ Create Web Service via Blueprint│
│ B2 │ Neon Staging DB Branch      │ BLOCKED (No Neon auth)   │ Create `staging` branch in Neon│
│ B3 │ Partner Dashboard Staging   │ BLOCKED (No Partner auth)│ Whitelist Render URL in Partner│
│ B4 │ Dev Store Interactive Tests │ BLOCKED (Browser OAuth)  │ Click approve in Admin iframe │
└────┴─────────────────────────────┴──────────────────────────┴───────────────────────────────┘
```

---

## 3. Detailed Blocker Analysis & Action Steps

---

### Blocker B1: Public Render Staging Deployment

- **Classification:** `BLOCKED (Requires Cloud Account Auth)`
- **Root Cause:** Provisioning a web service on Render requires logging into the developer's cloud account and linking the repository. The AI assistant does not possess external cloud credentials, API tokens, or payment authorization.
- **Preparation Completed:**
  - Validated multi-stage [`Dockerfile`](file:///D:/project/image-optimazer/Dockerfile) (`node:22-bookworm-slim`).
  - Created [`render.yaml`](file:///D:/project/image-optimazer/render.yaml) Blueprint with pre-configured build/start commands and health path.
  - Verified local and public health check endpoints (`/health`) returning HTTP 200 with database latency metrics.
- **Required Action from Developer:**
  1. Open the [Render Dashboard](https://dashboard.render.com).
  2. Click **New + > Blueprint**.
  3. Select the repository `Brijesh3822/image-optimazer` (branch: `develop`).
  4. Render will parse `render.yaml` and request values for un-synced secrets (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `DATABASE_URL`, `DIRECT_URL`).
  5. Click **Apply**.
- **How to Verify Unblocked:** Send `curl -i https://<your-render-subdomain>.onrender.com/health`. When it returns HTTP 200 with `"status": "healthy"`, B1 is resolved.

---

### Blocker B2: Dedicated Neon Staging Database Branch

- **Classification:** `BLOCKED (Requires Neon Console Auth)`
- **Root Cause:** Provisioning a separate database branch requires access to the Neon console or Neon API token, which is excluded from the repository to prevent credential leaks.
- **Preparation Completed:**
  - Prisma schema validated with PostgreSQL provider.
  - 2 database migrations verified applied with zero drift.
  - Dual-connection string architecture documented (pooled connection for runtime queries; direct TCP connection for migrations).
- **Required Action from Developer:**
  1. Log into [Neon Console](https://console.neon.tech).
  2. Select the `image-optimizer` project and navigate to **Branches**.
  3. Click **New Branch**, name it `staging`, with parent `main`.
  4. Copy the connection string with pooling (`-pooler`) for `DATABASE_URL` and direct connection for `DIRECT_URL`.
  5. Paste these strings into Render's Environment tab.
- **How to Verify Unblocked:** Once Render deploys, inspect build logs: `npm run setup` should output `2 migrations found in prisma/migrations; Database schema is up to date!`.

---

### Blocker B3: Shopify Partner Dashboard App Configuration

- **Classification:** `BLOCKED (Requires Shopify Partner 2FA Login)`
- **Root Cause:** Modifying Client IDs, Client Secrets, or allowed redirect URLs in the Partner portal requires 2FA-protected developer access.
- **Preparation Completed:**
  - Active OAuth callback verified as `/auth/callback` in `app/routes/auth.$.tsx`.
  - Required scopes verified: `read_products,write_products,read_files,write_files`.
  - Staging configuration template prepared in [`shopify.app.staging.toml`](file:///D:/project/image-optimazer/shopify.app.staging.toml).
- **Required Action from Developer:**
  1. Log into [Shopify Partners](https://partners.shopify.com) > **Apps** > [Your Staging App].
  2. Under **App setup**:
     - Set **App URL** to: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com`
     - Set **Allowed redirection URLs** to: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/auth/callback`
     - Verify **Embedded app** is **Enabled**.
  3. Copy Client ID and Client Secret to Render environment as `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET`.
  4. Under **Webhooks**, set compliance URLs per [docs/deployment/PART_20_SHOPIFY_DASHBOARD_CHECKLIST.md](file:///D:/project/image-optimazer/docs/deployment/PART_20_SHOPIFY_DASHBOARD_CHECKLIST.md).
- **How to Verify Unblocked:** Navigating to `https://<staging-domain>/auth?shop=<dev-store>.myshopify.com` loads the Shopify Admin OAuth install prompt without redirect errors.

---

### Blocker B4: Development Store Interactive In-Admin Smoke Tests

- **Classification:** `BLOCKED (Requires Interactive Merchant Admin Session)`
- **Root Cause:** Interactive actions inside the merchant's Shopify Admin iframe require merchant 2FA login, App Bridge cross-origin communication, and manual approval of test charges.
- **Preparation Completed:**
  - 11 of 14 smoke checklist points verified via automated tests, live public HTTPS tunnel, and database records for `image-optimazer.myshopify.com`.
  - Active offline session and 31 synced catalog images verified in Neon PostgreSQL.
  - Test billing GraphQL logic verified with `test: true`.
- **Required Action from Developer:**
  1. Open `https://admin.shopify.com/store/image-optimazer/apps/image-optimizer` in your browser.
  2. Verify:
     - Dashboard metric cards load cleanly.
     - Click **Upgrade to Pro ($9.99/mo)** and approve the test charge (verify the banner reads *"This is a test charge. You will not be billed."*).
     - Navigate to **Settings > Apps > Uninstall** to test the uninstall webhook lifecycle.
- **How to Verify Unblocked:** Record observed results and tester sign-off in [docs/qa/PART_20_STAGING_SMOKE_TEST_CHECKLIST.md](file:///D:/project/image-optimazer/docs/qa/PART_20_STAGING_SMOKE_TEST_CHECKLIST.md).

---

## 4. Sequential Resolution Roadmap

```
Step 1 (Neon DB)      ───► Step 2 (Render Deploy) ───► Step 3 (Partner Whitelist) ───► Step 4 (Dev Store Test)
Create `staging` branch     Deploy Blueprint via        Add Render HTTPS URL &         Approve test charge in
& copy pooled/direct URLs   render.yaml on Render       whitelisted /auth/callback     Shopify Admin iframe
```
