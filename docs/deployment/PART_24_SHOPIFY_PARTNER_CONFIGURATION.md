# Part 24 — Shopify Partner Dashboard Staging Configuration

## 1. Overview & Verification Status

This document provides the exact Shopify Partner Dashboard configuration required to register and authorize the staging deployment of the **Shopify Image Optimizer** app.

- **Target Dev Store:** `image-optimazer.myshopify.com`
- **Partner Portal:** [https://partners.shopify.com](https://partners.shopify.com)
- **Configuration Status:** **`BLOCKED — OWNER ACTION REQUIRED (Blocker B3)`**
- **Reason:** Modifying app URLs, OAuth redirect whitelists, client credentials, and webhooks requires 2FA authentication in the project owner's Shopify Partner account.

---

## 2. Actual Codebase Route Discovery & Configuration Values

The following configuration parameters have been verified directly against the repository source code:

| Parameter | Actual Value in Codebase | Source File Reference |
| :--- | :--- | :--- |
| **Auth Path Prefix** | `/auth` | [`app/shopify.server.ts:38`](file:///D:/project/image-optimazer/app/shopify.server.ts#L38) |
| **OAuth Callback Route** | `/auth/callback` | Handled by [`app/routes/auth.$.tsx:8-12`](file:///D:/project/image-optimazer/app/routes/auth.$.tsx#L8-L12) |
| **Required API Scopes** | `read_products,write_products,read_files,write_files` | [`app/shopify.server.ts:17-22`](file:///D:/project/image-optimazer/app/shopify.server.ts#L17-L22) |
| **Embedded App** | `true` (renders inside Shopify Admin iframe) | [`shopify.app.toml:6`](file:///D:/project/image-optimazer/shopify.app.toml#L6) |
| **API Version** | `2026-07` (July26) | [`app/shopify.server.ts:35`](file:///D:/project/image-optimazer/app/shopify.server.ts#L35) |

---

## 3. Partner Dashboard Step-by-Step Configuration Guide

Execute the following steps in the Shopify Partner Dashboard:

### Step 1: Open the Staging App in Partner Dashboard
1. Log into [https://partners.shopify.com](https://partners.shopify.com).
2. Click **Apps** in the left sidebar.
3. Select your staging app (e.g., `Image Optimizer (Staging)`).
   *(If you have not created a separate staging app, create one via **Create app** > **Create app manually**).*

### Step 2: Configure App Setup (URLs & Redirection)
Navigate to **App setup** in the left menu:

1. **App URL:**
   ```
   https://<YOUR_RENDER_SUBDOMAIN>.onrender.com
   ```
   *(Example: `https://shopify-image-optimizer-staging.onrender.com`)*

2. **Allowed redirection URL(s):**
   Add the verified OAuth callback path:
   ```
   https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/auth/callback
   ```

3. **Embedded App:**
   - Under **Embedded app**, click **Manage** (or verify).
   - Ensure **Embed app in Shopify admin** is toggled **ON**.

4. Click **Save** in the upper right.

### Step 3: Configure Required Access Scopes
1. In **App setup**, scroll to **Access scopes**.
2. Ensure the following 4 scopes are selected:
   - `read_products`
   - `write_products`
   - `read_files`
   - `write_files`
3. Click **Save**.

### Step 4: Configure Mandatory Compliance Webhooks
In **App setup**, scroll to **Customer privacy and data protection**:

1. **Customer data request endpoint:**
   ```
   https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/customers/data_request
   ```
2. **Customer data erasure endpoint:**
   ```
   https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/customers/redact
   ```
3. **Shop data erasure endpoint:**
   ```
   https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/shop/redact
   ```
4. Click **Save**.

### Step 5: Configure Application Event Webhooks
Under **App setup** > **Event subscriptions** (or via `shopify app deploy --config staging`):

| Topic | Event URI | Registered Handler |
| :--- | :--- | :--- |
| `app/uninstalled` | `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/app/uninstalled` | [`app/routes/webhooks.app.uninstalled.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx) |
| `app/scopes_update` | `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/app/scopes_update` | [`app/routes/webhooks.app.scopes_update.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx) |
| `products/create` | `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/products/create` | [`app/routes/webhooks.products.create.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.products.create.tsx) |
| `products/update` | `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com/webhooks/products/update` | [`app/routes/webhooks.products.update.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.products.update.tsx) |

### Step 6: Extract Staging Credentials to Render
1. In the Partner Dashboard, navigate to **API credentials**.
2. Copy the **Client ID** and set it as `SHOPIFY_API_KEY` in Render environment settings.
3. Click **View client secret**, copy the secret, and set it as `SHOPIFY_API_SECRET` in Render environment settings.
4. Set `SHOPIFY_APP_URL` in Render to `https://<YOUR_RENDER_SUBDOMAIN>.onrender.com`.

---

## 4. Verification Checklist & Blocker Resolution

To transition Blocker B3 from `BLOCKED` to `PASS`:
- [ ] Staging App URL matches permanent Render HTTPS domain.
- [ ] Allowed redirection URL exactly matches `https://<staging-domain>/auth/callback`.
- [ ] All 4 access scopes match application requirements.
- [ ] All 3 mandatory GDPR privacy endpoints match active route handlers.
- [ ] All 4 lifecycle and product webhooks match active route handlers.
- [ ] Staging `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET` match the staging app in Partner Dashboard.
