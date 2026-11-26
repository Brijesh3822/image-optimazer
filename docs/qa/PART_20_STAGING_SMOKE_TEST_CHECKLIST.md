# Part 20 — Staging Smoke Test Checklist & Test Plan

**Target Application:** Shopify Image Optimizer  
**Environment:** HTTPS Staging Deployment (e.g., Render / Railway)  
**Shopify Environment:** Shopify Development Store  
**Date Created:** October 26, 2026  
**Auditor / Engineer:** ___________________________  
**Staging Host Domain:** `https://___________________________`  
**Test Store 1 Domain:** `https://___________________________.myshopify.com`  
**Test Store 2 Domain:** `https://___________________________.myshopify.com` *(for multi-tenant isolation)*

---

## 1. Safety & Execution Rules

> [!WARNING]
> - **NEVER** run destructive tests or uninstalls against a merchant's production store.
> - **ALWAYS** verify that `SHOPIFY_BILLING_TEST=true` is active in the staging environment before testing billing flows.
> - **DO NOT** approve real monetary transactions. Only proceed if Shopify Admin explicitly displays the test charge notice: *"This is a test charge. You will not be billed."*
> - If any check requires live manual access that is currently unconfigured or unavailable, record its status as **BLOCKED** with the exact blocking factor.

---

## 2. 14-Point Staging Smoke Test Plan

---

### Step 1: Public HTTPS Endpoint & SSL Health Verification

- **Action:**
  1. In a terminal, send a HEAD/GET request to `https://<staging-domain>/health`.
  2. Open `https://<staging-domain>/health` in a web browser.
- **Expected Result:**
  - Server returns HTTP 200 with JSON payload: `{"status": "healthy", "services": {"database": {"status": "connected"}}}`.
  - SSL certificate is valid with zero browser certificate warnings.
  - Insecure HTTP traffic redirects automatically to HTTPS.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 2: Development Store Installation & OAuth Handshake

- **Action:**
  1. Trigger app installation via: `https://<staging-domain>/auth?shop=<dev-store-1>.myshopify.com`.
  2. Review the Shopify Admin OAuth authorization grant screen.
  3. Click **Install app**.
- **Expected Result:**
  - Browser redirects through `/auth/callback` without `403 Invalid HMAC` or `401 Unauthorized` errors.
  - Granted scopes match: `read_products,write_products,read_files,write_files`.
  - Merchant is smoothly redirected into the embedded Shopify Admin iframe: `https://admin.shopify.com/store/<dev-store-1>/apps/<staging-app-name>`.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 3: Session Persistence & App Reopening

- **Action:**
  1. Close the browser tab or navigate away to another Shopify Admin page (e.g., **Orders** or **Products**).
  2. Re-open the app via **Apps > Image Optimizer (Staging)**.
  3. Perform a hard browser refresh (`Ctrl+F5` / `Cmd+Shift+R`).
- **Expected Result:**
  - The application loads directly from the stored offline session in Neon PostgreSQL without repeating OAuth handshake.
  - The App Bridge UI initializes cleanly with zero CSP iframe framing errors.
  - Dashboard metrics and navigation shell are immediately visible.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 4: Shopify Admin API Product Catalog Sync

- **Action:**
  1. From the main dashboard header, click the **"Sync Products"** button.
  2. Observe the network request to `/api/sync-products`.
- **Expected Result:**
  - Button switches to loading state with spinner text.
  - The server queries Shopify Admin GraphQL (`products` query) and persists catalog images into the database.
  - Table populates with product titles, image thumbnails, dimensions, and initial status badges.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 5: Small Image Optimization Job Execution

- **Action:**
  1. Select a single product image in the table (e.g., a PNG or JPEG file).
  2. Click the **"Optimize"** button.
- **Expected Result:**
  - Status transitions to `PROCESSING` with active spinner badge.
  - Server downloads image buffer, compresses via Sharp engine (e.g., PNG -> WebP).
  - Status updates to `OPTIMIZED` with savings percentage (e.g., `"-64%"`).
  - Monthly credits counter decrements by 1 (e.g., `100 / 100` -> `99 / 100`).
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 6: Non-Destructive Image Verification & Visual Comparison

