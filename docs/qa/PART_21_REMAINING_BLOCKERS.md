# Part 21 — Remaining External Blockers & Action Plan

## 1. Executive Summary

All local software development, automated test suites (154/154 passed), TypeScript verification, linting, production SSR compilation, and database migration checks are **100% complete**.

However, completing live public HTTPS staging deployment and end-to-end Shopify merchant verification requires actions in third-party platforms that necessitate owner authentication, credit/account permissions, and browser interaction.

This document details each remaining blocker, the exact reason it cannot be completed autonomously by an AI assistant, and the precise steps the developer must take.

---

## 2. Inventory of Remaining Blockers

```
┌───────────────────────────────────────────────────────────────────────────────┐
│                        REMAINING BLOCKERS OVERVIEW                            │
├────┬─────────────────────────────┬──────────────────────────┬────────────────┤
│ ID │ Blocker Domain              │ Autonomous Agent Status  │ Developer Role │
├────┼─────────────────────────────┼──────────────────────────┼────────────────┤
│ B1 │ Staging Host Provisioning   │ BLOCKED (No Render auth) │ Manual Action  │
│ B2 │ Neon Staging Branch Setup   │ BLOCKED (No Neon auth)   │ Manual Action  │
│ B3 │ Partner Dashboard Staging   │ BLOCKED (No Partner auth)│ Manual Action  │
│ B4 │ Dev Store OAuth & Billing   │ BLOCKED (Browser OAuth)  │ Manual Action  │
└────┴─────────────────────────────┴──────────────────────────┴────────────────┘
```

---

## 3. Detailed Blocker Analysis & Action Steps

---

### Blocker B1: Staging Host Service Creation (Render / Railway)

- **Classification:** `BLOCKED`
- **Root Cause:** Provisioning a web service on Render or Railway requires logging into the developer's cloud account and linking the repository. The AI assistant does not possess external cloud credentials, API tokens, or payment authorization.
- **Why It Cannot Be Automated:** Creating resources in cloud hosting providers incurs hosting quotas and requires authenticating via OAuth/SSO or API tokens that are not stored in the repository.
- **Risk if Delayed:** The application cannot receive inbound HTTPS traffic from Shopify Admin or public webhooks.
- **Required Action from Developer:**
  1. Open [Render Dashboard](https://dashboard.render.com).
  2. Click **New + > Web Service** and select `Brijesh3822/image-optimazer` (branch: `develop`).
  3. Set build command:
     ```bash
     npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build
     ```
  4. Set start command:
     ```bash
     npm run setup && npm run start
     ```
  5. Copy your assigned public staging URL (e.g., `https://shopify-image-optimizer-staging.onrender.com`).
- **How to Verify Unblocked:** Send `curl -i https://<staging-url>/health`. When it returns HTTP 200, Blocker B1 is resolved.

---

### Blocker B2: Dedicated Neon Staging Database Branch

- **Classification:** `BLOCKED`
- **Root Cause:** Provisioning a database branch requires access to the Neon console or Neon API key, which is intentionally excluded from the repository to prevent credential leaks.
- **Why It Cannot Be Automated:** Running staging tests (which include uninstall webhooks and GDPR deletions) against the main database branch risks altering development or production records.
- **Risk if Delayed:** Staging operations could contaminate development data.
- **Required Action from Developer:**
  1. Log into [Neon Console](https://console.neon.tech).
  2. Select the `image-optimizer` project and navigate to **Branches**.
  3. Click **New Branch**, name it `staging`, with parent `main`.
  4. Copy the connection string with pooling (`-pooler`) for `DATABASE_URL` and direct connection for `DIRECT_URL`.
  5. Paste these strings into Render's **Environment** tab.
- **How to Verify Unblocked:** Once Render deploys, inspect logs: `npm run setup` should output `Database schema is up to date!` with zero migration drift.

---

### Blocker B3: Shopify Partner Dashboard App Configuration

- **Classification:** `BLOCKED`
- **Root Cause:** Shopify Partner Dashboard settings require an authenticated session in `partners.shopify.com`.
- **Why It Cannot Be Automated:** Modifying Client IDs, Client Secrets, or allowed redirect URLs in the Partner portal requires 2FA-protected developer access.
- **Risk if Delayed:** Shopify OAuth handshake will fail with `400 Bad Request: redirect_uri is not whitelisted`.
- **Required Action from Developer:**
  1. Log into [Shopify Partners](https://partners.shopify.com) > **Apps** > [Your Staging App].
  2. Under **App setup**:
     - Set **App URL** to: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com`
     - Set **Allowed redirection URLs** to: `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/auth/callback`
     - Verify **Embedded app** is **Enabled**.
  3. Copy the **Client ID** and **Client Secret** and add them to Render's environment variables as `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET`.
  4. Under **Webhooks**, set compliance URLs per [docs/deployment/PART_20_SHOPIFY_DASHBOARD_CHECKLIST.md](file:///d:/project/image-optimazer/docs/deployment/PART_20_SHOPIFY_DASHBOARD_CHECKLIST.md).
- **How to Verify Unblocked:** Navigating to `https://<staging-domain>/auth?shop=<dev-store>.myshopify.com` loads the Shopify Admin OAuth install prompt without redirect errors.

---

### Blocker B4: Development Store End-to-End Smoke Testing

- **Classification:** `BLOCKED`
- **Root Cause:** Executing the 14-point smoke test requires physical browser interaction inside a merchant's Shopify Admin iframe.
- **Why It Cannot Be Automated:** Browser automation inside an authenticated Shopify Admin store requires merchant 2FA login, App Bridge cross-origin communication, and manual approval of test charges.
- **Risk if Delayed:** Visual UI defects, App Bridge navigation quirks, or store-specific CDN edge cases could remain undetected prior to merchant release.
- **Required Action from Developer:**
  1. Follow the test checklist in [docs/qa/PART_20_STAGING_SMOKE_TEST_CHECKLIST.md](file:///d:/project/image-optimazer/docs/qa/PART_20_STAGING_SMOKE_TEST_CHECKLIST.md).
  2. Complete each step on your Shopify development store:
     - Install and grant scopes
     - Verify session persistence on page refresh
     - Sync product catalog
     - Optimize a single test image
     - Verify before/after preview modal
     - Test plan upgrade with test billing approval (`test: true`)
     - Test app uninstallation
- **How to Verify Unblocked:** Record tester initials, dates, and observed results in the checklist sign-off section.

---

## 4. Resolution Order

To unblock the staging deployment in the most efficient sequence:

```
Step 1 (Neon Branch)  ───► Step 2 (Render Host) ───► Step 3 (Partner Dashboard) ───► Step 4 (Dev Store Test)
  Create `staging`          Deploy Web Service         Add Staging URL &              Execute 14-point
  branch & copy URLs        with env variables         whitelisted callback           smoke checklist
```
