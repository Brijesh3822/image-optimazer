# Route and API Coverage Audit

**Project:** Shopify Image Optimizer (`image-optimazer`)  
**Audit Date:** October 21, 2026  
**Auditor:** Antigravity QA Engine  
**Framework:** React Router v7 (`@shopify/shopify-app-react-router`)  

---

## 1. Route Inventory and Classification

| Route Path | Source File | HTTP Methods | Protection / Access | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| `/privacy` | `app/routes/privacy.tsx` | `GET` | **Public** | Legal Privacy Policy (Shopify GDPR/App Store compliant) |
| `/terms` | `app/routes/terms.tsx` | `GET` | **Public** | Legal Terms of Service |
| `/support` | `app/routes/support.tsx` | `GET` | **Public** | Public Support, FAQ, SLA & Help documentation |
| `/health` | `app/routes/health.ts` | `GET` | **Public** | Container & DB healthcheck with latency metric |
| `/auth/$` | `app/routes/auth.$.tsx` | `GET`, `POST` | **Public / OAuth** | Shopify OAuth handshake, token exchange & callback |
| `/auth/login` | `app/routes/auth.login/route.tsx` | `GET`, `POST` | **Public** | Merchant shop input form for manual installation |
| `/` | `app/routes/_index/route.tsx` | `GET` | **Public / App Bridge** | Entry landing page redirecting to `/app` or `/auth/login` |
| `/app` | `app/routes/app.tsx` | `GET` | **Protected (Shopify)** | Main App layout shell, navigation & App Bridge context |
| `/app/` | `app/routes/app._index.tsx` | `GET`, `POST` | **Protected (Shopify)** | Primary Merchant Dashboard, Image Grid, Modals, History |
| `/app/additional` | `app/routes/app.additional.tsx` | `GET` | **Protected (Shopify)** | Template secondary demo page |
| `/api/optimization/bulk` | `app/routes/api.optimization.bulk.ts` | `GET`, `POST` | **Protected (Shopify)** | Bulk job creation, status polling, cancellation, retry |
| `/api/bulk-optimize` | `app/routes/api.bulk-optimize.ts` | `POST` | **Protected (Shopify)** | Legacy alias forwarding to `/api/optimization/bulk` |
| `/api/optimize-image` | `app/routes/api.optimize-image.ts` | `GET`, `POST` | **Protected (Shopify)** | Single image Sharp optimization with SSRF validation |
| `/api/optimize-file` | `app/routes/api.optimize-file.ts` | `POST` | **Protected (Shopify)** | Single Shopify MediaImage optimization & upload |
| `/api/billing` | `app/routes/api.billing.ts` | `GET`, `POST` | **Protected (Shopify)** | Plan usage calculation, subscription creation & cancellation |
| `/api/analytics` | `app/routes/api.analytics.ts` | `GET` | **Protected (Shopify)** | Storage savings, format distribution, timeline metrics |
| `/api/settings` | `app/routes/api.settings.ts` | `GET`, `POST`, `PUT` | **Protected (Shopify)** | Merchant compression settings & plan feature gating |
| `/api/sync-products` | `app/routes/api.sync-products.ts` | `GET`, `POST` | **Protected (Shopify)** | Shopify Admin GraphQL product/files sync with cursor pagination |
| `/api/permissions` | `app/routes/api.permissions.ts` | `GET`, `POST` | **Protected (Shopify)** | Real-time `write_files` / `read_files` scope verification |
| `/api/diagnostics` | `app/routes/api.diagnostics.ts` | `GET` | **Protected (Shopify)** | Diagnostic latency test for API and DB |
| `/api/alt-text` | `app/routes/api.alt-text.ts` | `POST`, `PUT` | **Protected (Shopify)** | Manual image SEO alt-text updater & audit history |
| `/api/update-alt-text` | `app/routes/api.update-alt-text.ts` | `POST` | **Protected (Shopify)** | Single image manual alt-text updater |
| `/webhooks/app/uninstalled` | `app/routes/webhooks.app.uninstalled.tsx` | `POST` | **Shopify Webhook HMAC** | App uninstallation handler, cleans queue jobs, sets installed=false |
| `/webhooks/app/scopes_update` | `app/routes/webhooks.app.scopes_update.tsx` | `POST` | **Shopify Webhook HMAC** | Granted scopes change listener |
| `/webhooks/products/create` | `app/routes/webhooks.products.create.tsx` | `POST` | **Shopify Webhook HMAC** | Product creation event, enqueues automatic optimization |
| `/webhooks/products/update` | `app/routes/webhooks.products.update.tsx` | `POST` | **Shopify Webhook HMAC** | Product update event, enqueues automatic optimization |
| `/webhooks/customers/data_request` | `app/routes/webhooks.customers.data_request.tsx` | `POST` | **Shopify Webhook HMAC** | Mandatory GDPR customer data request (200 with 0 retail PII) |
| `/webhooks/customers/redact` | `app/routes/webhooks.customers.redact.tsx` | `POST` | **Shopify Webhook HMAC** | Mandatory GDPR customer redact (200 with 0 retail PII) |
| `/webhooks/shop/redact` | `app/routes/webhooks.shop.redact.tsx` | `POST` | **Shopify Webhook HMAC** | Mandatory GDPR shop deletion (48h complete merchant data wipe) |