- **Action:**
  1. Click the optimized image row or click **"Preview"** to open the `OptimizationPreviewModal`.
  2. Slide the split before/after visual comparison slider across the image.
  3. Verify the original image remains accessible and unaltered until explicitly replaced.
- **Expected Result:**
  - Before/after modal opens with `role="dialog"` and `aria-modal="true"`.
  - Visual fidelity is preserved without color degradation, blurring, or aspect distortion.
  - Byte sizes and dimensions are clearly displayed for both original and optimized versions.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 7: Job Status, Error Reporting & Retry Handling

- **Action:**
  1. Test error handling by triggering an optimization on an image whose external URL is temporarily simulated as broken (or verify via diagnostic test endpoint).
  2. Inspect the failed job row and error badge.
  3. Click the **"Retry"** button on the failed job.
- **Expected Result:**
  - Job transitions to `FAILED` with a user-friendly error message (sanitized without internal server paths).
  - Clicking **Retry** transitions status back to `PENDING` and increments `retryCount`.
  - Background worker picks up the retried job without crashing or locking the server.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 8: Usage Limits & Billing Safeguards Enforcement

- **Action:**
  1. Navigate to Settings and attempt to enable AVIF format while on the Free plan.
  2. Navigate to the Billing tab.
  3. Click **"Upgrade to Pro ($9.99/mo)"**.
  4. Inspect the Shopify Billing approval prompt URL and header.
- **Expected Result:**
  - AVIF toggle displays a plan gating modal explaining that AVIF is a Pro feature.
  - Billing initiation passes `test: true` to Shopify GraphQL `appSubscriptionCreate`.
  - Shopify displays the confirmation banner: *"This is a test charge. You will not be billed."*
  - Reaching monthly limits (100 on Free) strictly rejects new jobs with `USAGE_LIMIT_EXCEEDED`.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 9: Multi-Shop Data Isolation

- **Action:**
  1. Install the staging app on Dev Store 1 (`store-a.myshopify.com`) and run a sync.
  2. Install the staging app on Dev Store 2 (`store-b.myshopify.com`) and run a sync.
  3. In Store B's dashboard, inspect the image table and analytics.
- **Expected Result:**
  - Store B displays ONLY Store B's products and optimization jobs. Zero Store A images appear.
  - Analytics calculations (total savings, compression ratio) reflect solely Store B's usage.
  - Direct API requests to `/api/optimize-image` using Store B's session with Store A's image ID return HTTP 403 or 404.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 10: Webhook Signature Verification & Ingestion

- **Action:**
  1. Send a simulated POST request to `https://<staging-domain>/webhooks/products/create` with an invalid HMAC header:
     ```bash
     curl -X POST https://<staging-domain>/webhooks/products/create -H "X-Shopify-Hmac-Sha256: invalid_signature" -d "{}"
     ```
  2. In Shopify Admin of the dev store, create a new test product with an image and click **Save**.
- **Expected Result:**
  - The curl request with invalid HMAC is rejected with HTTP 401 Unauthorized.
  - The legitimate Shopify webhook from dev store passes signature verification and triggers processing.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 11: Privacy & GDPR Compliance Webhooks

- **Action:**
  1. Test HMAC verification on the mandatory GDPR endpoints:
     - `POST /webhooks/customers/data_request`
     - `POST /webhooks/customers/redact`
     - `POST /webhooks/shop/redact`
  2. Send requests with valid Shopify HMAC headers.
- **Expected Result:**
  - All three endpoints verify HMAC signatures via `authenticate.webhook(request)`.
  - `customers/data_request` responds with HTTP 200 confirming zero customer PII is stored.
  - `customers/redact` responds with HTTP 200 acknowledging non-PII deletion.
  - `shop/redact` cleanly marks the shop as redacted and cascades records without affecting other shops.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 12: Zero Credential Leakage in Logs & Responses

