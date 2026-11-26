# Part 22 — Pricing and Billing Audit & Decision Review

## 1. Executive Summary

This audit reviews the current pricing tiers, recurring billing logic, usage tracking algorithms, feature gating mechanisms, and test mode safeguards implemented in the **Shopify Image Optimizer** application.

### Key Audit Findings:
1. **Billing API Integration:** The app uses Shopify's official GraphQL `appSubscriptionCreate` and `appSubscriptionCancel` mutations via Admin API version `2026-07`.
2. **Current Plan Structure:** 3 active tiers defined in [`app/types/billing.ts`](file:///d:/project/image-optimazer/app/types/billing.ts):
   - **FREE:** $0.00 / month, 100 images/month, WebP/PNG/JPEG, manual & bulk optimization.
   - **PRO:** $9.99 / month, 1,000 images/month, AVIF + WebP, automatic background optimization, advanced analytics.
   - **GROWTH:** $29.99 / month, 5,000 images/month, AVIF + WebP, real-time auto optimization, priority worker queue.
3. **Billing Test Mode Safeguard:** In [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L267), `isTest` evaluates to `true` whenever `NODE_ENV !== "production"` OR `SHOPIFY_BILLING_TEST !== "false"`. In staging, setting `SHOPIFY_BILLING_TEST=true` guarantees that zero real credit cards can be charged.
4. **Test Suite Verification:** `test_billing.ts` verified 61 out of 61 assertions covering pricing consistency, usage calculation, feature gating, overage blocking, upgrade creation, cancellation, and active status synchronization.

---

## 2. Current Implementation Matrix

| Parameter | FREE Plan | PRO Plan | GROWTH Plan | Code Reference |
| :--- | :---: | :---: | :---: | :--- |
| **Monthly Price (USD)** | **$0.00** | **$9.99** | **$29.99** | `PLAN_CONFIGS` in `app/types/billing.ts` |
| **Billing Interval** | `EVERY_30_DAYS` | `EVERY_30_DAYS` | `EVERY_30_DAYS` | GraphQL `appRecurringPricingDetails` |
| **Monthly Quota** | **100 images** | **1,000 images** | **5,000 images** | `monthlyImageLimit` in `billing.ts` |
| **Allowed Formats** | WebP, PNG, JPEG | WebP, AVIF, PNG, JPEG | WebP, AVIF, PNG, JPEG | `allowedFormats` array |
| **Auto-Optimization** | ❌ Disabled | ✅ Enabled | ✅ Enabled (Real-time) | `canUseAutomaticOptimization` |
| **Bulk Optimization** | ✅ Enabled | ✅ Enabled | ✅ Enabled (Uncapped) | `bulkOptimization` |
| **Priority Queue** | Standard | High Priority | Highest Dedicated | `priorityProcessing` |
| **Max File Size** | 15 MB | 30 MB | 50 MB | `maxFileSize` |
| **Max Dimension** | 2,048 px | 4,096 px | 8,192 px | `maxDimensions` |

---

## 3. Server-Side Feature Gating & Usage Enforcement

Feature gating is strictly enforced server-side. Modifying frontend payloads cannot bypass plan restrictions:

### 3.1 Format Gating (`canUseFormat`)
- Enforced in [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L188-L200).
- If a Free plan store attempts to optimize using `format: "avif"`, the API returns:
  `{ allowed: false, error: "AVIF format requires the Pro or Growth plan.", code: "PLAN_UPGRADE_REQUIRED" }`.

### 3.2 Automation Gating (`canUseAutomaticOptimization`)
- Enforced in [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts#L202-L215).
- Webhook auto-optimization (`webhooks.products.create.tsx` and `webhooks.products.update.tsx`) inspects the active plan before queuing jobs. If the store is on the Free plan, job creation is safely skipped.

### 3.3 Monthly Usage Tracking & Overage Rejection (`canOptimizeImage`)
- Usage is calculated from real database records within the store's 30-day billing cycle:
  - Completed records in `ImageOptimization` table (`status: "COMPLETED"`).
  - Active records in `OptimizationJob` table (`status: "PENDING" | "PROCESSING"`).
- **Threshold Alerts:**
  - 80% usage: `isApproachingLimit = true` (yellow warning banner in UI).
  - 90% usage: `isNearLimit = true` (amber warning banner in UI).
  - 100% usage: `isLimitReached = true` (red alert; subsequent optimization requests rejected with `USAGE_LIMIT_EXCEEDED`).
- Retrying a failed job reuses the same job record (`retryCount` incremented) and does NOT consume an additional monthly credit.

---

## 4. Test-Mode vs. Production-Mode Behavior

The application enforces strict isolation between test and production billing:

| Environment | `NODE_ENV` | `SHOPIFY_BILLING_TEST` | `test` Flag in GraphQL | Observed Shopify Behavior |
| :--- | :---: | :---: | :---: | :--- |
| **Development** | `development` | *(Unset or true)* | `true` | Displays test charge banner; no charges incurred. |
| **Staging** | `production` | `true` | **`true`** | **Displays test charge banner; merchant never charged.** |
| **Production** | `production` | `false` | **`false`** | Initiates real recurring application charge via merchant's payment method. |

> [!CAUTION]
> In the staging hosting environment (e.g. Render Web Service), **`SHOPIFY_BILLING_TEST` MUST ALWAYS BE CONFIGURED AS `true`**. Only switch to `false` in the live production deployment when launching publicly on the Shopify App Store.

---

## 5. Billing Lifecycle State Transitions

| Merchant Action | System Handling | Database State Change |
| :--- | :--- | :--- |
| **Install App** | Automatically provisions Free plan | `Subscription` created: `plan = "FREE"`, `status = "ACTIVE"`, `price = 0.0`. |
| **Click Upgrade (Pro/Growth)** | Initiates GraphQL mutation | `Subscription` updated: `status = "PENDING"`. Merchant redirected to Shopify confirmation URL. |
| **Approve Charge in Shopify** | Redirects to `/app?billing=confirmed` | `syncSubscription` runs: `status = "ACTIVE"`, `plan = "PRO" \| "GROWTH"`, `shopifySubscriptionId` stored. |
| **Decline Charge in Shopify** | Redirects back or expires | Subscription remains on previous plan; pending record reverts. |
| **Downgrade to Free** | Calls `cancelShopifySubscription` | Invokes `appSubscriptionCancel` on Shopify; updates local DB to `plan = "FREE"`, `status = "ACTIVE"`. |
| **Uninstall App** | Receives `app/uninstalled` webhook | Marks `Subscription` `status = "CANCELLED"`, `cancelledAt = now()`. |

---

## 6. Pricing Decisions for Owner Approval

The prices and image quotas in this document represent the currently coded defaults. If the app owner desires different price points or tiers prior to public App Store launch, review and select from the options below:

### Decision Item 1: Free Tier Monthly Quota
- [x] **Option A (Current Implementation):** 100 images / month. *(Good for testing and micro stores).*
- [ ] **Option B:** 50 images / month. *(Stricter free limit; encourages faster upgrade).*
- [ ] **Option C:** 200 images / month. *(More generous free tier; attracts high initial install volume).*

### Decision Item 2: Pro Tier Pricing & Quota
- [x] **Option A (Current Implementation):** $9.99 / month for 1,000 images. *(Competitive standard rate across Shopify App Store).*
- [ ] **Option B:** $14.99 / month for 1,500 images. *(Higher average revenue per user).*
- [ ] **Option C:** $7.99 / month for 800 images. *(Budget-friendly entry tier).*

### Decision Item 3: Growth Tier Pricing & Quota
- [x] **Option A (Current Implementation):** $29.99 / month for 5,000 images.
- [ ] **Option B:** $39.99 / month for 10,000 images. *(Targeted at enterprise and high-volume catalogs).*
- [ ] **Option C:** $24.99 / month for 4,000 images.

*(Owner Approval Signature:* `[PENDING OWNER APPROVAL]` *)*