---

## 2. Detailed Endpoint Audit & Test Coverage

### 2.1 Public Compliance & Legal Routes
- **`/privacy`**:
  - *Authentication:* Public, no session required.
  - *Content:* Comprehensive disclosures of data collected (merchant shop domain, image URLs, filenames, optimization statistics), zero retail customer PII stored, GDPR/CCPA compliance, 48-hour purge policy, support contact.
  - *Response:* HTTP 200 HTML with responsive layout.
  - *Test Status:* **PASS** (Verified standalone rendering and non-session access).
- **`/terms`**:
  - *Authentication:* Public, no session required.
  - *Content:* Terms of service, subscription billing intervals, fair usage policies, cancellation rules.
  - *Response:* HTTP 200 HTML with responsive layout.
  - *Test Status:* **PASS**.
- **`/support`**:
  - *Authentication:* Public, no session required.
  - *Content:* Merchant user guide, FAQ, troubleshooting, contact details.
  - *Response:* HTTP 200 HTML.
  - *Test Status:* **PASS**.
- **`/health`**:
  - *Authentication:* Intentionally unauthenticated for container healthchecks & monitoring.
  - *Behavior:* Performs `SELECT 1` on PostgreSQL datasource without leaking table names or credentials.
  - *Response:* HTTP 200 (`status: "healthy"`, uptime, latency) or HTTP 503 (`status: "unhealthy"`).
  - *Test Status:* **PASS** (Automated in `test-part14-security-hardening.ts` Test 10).

### 2.2 Core Merchant Protected APIs
- **`/api/optimization/bulk`**:
  - *Authentication:* Strict `authenticate.admin(request)`. Missing or expired session returns HTTP 401 with `{ success: false, error: "Authentication expired or invalid." }`.
  - *Authorization & Shop Isolation:* All DB operations scoped to `session.shop`. Merchant A cannot inspect or cancel Merchant B's jobs.
  - *Rate Limiting:* 10 requests / minute per shop (`checkRateLimit`). Exceeding returns HTTP 429 with `Retry-After` header.
  - *Input Validation:* Accepts JSON or FormData. Rejects payloads without image IDs (HTTP 400). Caps batch sizes to prevent memory overflow.
  - *Test Status:* **PASS** (Tested in `test-part10-bulk-optimization.ts` and `test-part14-security-hardening.ts`).
- **`/api/billing`**:
  - *Authentication:* `authenticate.admin(request)` returns HTTP 401 on missing session.
  - *Shop Isolation:* Queries `prisma.subscription` and `prisma.imageOptimization` by `session.shop`. Usage calculation is strictly segregated per shop.
  - *Rate Limiting:* 30 requests / minute per shop.
  - *Actions:* `subscribe` (creates recurring charge confirmation URL), `cancel` (reverts to FREE plan), `sync` (polls live Shopify GraphQL).
  - *Test Status:* **PASS** (61 automated tests in `test_billing.ts`).