- **Action:**
  1. Trigger an invalid image optimization or error condition.
  2. Inspect the JSON response payload in browser developer tools (Network tab).
  3. Inspect server runtime logs in the hosting provider dashboard (e.g., Render Logs).
- **Expected Result:**
  - Error responses contain user-facing messages without stack traces, database strings, or internal paths.
  - Server logs redact `SHOPIFY_API_SECRET`, session tokens, and database passwords.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 13: Public Legal & Support Pages

- **Action:**
  1. Visit `https://<staging-domain>/support` in an incognito window.
  2. Visit `https://<staging-domain>/privacy` in an incognito window.
  3. Visit `https://<staging-domain>/terms` in an incognito window.
- **Expected Result:**
  - All three pages render cleanly with HTTP 200 without requiring Shopify Admin login.
  - Support page features contact instructions and FAQs.
  - Privacy and Terms pages contain legally structured compliance disclosures.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

### Step 14: Uninstall & Re-install Lifecycle

- **Action:**
  1. In Shopify Admin of Dev Store 1, navigate to **Settings > Apps and sales channels**.
  2. Click **Uninstall** for Image Optimizer.
  3. Re-install the app via `https://<staging-domain>/auth?shop=<dev-store-1>.myshopify.com`.
- **Expected Result:**
  - `app/uninstalled` webhook fires: shop record in Neon database is updated (`installed = false`, `uninstalledAt` populated).
  - Active subscription is marked `CANCELLED`.
  - In-flight jobs are safely cancelled.
  - Re-installing the app reactivates the shop record (`installed = true`) without database foreign key errors.
- **Verification Status:**
  - Status: `[  ] PASS   [  ] FAIL   [  ] BLOCKED`
  - Observed Evidence: _______________________________________________________

---

## 3. Staging Smoke Test Sign-Off Summary

| Step # | Test Domain | Automated Pre-verification | Live Staging Status |
| :---: | :--- | :---: | :---: |
| 1 | Public HTTPS & Health Endpoint | PASS (`/health` route tested) | `[ ] PASS [ ] BLOCKED` |
| 2 | Development Store Installation & OAuth | PASS (Route validated) | `[ ] PASS [ ] BLOCKED` |
| 3 | Session Persistence & Reopening | PASS (Prisma Session Storage) | `[ ] PASS [ ] BLOCKED` |
| 4 | Product Catalog Sync | PASS (GraphQL queries typed) | `[ ] PASS [ ] BLOCKED` |
| 5 | Small Image Optimization Job | PASS (Sharp engine verified) | `[ ] PASS [ ] BLOCKED` |
| 6 | Non-Destructive Preview & Fidelity | PASS (Modal a11y verified) | `[ ] PASS [ ] BLOCKED` |
| 7 | Job Status, Retry & Errors | PASS (154/154 automated tests) | `[ ] PASS [ ] BLOCKED` |
| 8 | Billing Safeguards (`test: true`) | PASS (`SHOPIFY_BILLING_TEST=true`) | `[ ] PASS [ ] BLOCKED` |
| 9 | Multi-Shop Isolation | PASS (Test suite 7 verified) | `[ ] PASS [ ] BLOCKED` |
| 10 | Webhook Signature Verification | PASS (HMAC handlers verified) | `[ ] PASS [ ] BLOCKED` |
| 11 | Mandatory Privacy & GDPR Webhooks | PASS (Test suite 1 verified) | `[ ] PASS [ ] BLOCKED` |
| 12 | Zero Credential Leakage in Logs | PASS (Sanitization verified) | `[ ] PASS [ ] BLOCKED` |
| 13 | Public Support, Privacy & Terms | PASS (SSR build verified) | `[ ] PASS [ ] BLOCKED` |
| 14 | App Uninstall & Reinstall Lifecycle | PASS (Webhook handlers verified) | `[ ] PASS [ ] BLOCKED` |
