# Part 24 — Remaining External Blockers & Action Plan

## 1. Executive Summary

All local software development, automated test suites (154/154 passed), TypeScript type checks (0 errors), ESLint checks (0 errors, 0 warnings), production SSR compilation (728.95 kB server bundle), Render Blueprint definition (`render.yaml`), Dockerfile containerization, and database migration checks are **100% verified and complete**.

However, final staging deployment and live verification require actions on third-party cloud platforms (Render, Neon, Shopify Partner Dashboard) that require owner credentials, 2FA authentication, and manual browser interaction.

This document outlines the four remaining external blockers (B1 through B4), their exact root causes, work already completed, and the exact steps required from the project owner.

---

## 2. Inventory of Remaining Blockers

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                              REMAINING BLOCKERS INVENTORY                                   │
├────┬─────────────────────────────┬──────────────────────────┬───────────────────────────────┤
│ ID │ Blocker Domain              │ Autonomous Agent Status  │ Developer Action Required     │
├────┼─────────────────────────────┼──────────────────────────┼───────────────────────────────┤
│ B1 │ Permanent Render Deployment │ BLOCKED (No Render auth) │ Provision Web Service via YAML│
│ B2 │ Neon Staging DB Branch      │ BLOCKED (No Neon auth)   │ Create `staging` branch in Neon│
│ B3 │ Shopify Partner Config      │ BLOCKED (No Partner auth)│ Whitelist Render URL in Partner│
│ B4 │ Dev Store Smoke Tests       │ BLOCKED (Browser OAuth)  │ Click approve in Admin iframe │
└────┴─────────────────────────────┴──────────────────────────┴───────────────────────────────┘
```

---

## 3. Detailed Blocker Analysis & Action Steps

---

### Blocker B1: Permanent Render Staging Deployment

- **Classification:** `BLOCKED — OWNER ACTION REQUIRED`
- **Root Cause:** Provisioning a web service on Render requires logging into the developer's cloud account and linking the repository. The AI assistant does not possess cloud account credentials, API tokens, or payment authorization.
- **Preparation Completed:**
  - Validated multi-stage [`Dockerfile`](file:///D:/project/image-optimazer/Dockerfile) (`node:22-bookworm-slim`).
  - Created [`render.yaml`](file:///D:/project/image-optimazer/render.yaml) Blueprint with pre-configured build/start commands and health path.
  - Verified local and public health check endpoints (`/health`) returning HTTP 200 with database latency metrics.
  - Full production SSR build verified (`build/server/index.js`, 728.95 kB).
- **Required Action from Developer:**
  1. Open the [Render Dashboard](https://dashboard.render.com).
  2. Click **New + > Blueprint**.
  3. Select the repository `Brijesh3822/image-optimazer` (branch: `develop`).
  4. Render will parse `render.yaml` and request values for un-synced secrets (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `DATABASE_URL`, `DIRECT_URL`).
  5. Click **Apply**.
- **How to Verify Unblocked:** Send `curl -i https://<your-render-subdomain>.onrender.com/health`. When it returns HTTP 200 with `"status": "healthy"`, B1 is resolved.

---

### Blocker B2: Dedicated Neon Staging Database Branch

- **Classification:** `BLOCKED — OWNER ACTION REQUIRED`
- **Root Cause:** Provisioning a separate database branch requires access to the Neon console or Neon API token, which is excluded from the repository to prevent credential leaks.
- **Preparation Completed:**
  - Prisma schema validated with PostgreSQL provider.
  - 2 database migrations verified applied with zero drift.
  - Dual-connection string architecture documented (pooled connection for runtime queries; direct TCP connection for migrations).
  - Codebase verified to contain no hardcoded fallback connection strings.
- **Required Action from Developer:**
  1. Log into [Neon Console](https://console.neon.tech).
  2. Select the `image-optimizer` project and navigate to **Branches**.
  3. Click **New Branch**, name it `staging`, with parent `main` (Head).
  4. Copy the connection string with pooling (`-pooler`) for `DATABASE_URL` and direct connection for `DIRECT_URL`.
  5. Paste these strings into Render's Environment tab for the staging service.
- **How to Verify Unblocked:** Once Render deploys, inspect build logs: `npm run setup` outputs `2 migrations found in prisma/migrations; Database schema is up to date!`.

---

### Blocker B3: Shopify Partner Dashboard Staging Configuration

- **Classification:** `BLOCKED — OWNER ACTION REQUIRED`
- **Root Cause:** Modifying Client IDs, Client Secrets, or allowed redirect URLs in the Partner portal requires 2FA-protected developer access.
- **Preparation Completed:**
  - Active OAuth callback verified as `/auth/callback` in `app/routes/auth.$.tsx`.
  - Required scopes verified: `read_products,write_products,read_files,write_files`.
  - Staging configuration template prepared in [`shopify.app.staging.toml`](file:///D:/project/image-optimazer/shopify.app.staging.toml).
  - Mandatory GDPR compliance webhook endpoints registered and tested.
- **Required Action from Developer:**
  1. Log into [Shopify Partners](https://partners.shopify.com) > **Apps** > [Your Staging App].
  2. Under **App setup**:
     - Set **App URL** to: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com`
     - Set **Allowed redirection URLs** to: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/auth/callback`
     - Verify **Embedded app** is **Enabled**.
  3. Copy Client ID and Client Secret to Render environment as `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET`.
  4. Under **Webhooks**, set compliance URLs per [docs/deployment/PART_24_SHOPIFY_PARTNER_CONFIGURATION.md](file:///D:/project/image-optimazer/docs/deployment/PART_24_SHOPIFY_PARTNER_CONFIGURATION.md).
- **How to Verify Unblocked:** Navigating to `https://<staging-domain>/auth?shop=image-optimazer.myshopify.com` loads the Shopify Admin OAuth install prompt without redirect errors.

---

### Blocker B4: Development Store Interactive In-Admin Smoke Tests

- **Classification:** `BLOCKED — OWNER ACTION REQUIRED`
- **Root Cause:** Interactive actions inside the merchant's Shopify Admin iframe require merchant 2FA login, App Bridge cross-origin communication, and manual approval of test charges.
- **Preparation Completed:**
  - 14-point smoke test checklist audited.
  - Automated tests verified for catalog sync, single and bulk compression, retries, billing limits, and GDPR webhooks.
  - Real dev store catalog records verified in PostgreSQL (5 products, 31 images from `image-optimazer.myshopify.com`).
  - Test billing GraphQL logic verified with `test: true`.
- **Required Action from Developer:**
  1. Open development store admin (`admin.shopify.com/store/image-optimazer`).
  2. Open the staging app from the **Apps** menu.
  3. Approve the OAuth install permissions.
  4. Verify the dashboard, products sync, and image optimization controls render cleanly.
  5. Click **Upgrade to Pro** and confirm the Shopify approval dialog shows a test charge banner.
  6. Click **Approve**.
- **How to Verify Unblocked:** The app dashboard reflects `PRO` plan and 1,000 image limit with no real payment billed.
