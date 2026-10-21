# Part 16 — Shopify App Store Compliance & Technical Audit

**Project:** Shopify Image Optimizer  
**Audit Date:** October 21, 2026  
**Auditor:** Antigravity Engineering (AI Assistant)  
**Target Environment:** Shopify App Store Public Distribution  
**Framework:** React Router v7 (`@shopify/shopify-app-react-router` v1.2.1, Node 20/22, Prisma 6.16.3, Neon PostgreSQL)

---

## 1. Executive Summary

This audit evaluates the current state of the **Shopify Image Optimizer** repository against official Shopify App Store requirements, privacy regulations (GDPR/CCPA), billing mandates, security best practices, and operational readiness. 

The application possesses a robust, modern core stack (Prisma ORM, PostgreSQL multi-tenancy, Sharp image processing, official GraphQL admin integration, Shopify App Bridge v4, and App Subscription billing). However, several mandatory requirements for Shopify App Store submission are missing or require remediation before submission can be initiated.

---

## 2. Existing Functionality

Based on source code analysis of the repository:

1. **Shopify Authentication & Session Storage:**
   - Handled via `@shopify/shopify-app-react-router/server` using `PrismaSessionStorage` in [`app/shopify.server.ts`](file:///d:/project/image-optimazer/app/shopify.server.ts).
   - Configured with `expiringOfflineAccessTokens: true` (modern token rotation requirement).
   - Offline sessions stored in PostgreSQL `Session` table with `refreshToken` and `refreshTokenExpires`.

2. **Multi-Tenant Shop Isolation:**
   - Dedicated `Shop`, `Product`, `Image`, `OptimizationJob`, `Subscription`, `ShopSettings`, and `OptimizationSettings` models in [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma).
   - All protected loader and action handlers authenticate via `authenticate.admin(request)` and scope queries to `session.shop`.

3. **Shopify Files Integration:**
   - Located in [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts).
   - Queries store media via GraphQL `files(first: $first, query: $query)`.
   - Replaces files in Shopify CDN using `stagedUploadsCreate` and `fileUpdate`.

4. **Image Optimization Pipeline:**
   - Located in [`app/services/imageOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts).
   - Powered by `sharp` with conversions to WebP, AVIF, JPEG, and PNG.
   - Preserves dimensions, calculates space savings, and validates input bounds (SSRF protection & decompression bomb limits in [`app/utils/security.server.ts`](file:///d:/project/image-optimazer/app/utils/security.server.ts)).

5. **Optimization Queue & Background Processing:**
   - Located in [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts).
   - Atomic state transitions (`PENDING` -> `PROCESSING` -> `COMPLETED`/`FAILED`).
   - Auto-recovery of stale processing jobs older than 3 minutes, capped at 3 retries.

6. **Webhooks:**
   - Registered in [`shopify.app.toml`](file:///d:/project/image-optimazer/shopify.app.toml):
     - `app/uninstalled` -> [`app/routes/webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx)
     - `app/scopes_update` -> [`app/routes/webhooks.app.scopes_update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.scopes_update.tsx)
     - `products/create` -> [`app/routes/webhooks.products.create.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.products.create.tsx)
     - `products/update` -> [`app/routes/webhooks.products.update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.products.update.tsx)

7. **Billing System & Plan Gating:**
   - Located in [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts) and [`app/types/billing.ts`](file:///d:/project/image-optimazer/app/types/billing.ts).
   - Uses official Shopify GraphQL `appSubscriptionCreate` and `appSubscriptionCancel`.
   - Three tiers: **FREE** (100 imgs/mo), **PRO** ($9.99/mo, 1,000 imgs/mo), **GROWTH** ($29.99/mo, 5,000 imgs/mo).
   - Server-side usage limits strictly enforced in [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts) via `canOptimizeImage()`.

8. **Merchant UI & Dashboard:**
   - Built with Polaris styling in [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx).
   - Includes real-time health score, image files browser, history audit log, analytics dashboard, settings manager, billing card, and help modal.

---

## 3. Existing Policies

- **Status:** **NONE**
- **Evidence:** Inspection of [`app/routes/`](file:///d:/project/image-optimazer/app/routes) reveals no public or embedded policy routes (`/privacy`, `/terms`, or `/billing-policy`).
- **Impact:** Shopify App Store submission **strictly forbids** apps lacking a hosted, publicly accessible Privacy Policy and Terms of Service.

---

## 4. Missing Policies

1. **Privacy Policy (`/privacy`):** Must detail data collection, Shopify customer/store data processing, third-party infrastructure (Neon PostgreSQL, Sharp, CDN), data retention, merchant deletion rights, and contact details.
2. **Terms of Service (`/terms`):** Must describe service scope, allowable use, image backup/restoration boundaries, billing rules, liability disclaimers, and dispute jurisdiction.
3. **Billing, Refund & Cancellation Policy (`/billing-policy` or within Terms):** Must disclose subscription intervals (30-day recurring), Shopify App Billing integration, upgrade/downgrade pro-ration rules, and how refund requests are handled.

---

## 5. Missing Shopify Requirements

1. **Mandatory Privacy/Compliance Webhooks:**
   - **Requirement:** Shopify mandates three specific webhook endpoints for all public App Store apps:
     1. `customers/data_request`: Request from a customer to view their stored data.
     2. `customers/redact`: Request from a customer to redact/delete their data.
     3. `shop/redact`: Request 48 hours post-uninstall to delete all shop records.
   - **Current State:** None of these three routes exist in `app/routes/` or in `shopify.app.toml`.
   - **Status:** **FAIL — Mandatory blocker for App Store submission.**

2. **Public Documentation & Support Route:**
   - **Requirement:** App must provide clear merchant support contact info and publicly accessible documentation/FAQs.
   - **Current State:** Only an internal modal exists in `app/components/HelpModal.tsx`. No dedicated support URL or public help page.
   - **Status:** **FAIL — Requires dedicated support route & merchant contact information.**

3. **App Name & Brand Configuration:**
   - **Current State:** `shopify.app.toml` defines `name = "image optimazer"` (contains a typo: "optimazer" with an 'a').
   - **Status:** **NEEDS CORRECTION — App store branding must be polished and comply with Shopify trademark guidelines.**

4. **Production App URL & Redirect URLs:**
   - **Current State:** `shopify.app.toml` uses placeholder `application_url = "https://example.com"` and empty `redirect_urls = []`.
   - **Status:** **NEEDS OWNER CONFIGURATION — Production domain required upon deployment.**

---

## 6. Security Gaps & Findings

1. **Uninstall Job Cleanup:**
   - **Finding:** In [`app/routes/webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx), the webhook sets `shop.installed = false` and deletes sessions, but does not cancel active/pending jobs in `OptimizationJob`.
   - **Risk:** Background queue workers might attempt to process jobs for an uninstalled shop, leading to unauthorized processing or unauthenticated API error loops.
   - **Required Action:** Update `webhooks.app.uninstalled.tsx` to set pending/processing jobs to `CANCELLED` and update `queue.server.ts` to skip uninstalled shops.

2. **Shop Isolation:**
   - **Verification:** Loader and action functions in all `api.*` routes explicitly verify `session.shop` and query only records associated with the authenticated shop domain.
   - **Status:** **PASS** (Protected by `authenticate.admin(request)`).

3. **SSRF & Image Safety:**
   - **Verification:** [`app/utils/security.server.ts`](file:///d:/project/image-optimazer/app/utils/security.server.ts) validates URLs against private IP ranges (0.0.0.0/8, 10.0.0.0/8, 127.0.0.0/8, 169.254.0.0/16, 172.16.0.0/12, 192.168.0.0/16, IPv6 loopback, decimal/hex IP obfuscation) and enforces maximum image dimension (10,000px) and pixel count (40MP).
   - **Status:** **PASS**.

---

## 7. Billing Gaps

1. **Shopify Billing Requirement:**
   - **Verification:** Uses official GraphQL `appSubscriptionCreate` and `appSubscriptionCancel` targeting Shopify Recurring Application Charges.
   - **Status:** **PASS** (Complies with Shopify App Store Billing Policy).

2. **Plan Downgrade Consistency:**
   - **Finding:** Cancelling a subscription correctly resets the shop tier to `FREE` and sets `status = "ACTIVE"`.
   - **Status:** **PASS**.

---

## 8. Required Changes Summary

| Item | Component | Type | Priority |
| :--- | :--- | :--- | :--- |
| Mandatory Compliance Webhooks | `webhooks.customers.data_request`, `webhooks.customers.redact`, `webhooks.shop.redact` | Code / Route | CRITICAL (Blocker) |
| Webhook Configuration | `shopify.app.toml` | Config | CRITICAL (Blocker) |
| Safe Uninstall Cancellation | `webhooks.app.uninstalled.tsx` | Bugfix / Compliance | HIGH |
| Public Privacy Policy | `app/routes/privacy.tsx` & Markdown draft | Route / Legal | CRITICAL (Blocker) |
| Public Terms of Service | `app/routes/terms.tsx` & Markdown draft | Route / Legal | CRITICAL (Blocker) |
| Billing & Cancellation Policy | Markdown draft | Legal / Listing | HIGH |
| Merchant Support Route | `app/routes/support.tsx` | Route / Support | HIGH |
| Scope Justification Document | `docs/SHOPIFY_SCOPES_AND_JUSTIFICATION.md` | Compliance | HIGH |
| Listing Copy & Asset Blueprint | Markdown documentation | Submission Assets | HIGH |

---

## 9. Unverified Items

1. **Production Hosting Domain:** Cannot be verified until the merchant deploys the app to a production host (e.g., Fly.io, Render, Railway, AWS, Heroku) with a custom domain and valid SSL.
2. **Shopify Partner Dashboard Configurations:** Webhook URLs, App Store listing copy, and test store install must be completed manually in the Partner Dashboard by the app owner.
3. **Legal Entity Particulars:** Exact legal company name, jurisdiction, governing law, and registered support email must be finalized by the app owner.
