# Part 26 — Shopify Partner Dashboard Configuration Guide & Audit

## 1. Current Configuration Status

**Status:** **`BLOCKED — OWNER ACTION REQUIRED`**

### Observed Shopify CLI State:
Running `shopify app info` and `shopify app versions list` verified the local CLI authentication state:
- **Authenticated CLI User:** `dobariyabrijesh5858@gmail.com`
- **Organization:** `image optimaizer` (`229838318`)
- **Existing Dev App (`shopify.app.toml`):** `image optimazer` (`client_id`: `15b7408d38d3502b5e843ffe05fffebe`, App ID: `407410049025`, latest active version `4` from `2026-08-15`, Dev Store: `image-optimazer.myshopify.com`)
- **Staging Config (`shopify.app.staging.toml`):** Still contains placeholders (`client_id = "<YOUR_STAGING_CLIENT_ID>"`, `application_url = "https://<YOUR_STAGING_DOMAIN>"`); running `shopify app info --config staging` returns HTTP 404 (`"Cannot find a valid organization: no app was found for the provided apiKey"`).

---

## 2. Source-Verified Staging App Specification

All route paths and scopes below are verified against the active application codebase:

| Setting | Required Staging Value | Source Reference |
| :--- | :--- | :--- |
| **App Name** | `Image Optimizer (Staging)` | [`shopify.app.staging.toml`](file:///D:/project/image-optimazer/shopify.app.staging.toml#L10) |
| **App URL** | `https://<permanent-render-domain>` | [`app/shopify.server.ts`](file:///D:/project/image-optimazer/app/shopify.server.ts#L37) |
| **OAuth Callback URL** | `https://<permanent-render-domain>/auth/callback` | [`app/shopify.server.ts`](file:///D:/project/image-optimazer/app/shopify.server.ts#L38), [`app/routes/auth.$.tsx`](file:///D:/project/image-optimazer/app/routes/auth.$.tsx#L8) |
| **Embedded App** | `true` (Embedded in Shopify Admin) | [`app/routes/app.tsx`](file:///D:/project/image-optimazer/app/routes/app.tsx#L19) |
| **Access Scopes** | `read_products,write_products,read_files,write_files` | [`app/shopify.server.ts`](file:///D:/project/image-optimazer/app/shopify.server.ts#L17-L22) |
| **API Version** | `2026-07` (`ApiVersion.July26`) | [`app/shopify.server.ts`](file:///D:/project/image-optimazer/app/shopify.server.ts#L35) |
| **GDPR: Customer Data Request** | `https://<permanent-render-domain>/webhooks/customers/data_request` | [`app/routes/webhooks.customers.data_request.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.customers.data_request.tsx) |
| **GDPR: Customer Redact** | `https://<permanent-render-domain>/webhooks/customers/redact` | [`app/routes/webhooks.customers.redact.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.customers.redact.tsx) |
| **GDPR: Shop Redact** | `https://<permanent-render-domain>/webhooks/shop/redact` | [`app/routes/webhooks.shop.redact.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx) |
| **Webhook: `app/uninstalled`** | `https://<permanent-render-domain>/webhooks/app/uninstalled` | [`app/routes/webhooks.app.uninstalled.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx) |
| **Webhook: `app/scopes_update`** | `https://<permanent-render-domain>/webhooks/app/scopes_update` | [`app/routes/webhooks.app.scopes_update.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx) |
| **Webhook: `products/create`** | `https://<permanent-render-domain>/webhooks/products/create` | [`app/routes/webhooks.products.create.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.products.create.tsx) |
| **Webhook: `products/update`** | `https://<permanent-render-domain>/webhooks/products/update` | [`app/routes/webhooks.products.update.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.products.update.tsx) |

---

## 3. Exact Owner Instructions — Shopify Partner / Dev Dashboard

> [!IMPORTANT]
> Complete Phase 3 (permanent Render HTTPS URL) first so you can enter the final URL without rework. Never paste the staging Client Secret into chat, issues, or Git files.

1. **Authenticate to Shopify Partner / Dev Dashboard:**
   - Open [https://partners.shopify.com](https://partners.shopify.com) (or [https://dev.shopify.com/dashboard/229838318](https://dev.shopify.com/dashboard/229838318)) and complete 2FA login.
2. **Create or Select the Staging App:**
   - Create a dedicated staging app (e.g., `Image Optimizer (Staging)`) inside organization `image optimaizer (229838318)` so development and production credentials remain isolated.
3. **Configure App URLs & Embedded Mode:**
   - **App URL:** `https://<permanent-render-domain>`
   - **Allowed redirection URL(s):** `https://<permanent-render-domain>/auth/callback`
   - **Embed app in Shopify admin:** Enabled (`true`)
4. **Configure Scopes & Webhooks (via Dashboard or `shopify app deploy --config staging`):**
   - Access scopes: `read_products`, `write_products`, `read_files`, `write_files`.
   - Compliance webhooks: `/webhooks/customers/data_request`, `/webhooks/customers/redact`, `/webhooks/shop/redact`.
   - Event subscriptions (`api_version = 2026-07`): `app/uninstalled`, `app/scopes_update`, `products/create`, `products/update`.
   - If managing via CLI: update `client_id`, `application_url`, and `redirect_urls` in [`shopify.app.staging.toml`](file:///D:/project/image-optimazer/shopify.app.staging.toml) (replacing `<YOUR_STAGING_CLIENT_ID>` and `<YOUR_STAGING_DOMAIN>`), then run `shopify app deploy --config staging`.
5. **Copy Staging Credentials Privately to Render:**
   - Copy the staging **Client ID** -> Render `SHOPIFY_API_KEY`.
   - Reveal & copy the staging **Client Secret** -> Render `SHOPIFY_API_SECRET`.
   - Set Render `SHOPIFY_APP_URL` -> `https://<permanent-render-domain>` and redeploy Render.

---

## 4. Verification Matrix

| Requirement | Current Status |
| :--- | :---: |
| App URL & OAuth callback configured with permanent Render URL | **BLOCKED — OWNER ACTION REQUIRED** |
| Embedded app enabled in Partner Dashboard | **BLOCKED — OWNER ACTION REQUIRED** |
| Scopes & 7 webhooks deployed for staging Client ID | **BLOCKED — OWNER ACTION REQUIRED** |
| Staging Client ID & Client Secret set privately in Render | **BLOCKED — OWNER ACTION REQUIRED** |

