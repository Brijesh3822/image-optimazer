# Part 27 — Owner-Guided Shopify Partner Staging Setup

## 1. Current Status

**Status:** **`BLOCKED — OWNER ACTION REQUIRED`**

- **Authenticated CLI Account:** `dobariyabrijesh5858@gmail.com`, Organization `image optimaizer` (`229838318`).
- **Existing Dev App (`shopify.app.toml`):** `image optimazer` (`client_id`: `15b7408d38d3502b5e843ffe05fffebe`, Dev Store: `image-optimazer.myshopify.com`).
- **Staging Config (`shopify.app.staging.toml`):** Contains placeholders (`<YOUR_STAGING_CLIENT_ID>`, `<YOUR_STAGING_DOMAIN>`) until the owner creates/links the staging app and permanent Render HTTPS URL.

---

## 2. Exact Staging App Configuration Values

Once Render assigns your permanent HTTPS URL (`https://<render-staging-domain>`), configure the staging app in [https://partners.shopify.com](https://partners.shopify.com) (or [https://dev.shopify.com/dashboard/229838318](https://dev.shopify.com/dashboard/229838318)):

| Field | Required Value |
| :--- | :--- |
| **App Name** | `Image Optimizer (Staging)` |
| **App URL** | `https://<render-staging-domain>` |
| **Allowed Redirection URL(s)** | `https://<render-staging-domain>/auth/callback` |
| **Embedded in Shopify Admin** | `true` (Enabled) |
| **API Access Scopes** | `read_products`, `write_products`, `read_files`, `write_files` |
| **Webhook API Version** | `2026-07` |
| **GDPR: Customer Data Request** | `https://<render-staging-domain>/webhooks/customers/data_request` |
| **GDPR: Customer Redact** | `https://<render-staging-domain>/webhooks/customers/redact` |
| **GDPR: Shop Redact** | `https://<render-staging-domain>/webhooks/shop/redact` |
| **Webhook: `app/uninstalled`** | `https://<render-staging-domain>/webhooks/app/uninstalled` |
| **Webhook: `app/scopes_update`** | `https://<render-staging-domain>/webhooks/app/scopes_update` |
| **Webhook: `products/create`** | `https://<render-staging-domain>/webhooks/products/create` |
| **Webhook: `products/update`** | `https://<render-staging-domain>/webhooks/products/update` |

---

## 3. Credential Transfer & CLI Verification Steps

1. In the staging app's **API credentials** page in Partner Dashboard:
   - Copy **Client ID** -> set `SHOPIFY_API_KEY` in Render staging environment.
   - Reveal & copy **Client Secret** -> set `SHOPIFY_API_SECRET` in Render staging environment.
   - Set `SHOPIFY_APP_URL` = `https://<render-staging-domain>` in Render staging environment and trigger a redeploy.
2. Never put the Client Secret into source files, Git commits, or reports.
3. Optional CLI sync after creating the staging app:
   - Update `client_id`, `application_url`, and `redirect_urls` in [`shopify.app.staging.toml`](file:///D:/project/image-optimazer/shopify.app.staging.toml), then run:
     ```bash
     shopify app info --config staging
     shopify app deploy --config staging
     ```

