# Part 25 — Shopify Partner Staging App Configuration

## 1. Overview & Verification Status

This document defines the exact configuration parameters, URLs, scopes, and compliance webhooks required in the **Shopify Partner Dashboard** for the staging deployment of the **Shopify Image Optimizer** app.

- **Partner Portal:** [https://partners.shopify.com](https://partners.shopify.com)
- **Target Development Store:** `image-optimazer.myshopify.com`
- **Application Profile:** Embedded Shopify App
- **Configuration Status:** **`BLOCKED — OWNER ACTION REQUIRED (Blocker B3)`**
  - Updating Partner Dashboard settings requires 2FA login by the project owner.

---

## 2. Source-Verified Configuration Parameters

All configuration settings below have been extracted and verified against the repository implementation:

| Parameter | Required Value | Implementation Source Reference |
| :--- | :--- | :--- |
| **App Name** | `Image Optimizer (Staging)` | [`shopify.app.staging.toml:10`](file:///D:/project/image-optimazer/shopify.app.staging.toml#L10) |
| **Embedded App** | `true` (Rendered inside Shopify Admin iframe) | [`shopify.app.staging.toml:12`](file:///D:/project/image-optimazer/shopify.app.staging.toml#L12) |
| **App URL** | `https://<YOUR_RENDER_DOMAIN>.onrender.com` | [`render.yaml:26`](file:///D:/project/image-optimazer/render.yaml#L26) |
| **OAuth Callback URL** | `https://<YOUR_RENDER_DOMAIN>.onrender.com/auth/callback` | [`app/routes/auth.$.tsx:8-12`](file:///D:/project/image-optimazer/app/routes/auth.$.tsx#L8-L12) |
| **Access Scopes** | `read_products,write_products,read_files,write_files` | [`app/shopify.server.ts:17-22`](file:///D:/project/image-optimazer/app/shopify.server.ts#L17-L22) |
| **GraphQL API Version** | `2026-07` (`July26`) | [`app/shopify.server.ts:35`](file:///D:/project/image-optimazer/app/shopify.server.ts#L35) |

---

## 3. Webhook Endpoints Specification

Shopify requires two classes of webhooks for App Store approval: mandatory GDPR customer privacy endpoints and operational application event webhooks.

### 3.1 Mandatory GDPR Privacy Compliance Endpoints
These endpoints receive mandatory compliance payloads from Shopify when retail customers or merchants request data or store uninstallation:

| Webhook Topic | URL Path | Verification Status | Handler Source |
| :--- | :--- | :---: | :--- |
| **Customer Data Request** | `/webhooks/customers/data_request` | **PASS (100% Verified)** | [`app/routes/webhooks.customers.data_request.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.customers.data_request.tsx) |
| **Customer Data Erasure** | `/webhooks/customers/redact` | **PASS (100% Verified)** | [`app/routes/webhooks.customers.redact.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.customers.redact.tsx) |
| **Shop Data Erasure** | `/webhooks/shop/redact` | **PASS (100% Verified)** | [`app/routes/webhooks.shop.redact.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx) |

### 3.2 Application Event Webhooks
These endpoints keep local session records, catalog synchronization, and background optimization triggers in sync:

| Webhook Topic | URL Path | Purpose | Handler Source |
| :--- | :--- | :--- | :--- |
| `app/uninstalled` | `/webhooks/app/uninstalled` | Cancels active jobs, marks shop uninstalled, purges session tokens | [`app/routes/webhooks.app.uninstalled.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx) |
| `app/scopes_update` | `/webhooks/app/scopes_update` | Responds to merchant scope changes | [`app/routes/webhooks.app.scopes_update.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx) |
| `products/create` | `/webhooks/products/create` | Auto-detects new catalog images for automatic background optimization | [`app/routes/webhooks.products.create.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.products.create.tsx) |
| `products/update` | `/webhooks/products/update` | Synchronizes image changes with duplicate prevention | [`app/routes/webhooks.products.update.tsx`](file:///D:/project/image-optimazer/app/routes/webhooks.products.update.tsx) |

---

## 4. Step-by-Step Partner Dashboard Configuration Guide

The project owner should execute the following steps in the Shopify Partner Dashboard:

### Step 1: Open Staging App
1. Log into [https://partners.shopify.com](https://partners.shopify.com).
2. Click **Apps** in the sidebar.
3. Select the staging app (e.g. `Image Optimizer (Staging)`).

### Step 2: Configure App URLs
Navigate to **App setup**:
1. **App URL:**
   ```
   https://<your-render-domain>.onrender.com
   ```
2. **Allowed redirection URL(s):**
   ```
   https://<your-render-domain>.onrender.com/auth/callback
   ```
3. **Embedded app:**
   - Verify **Embed app in Shopify admin** is toggled **ON**.
4. Click **Save**.

### Step 3: Configure Access Scopes
In **App setup** > **Access scopes**:
- Select `read_products`
- Select `write_products`
- Select `read_files`
- Select `write_files`
- Click **Save**.

### Step 4: Configure Mandatory Privacy Webhooks
In **App setup** > **Customer privacy and data protection**:
1. **Customer data request endpoint:**
   ```
   https://<your-render-domain>.onrender.com/webhooks/customers/data_request
   ```
2. **Customer data erasure endpoint:**
   ```
   https://<your-render-domain>.onrender.com/webhooks/customers/redact
   ```
3. **Shop data erasure endpoint:**
   ```
   https://<your-render-domain>.onrender.com/webhooks/shop/redact
   ```
4. Click **Save**.

### Step 5: Transfer Staging API Credentials to Render
1. Navigate to **API credentials** in the staging app menu.
2. Copy **Client ID** -> Paste into Render environment variable `SHOPIFY_API_KEY`.
3. Click **View client secret**, copy the secret -> Paste into Render environment variable `SHOPIFY_API_SECRET`.
4. Verify Render has `SHOPIFY_BILLING_TEST=true` and `ALLOW_TEST_LOOPBACK=false`.

> [!CAUTION]
> Never share or log the Client Secret in public channels or commit it to version control.

---

## 5. Verification Checklist for Blocker B3

- [x] Application code verified to handle all 4 access scopes.
- [x] Application code verified to export valid action handlers for all 3 compliance webhooks.
- [x] Application code verified to export valid action handlers for all 4 lifecycle and product webhooks.
- [x] Dual environment credential support verified via `shopify.server.ts`.
- [ ] Owner configured permanent Render HTTPS App URL in Partner Dashboard (Pending).
- [ ] Owner configured allowed redirect URL in Partner Dashboard (Pending).
- [ ] Owner injected staging Client ID and Client Secret into Render staging environment (Pending).

