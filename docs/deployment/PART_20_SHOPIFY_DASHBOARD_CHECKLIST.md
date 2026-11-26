# Part 20 — Shopify Partner Dashboard Staging Configuration Checklist

## 1. Overview & Pre-requisites

This checklist outlines the manual configuration steps required in the **Shopify Partner Dashboard** for staging deployment and verification.

> [!NOTE]
> Shopify Partner Dashboard settings require authenticated browser interaction in the Shopify Partner portal. They cannot be altered silently or automatically without an authenticated CLI session linked directly to the staging partner app.

---

## 2. Partner Dashboard Verification Checklist

### 2.1 App Setup & URLs

Navigate to: **Shopify Partner Dashboard > Apps > [Your Staging App] > App setup**

- [ ] **App Name:** Set to `Image Optimizer (Staging)` (or designated staging name).
- [ ] **App URL:** Set to the public HTTPS staging URL:
  ```
  https://<your-staging-domain>
  ```
  *(Example: `https://image-optimizer-staging.onrender.com` — do NOT include trailing slash).*
- [ ] **Allowed Redirection URLs (OAuth Whitelist):**
  Ensure the active OAuth callback endpoint is whitelisted:
  ```
  https://<your-staging-domain>/auth/callback
  ```
  *(Note: `@shopify/shopify-app-react-router` handles token exchange at `/auth/callback`).*
- [ ] **Embedded App Toggle:**
  - Verify **Embedded app** is set to **Enabled**.
  - This ensures the application loads seamlessly inside the Shopify Admin iframe via App Bridge v4.

---

### 2.2 Access Scopes

Navigate to: **App setup > Access scopes** or manage via `shopify.app.staging.toml`:

- [ ] Verify the following 4 scopes are requested:
  - `read_products` (Enables syncing merchant catalog images)
  - `write_products` (Enables updating product image media after optimization)
  - `read_files` (Enables listing files stored in Shopify Files CDN)
  - `write_files` (Enables uploading optimized files via staged upload mutations)
- [ ] Ensure NO extraneous or high-risk scopes (e.g., `read_orders`, `read_customers`) are requested.
- [ ] Confirm **Use legacy install flow** is **Disabled** (use current OAuth grant flow).

---

### 2.3 Webhook Subscriptions & HTTPS Delivery

Navigate to: **App setup > Webhooks** or deploy via `shopify.app.staging.toml`:

- [ ] **Webhook API Version:** Set to `2026-07` (matches `ApiVersion.July26` in `app/shopify.server.ts`).
- [ ] Verify standard lifecycle & automation webhook subscriptions:
  | Topic | Target HTTPS URL | Delivery Format | Status |
  | :--- | :--- | :---: | :---: |
  | `app/uninstalled` | `https://<your-staging-domain>/webhooks/app/uninstalled` | EventBridge / HTTPS | [ ] Configured |
  | `app/scopes_update` | `https://<your-staging-domain>/webhooks/app/scopes_update` | HTTPS | [ ] Configured |
  | `products/create` | `https://<your-staging-domain>/webhooks/products/create` | HTTPS | [ ] Configured |
  | `products/update` | `https://<your-staging-domain>/webhooks/products/update` | HTTPS | [ ] Configured |

---

### 2.4 Mandatory Privacy & GDPR Compliance Webhooks

Navigate to: **App setup > Mandatory webhooks (GDPR compliance)**:

- [ ] **Customer data request endpoint:**
  ```
  https://<your-staging-domain>/webhooks/customers/data_request
  ```
  *(Returns confirmation that the app stores zero customer PII).*
- [ ] **Customer data deletion endpoint:**
  ```
  https://<your-staging-domain>/webhooks/customers/redact
  ```
  *(Returns acknowledgement that no customer PII is retained).*
- [ ] **Shop data deletion endpoint:**
  ```
  https://<your-staging-domain>/webhooks/shop/redact
  ```
  *(Cascades deletion of merchant settings and optimization history 48 hours post-uninstallation).*

---

### 2.5 Billing Safeguards & Test Mode

Navigate to: **App setup > Test store distribution / Monetization**:

- [ ] Confirm that staging app utilizes test billing mode:
  - Staging environment variable `SHOPIFY_BILLING_TEST=true`.
  - When initiating subscriptions on a development store, Shopify Admin MUST display a test approval prompt indicating:
    `"This is a test charge. You will not be billed."`
- [ ] Never approve real payment methods or production charges during staging verification.

---

### 2.6 Merchant Support & Legal Links

Navigate to: **App setup > App store listing** (or Merchant support section):

- [ ] **App Support URL:** Point to `https://<your-staging-domain>/support`
- [ ] **Privacy Policy URL:** Point to `https://<your-staging-domain>/privacy`
- [ ] **Terms of Service URL:** Point to `https://<your-staging-domain>/terms`
- [ ] Verify all three URLs respond over HTTPS with HTTP 200 without requiring Shopify Admin authentication.

---

### 2.7 Development Store Testing Access

Navigate to: **Partner Dashboard > Stores > [Select Development Store]**:

- [ ] Ensure the test store has **Developer preview** or standard test store features enabled.
- [ ] Confirm the test store is populated with sample products and images (JPEG, PNG, WebP) for smoke testing.
- [ ] Verify that the test store can install custom or draft apps from your Partner account.

---

## 3. Checklist Verification Sign-Off

| Configuration Item | Verified By (Developer) | Timestamp | Outcome |
| :--- | :--- | :--- | :---: |
| App URL & Redirect Whitelist | _______________________ | ______________ | `[ ] PASS  [ ] FAIL` |
| Scopes (`read/write_products,read/write_files`) | _______________________ | ______________ | `[ ] PASS  [ ] FAIL` |
| Webhook Subscriptions (API 2026-07) | _______________________ | ______________ | `[ ] PASS  [ ] FAIL` |
| GDPR Compliance Webhooks | _______________________ | ______________ | `[ ] PASS  [ ] FAIL` |
| Test Billing Safeguards Confirmed | _______________________ | ______________ | `[ ] PASS  [ ] FAIL` |
| Support & Legal URLs Live | _______________________ | ______________ | `[ ] PASS  [ ] FAIL` |
| Dev Store Installation Ready | _______________________ | ______________ | `[ ] PASS  [ ] FAIL` |