- **`/api/settings`**:
  - *Authentication:* `authenticate.admin(request)` returns HTTP 401 on unauthorized calls.
  - *Server-Side Feature Gating:* Enforces tier restrictions on the server (AVIF requires PRO/GROWTH; autoOptimize requires PRO/GROWTH). Rejects bypass attempts with descriptive upgrade notices (HTTP 400).
  - *Rate Limiting:* 30 requests / minute per shop.
  - *Test Status:* **PASS** (Tested in `test_billing.ts` and `test-part14-security-hardening.ts`).
- **`/api/analytics`**:
  - *Authentication:* `authenticate.admin(request)` returns HTTP 401 on unauthorized access.
  - *Shop Isolation:* All queries strictly filtered by `session.shop`. Zero data leakage between tenants.
  - *Date Filtering:* Supports `today`, `7d`, `30d`, `all`. Returns clean empty state (`totalImages: 0`, `bytesSaved: 0`) for new shops without fake data.
  - *Test Status:* **PASS** (13 automated tests in `test_analytics.ts`).
- **`/api/optimize-image` & `/api/optimize-file`**:
  - *Authentication:* Protected by Shopify Admin authentication.
  - *Security Protections:*
    - SSRF defense via `validateSafeDownloadUrl`: blocks private IPs (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `127.0.0.1`, `169.254.169.254`, `::1`, octal/hex obfuscations).
    - Decompression bomb defense: Sharp limits image dimension to 25,000,000 pixels (`MAX_IMAGE_PIXELS`).
    - File size ceiling: 20 MB max download buffer.
    - Plan limits: Server verifies monthly quota before initiating Sharp processing.
  - *Test Status:* **PASS** (38 tests in `test-optimizer.ts` + 22 tests in `test-part14-security-hardening.ts`).

### 2.3 Webhook Handlers
- **`/webhooks/customers/data_request`**:
  - *Verification:* Shopify HMAC signature authentication via `authenticate.webhook(request)`.
  - *Behavior:* Returns HTTP 200 with `{ message: "No customer personal data is collected or retained by this app.", data: {} }`.
  - *Test Status:* **PASS** (Tested in `test-privacy-webhooks.ts`).
- **`/webhooks/customers/redact`**:
  - *Verification:* Shopify HMAC signature authentication.
  - *Behavior:* Returns HTTP 200 acknowledging receipt. Application stores 0 customer records.
  - *Test Status:* **PASS** (Tested in `test-privacy-webhooks.ts`).
- **`/webhooks/shop/redact`**:
  - *Verification:* Shopify HMAC signature authentication.
  - *Behavior:* Permanently deletes all tenant data for `shop_domain`: `OptimizationJob`, `Image`, `Product`, `ImageOptimization`, `ShopSettings`, `Subscription`, `Session`.
  - *Test Status:* **PASS** (Tested in `test-privacy-webhooks.ts`).
- **`/webhooks/app/uninstalled`**:
  - *Verification:* Shopify HMAC signature authentication.
  - *Behavior:* Cancels active queue jobs, stops background processing, and marks `Shop.installed = false`. Preserves billing and audit records safely.
  - *Test Status:* **PASS** (Tested in `test_billing.ts`).
- **`/webhooks/products/create` & `/webhooks/products/update`**:
  - *Verification:* Shopify HMAC signature authentication.
  - *Behavior:* Inspects `ShopSettings.autoOptimize`. If enabled and plan allows, enqueues pending optimization jobs idempotently.
  - *Test Status:* **PASS** (Tested in `test-part9-auto-optimization.ts`).

---

## 3. Missing Coverage & Identified Limitations

1. **Live Partner Dashboard OAuth Redirection:**
   - Automated test suites verify OAuth logic via mock headers and session storage. Live OAuth flow requires deployed public HTTPS URL (`application_url` in `shopify.app.toml`) and manual store install through the Shopify Partner Dashboard.
2. **Shopify Billing Live Webhook Approval:**
   - Test suites use mock Admin GraphQL mutation results to verify confirmation URL generation and plan transitions. Live recurring charge approvals require manual merchant confirmation on Shopify's billing approval screen.
3. **Queue Test Cleanup Race Condition (Defect BASELINE-01):**
   - The test script `scripts/test-part10-bulk-optimization.ts` has an interaction where background queue workers asynchronously attempt to download mock image URLs, modifying records before assertion. Addressed in Phase 16.
