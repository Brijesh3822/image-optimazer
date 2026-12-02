# Part 42 — Shopify Billing, Subscription Lifecycle & Usage Enforcement Audit Report

**Project:** Shopify Image Optimizer  
**Workspace:** `D:\project\image-optimazer`  
**Branch:** `develop`  
**Date:** December 1, 2026

---

## Final Verdict

**`PASS WITH ISSUES — Improvements completed, remaining risks documented`**

All critical billing security bypasses, status lifecycle defects, cancel/sync error-swallowing bugs, retry quota gaps, UTC/calendar reset bugs, and Billing UI inconsistencies discovered during the Part 42 audit were remediated and verified in isolated mocked tests, static builds, and regression suites. Remaining production risks—specifically that `app_subscriptions/update` is not yet registered in Shopify app `.toml` configs/live Shopify CLI, Prisma reconciliation & billing audit migrations (`PART_38`, `PART_39`, `PART_42`) are not yet applied to staging/production PostgreSQL, and `advancedAnalytics`/`priorityProcessing` capability flags in `PLAN_CONFIGS` are not enforced separately—are documented transparently below.

---

## Verification Evidence Separation

### Automated Tests (Isolated Loopback DB Guard — Executed After Final Edit)

| Command | Exit Code | Actual Result |
| --- | --- | --- |
| `npm run typecheck` (`react-router typegen && tsc --noEmit`) | `0` | Clean TypeScript & route generation (`0` errors) |
| `npm run lint` (`eslint --ignore-path .gitignore ...`) | `0` | `0` errors, `0` warnings |
| `npx --no-install prisma validate` | `0` | Prisma schema validated cleanly |
| `npm run build` (`react-router build && npm run build:worker`) | `0` | Client (`393` modules), SSR (`92` modules), Worker (`453.9kb`) |
| `npm run build:worker` | `0` | `build/worker/optimization.worker.mjs` (`453.9kb`) |
| `npx tsx scripts/test-optimizer.ts` | `0` | `43 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part38-backend-remediation.ts` | `0` | `44 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part39-worker.ts` | `0` | `37 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part40-shopify-reliability.ts` | `0` | `9` test suites passed |
| `npx tsx scripts/test-part41-ui-polish.ts` | `0` | `13/13` checks passed |
| `npx tsx scripts/test-part42-billing-integrity.ts` | `0` | `11/11` billing, lifecycle, webhook, quota & UI checks passed |

### Mocked Verification

- `scripts/test-part42-billing-integrity.ts` (`11/11` passed): Verified plan parsing/rejection, state machine & `resolveEffectivePlanTier` (across `FREE`, `PENDING`, `ACTIVE`, `CANCELLED`, `EXPIRED`, `DECLINED`, `FROZEN`, `UNKNOWN`), `createShopifySubscription`, `cancelShopifySubscription`, `syncSubscription`, `getMonthlyUsage` fail-closed DB errors, `getBillingPeriod` UTC/year/leap-year reset boundaries, `retryFailedJobs`/`retryOptimizationJob` quota capping & AVIF downgrade blocking, `handleAppSubscriptionWebhook` idempotency/out-of-order safety, and `BillingCard` / `OptimizationSettingsCard` SSR rendering (`renderToStaticMarkup`) using mocked Prisma clients and mocked Shopify Admin GraphQL responses.

### Static Inspection

- Inspected `app/types/billing.ts`, `app/services/plans.server.ts`, `app/services/billing.server.ts`, `app/services/billingWebhook.server.ts`, `app/services/settings.server.ts`, `app/services/queue.server.ts`, `app/services/workerQueue.server.ts`, `app/services/productWebhook.server.ts`, `app/services/analytics.server.ts`, `app/routes/api.billing.ts`, `app/routes/api.optimization.bulk.ts`, `app/routes/api.optimize-file.ts`, `app/routes/api.optimize-image.ts`, `app/routes/api.sync-products.ts`, `app/routes/api.settings.ts`, `app/routes/api.analytics.ts`, `app/routes/app._index.tsx`, `app/routes/webhooks.app.uninstalled.tsx`, `app/routes/webhooks.app_subscriptions.update.tsx`, `app/routes/webhooks.shop.redact.tsx`, `app/components/BillingCard.tsx`, `app/components/OptimizationSettingsCard.tsx`, `prisma/schema.prisma`, `shopify.app.toml`, and `shopify.app.staging.toml`.

### Live Shopify Verification

- **Not executed.** Zero real Shopify subscriptions, charges, cancellations, Admin GraphQL billing calls, or OAuth redirects were triggered against a live store (strictly forbidden by Part 42 safety rules).

### Staging Database Verification

- **Not executed.** No migrations (`PART_38`, `PART_39`, `PART_42`) or database queries/writes were executed against the Neon staging branch (`ep-shy-leaf-axbe5lhf`) or protected baseline (`ep-super-term-axa4tszu`).

### Production Verification

- **Not executed.** No deployments to Render, billing setting mutations, or production DB checks were performed.

---

## 1. Executive Summary

Part 42 performed a full security, lifecycle, quota, webhook, and UI audit of the Shopify Image Optimizer billing subsystem. While earlier parts had added billing API return-URL validation (`resolveSafeBillingReturnUrl`), per-shop PostgreSQL advisory locks (`withShopQuotaLock`), and worker permission revalidation, our audit uncovered several severe security and billing-integrity gaps:

1. **Paid Feature & Quota Leak on `PENDING` / `CANCELLED` / `EXPIRED` / `DECLINED` / `FROZEN` Subscriptions:** `getMonthlyUsage`, `canUseFormat`, `canUseAutomaticOptimization`, `getActivePlanConfig`, and `revalidateWorkerJobPermissions` read `subscription.plan` directly without verifying `subscription.status === "ACTIVE"`. A Free store that opened an Upgrade confirmation link (`status = "PENDING"`, `plan = "GROWTH"`) or held a lapsed/frozen row could immediately consume paid limits (`5,000`/mo), AVIF, and Auto-Optimization without paying.
2. **False Cancellation Success (`api.billing.ts`):** `POST /api/billing { action: "cancel" }` ignored the `{ success: false }` return value of `cancelShopifySubscription` and returned HTTP `200 { success: true }` even when Shopify rejected cancellation.
3. **Invalid Plan Coercion Triggering Cancellation (`api.billing.ts`):** Unknown plan strings (e.g., `"ENTERPRISE"`) coerced silently to `"FREE"`, causing `createShopifySubscription` to execute `cancelShopifySubscription`.
4. **Overwriting Active Paid Subscriptions During Pending Upgrade Confirmation:** Starting a `PRO -> GROWTH` upgrade overwrote the shop's single 1:1 `Subscription` row to `{ plan: "GROWTH", status: "PENDING" }` before confirmation, dropping active `PRO` tracking if abandoned.
5. **Silent Sync & Usage DB Failures:** `syncSubscription` swallowed GraphQL errors without returning `synced: false`, causing the UI `"Re-sync Status"` button to report false success; `getMonthlyUsage` caught DB failures silently and returned `used = 0` (`allowed = true`, fail-open).
6. **Quota Bypass / Overflow via Job Retries (`queue.server.ts`):** `retryOptimizationJob` and `retryFailedJobs` re-queued failed jobs into `PENDING` without holding `withShopQuotaLock`, checking `remaining` monthly quota, or verifying downgraded plan formats (`avif`).
7. **Local Timezone Drift & Missing Billing Webhook Handler:** `getBillingPeriod` used local Node `Date` timezone APIs rather than deterministic UTC, formatted dates drifted across timezones, and no `app_subscriptions/update` webhook handler existed.
8. **Misleading Billing UI States (`BillingCard.tsx`, `OptimizationSettingsCard.tsx`):** `BillingCard` rendered `"Current Plan"` / `"Active Plan"` badges on `PENDING` / `FROZEN` / `CANCELLED` rows and left failed toggle changes visually checked in `OptimizationSettingsCard`.

All eight categories were fixed in code cleanly without adding dependencies, modifying `.env`, altering `prisma/schema.prisma`, or touching live Shopify/database state.

---

## 2. Current Billing Architecture

1. **Authoritative Plan Catalog:** [app/types/billing.ts](file:///d:/project/image-optimazer/app/types/billing.ts) (re-exported via [app/services/plans.server.ts](file:///d:/project/image-optimazer/app/services/plans.server.ts)) defines `PLAN_CONFIGS`, `parsePlanTier`, `normalizeSubscriptionStatus`, `isValidSubscriptionTransition`, `resolveEffectivePlanTier`, and `needsSubscriptionResync`.
2. **Server Billing Service:** [app/services/billing.server.ts](file:///d:/project/image-optimazer/app/services/billing.server.ts) provides Shopify GraphQL mutations/queries (`appSubscriptionCreate`, `appSubscriptionCancel`, `currentAppInstallation.activeSubscriptions` via `executeShopifyGraphQLWithRetry`), transactional quota locks (`withShopQuotaLock`), UTC cycle calculation (`getBillingPeriod`), quota computation (`getMonthlyUsage`), and plan/worker feature gates.
3. **API Routes & Enforcement Gates:**
   - [app/routes/api.billing.ts](file:///d:/project/image-optimazer/app/routes/api.billing.ts): Handles authenticated `GET ?sync=true` and `POST subscribe | cancel | sync`.
   - [app/routes/app._index.tsx](file:///d:/project/image-optimazer/app/routes/app._index.tsx): Reconciles billing automatically on `?billing=confirmed`, `?charge_id=`, or `needsSubscriptionResync(existingSub)` and renders server-verified notices + `BillingCard`.
   - [app/routes/api.optimize-image.ts](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts), [app/routes/api.optimize-file.ts](file:///d:/project/image-optimazer/app/routes/api.optimize-file.ts), [app/routes/api.optimization.bulk.ts](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts), [app/routes/api.sync-products.ts](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts), [app/services/settings.server.ts](file:///d:/project/image-optimazer/app/services/settings.server.ts), [app/services/productWebhook.server.ts](file:///d:/project/image-optimazer/app/services/productWebhook.server.ts), [app/services/shopifyFileOptimizer.server.ts](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts), and [app/services/queue.server.ts](file:///d:/project/image-optimazer/app/services/queue.server.ts): Enforce plan entitlements and monthly quotas.
4. **Webhooks & Uninstall:**
   - [app/routes/webhooks.app_subscriptions.update.tsx](file:///d:/project/image-optimazer/app/routes/webhooks.app_subscriptions.update.tsx) -> [app/services/billingWebhook.server.ts](file:///d:/project/image-optimazer/app/services/billingWebhook.server.ts) (route created; pending `.toml` registration on deploy).
   - [app/routes/webhooks.app.uninstalled.tsx](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx) & [app/routes/webhooks.shop.redact.tsx](file:///d:/project/image-optimazer/app/routes/webhooks.shop.redact.tsx): Revoke access, disable paid automation, cancel open jobs, and delete shop data on GDPR redaction.
5. **Frontend UI:** [app/components/BillingCard.tsx](file:///d:/project/image-optimazer/app/components/BillingCard.tsx), [app/components/OptimizationSettingsCard.tsx](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx), [app/components/layout/Sidebar.tsx](file:///d:/project/image-optimazer/app/components/layout/Sidebar.tsx), and [app/components/layout/Header.tsx](file:///d:/project/image-optimazer/app/components/layout/Header.tsx).

---

## 3. Plan Configuration

Centralized in [app/types/billing.ts](file:///d:/project/image-optimazer/app/types/billing.ts) (`PLAN_CONFIGS`):

| Plan Tier | Price (`USD`) | Interval | Monthly Limit | Allowed Formats | Auto-Optimize | Max File Size | Max Dimension |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `FREE` | `$0.00` | `EVERY_30_DAYS` | `100` | `webp`, `png`, `jpeg`, `original` | `false` | `15 MB` | `2048 px` |
| `PRO` | `$9.99` | `EVERY_30_DAYS` | `1,000` | `webp`, `avif`, `png`, `jpeg`, `original` | `true` | `30 MB` | `4096 px` |
| `GROWTH` | `$29.99` | `EVERY_30_DAYS` | `5,000` | `webp`, `avif`, `png`, `jpeg`, `original` | `true` | `50 MB` | `8192 px` |

- **Trial Behavior:** Currently `0`-day trial (not passed to `appSubscriptionCreate`).
- **Test Charges:** `createShopifySubscription` passes `test: process.env.NODE_ENV !== "production" || process.env.SHOPIFY_BILLING_TEST !== "false"` so staging never charges live merchant cards unless `SHOPIFY_BILLING_TEST="false"` is explicitly set in production.
- **Validation:** `parsePlanTier()` rejects unrecognized plans with `null` instead of silently mapping unknown strings to `FREE`. UI and server read directly from `PLAN_CONFIGS`.
- **Unenforced Display Flags:** `advancedAnalytics` (`FREE: false`) and `priorityProcessing` (`FREE: false`) exist on `PlanConfig` metadata; dashboard analytics and worker FIFO ordering (`workerQueue.server.ts`) remain permissive across tiers so existing UX is preserved (documented in Remaining Issues).

---

## 4. Subscription Lifecycle

- **New Subscription (`FREE -> PRO / GROWTH`):**
  1. Merchant clicks upgrade -> `POST /api/billing` validates `parsePlanTier` + HTTPS `returnUrl`.
  2. `createShopifySubscription` acquires per-shop lock (`acquireBillingLock`), rejects duplicate active subscription (`ALREADY_SUBSCRIBED`) or unsafe `returnUrl`, calls Shopify `appSubscriptionCreate`, validates HTTPS `confirmationUrl` and non-empty `appSubscription.id`, writes `{ plan, status: "PENDING", activatedAt: null }`.
  3. While `PENDING`, `resolveEffectivePlanTier` keeps effective entitlements strictly on `FREE` (`100`/mo limit, no AVIF/Auto-Optimize).
  4. On Shopify redirect return (`/app?billing=confirmed&plan=...`), `app._index.tsx` calls `syncSubscription` on the server (ignoring untrusted query `plan=`) and updates DB to `ACTIVE` only if Shopify returns the active charge.
- **Upgrade (`PRO -> GROWTH`):** Preserves the existing `ACTIVE` `PRO` DB record during Shopify confirmation creation so abandoning Shopify checkout does not drop the merchant's paid Pro access; once confirmed, `syncSubscription` / `app_subscriptions/update` transitions cleanly to `GROWTH`.
- **Downgrade & Voluntary Cancellation:** `BillingCard` requires explicit `ConfirmationDialog`, `POST /api/billing { action: "cancel" }` calls `appSubscriptionCancel` on Shopify, checks `cancelResult.success` (returning `502` on failure without modifying DB), and on confirmed cancel atomically transitions `Subscription` to `{ plan: "FREE", status: "ACTIVE", shopifySubscriptionId: null, currentPeriodEnd: null, activatedAt: null, cancelledAt }` + calls `disablePaidPlanSettings(shop.id)` while preserving all images and optimization history.
- **Expired / Declined / Frozen / Unknown:** No paid grace period is granted once status is `PENDING`, `CANCELLED`, `EXPIRED`, `DECLINED`, `FROZEN`, or `UNKNOWN`. For `ACTIVE` subscriptions with an explicit `currentPeriodEnd`, a bounded 24-hour renewal-propagation window (`BILLING_RENEWAL_SYNC_GRACE_MS = 24h`) applies alongside automatic Shopify re-sync on `/app` load (`needsSubscriptionResync`).

---

## 5. State Transition Table

Status enum in Prisma: `PENDING`, `ACTIVE`, `CANCELLED`, `EXPIRED`, `DECLINED`, `FROZEN` (with Shopify `ACCEPTED` normalized to `PENDING`). Free baseline uses `{ plan: "FREE", status: "ACTIVE" }`.

| From Status | Allowed To Statuses | Effective Access (`resolveEffectivePlanTier`) | Notes / Side Effects |
| --- | --- | --- | --- |
| `NONE` | `PENDING`, `ACTIVE` | `FREE` | Default initial `FREE` (`ACTIVE`) created on first shop init |
| `PENDING` | `PENDING`, `ACTIVE`, `CANCELLED`, `DECLINED`, `EXPIRED` | `FREE` | Never grants paid entitlements before `ACTIVE` confirmation |
| `ACTIVE` | `ACTIVE`, `PENDING`, `CANCELLED`, `EXPIRED`, `FROZEN`, `DECLINED` | `PRO` / `GROWTH` (if `plan !== FREE` & installed & within cycle + 24h sync window) | `CANCELLED`/`EXPIRED`/`DECLINED`/`FROZEN` trigger `disablePaidPlanSettings` |
| `CANCELLED` | `CANCELLED`, `PENDING`, `ACTIVE` | `FREE` | Preserves image & optimization history; clears paid `ShopSettings` |
| `EXPIRED` | `EXPIRED`, `PENDING`, `ACTIVE`, `CANCELLED` | `FREE` | Clears paid `ShopSettings`; requires new checkout or verified renewal |
| `DECLINED` | `DECLINED`, `PENDING`, `ACTIVE`, `CANCELLED` | `FREE` | Store remains on `FREE` limits |
| `FROZEN` | `FROZEN`, `ACTIVE`, `CANCELLED`, `EXPIRED` | `FREE` | Paused charge cannot access AVIF, Auto-Optimize, or paid limits |
| `UNKNOWN` | `CANCELLED`, `EXPIRED`, `ACTIVE`, `PENDING` | `FREE` | Fail-closed until verified against Shopify |

Invalid transitions (including stale replaced-charge cancellations and delayed older webhook timestamps) are rejected without granting paid access or revoking newer active subscriptions.

---

## 6. Billing API Reliability

- All three Shopify GraphQL billing operations (`appSubscriptionCreate`, `appSubscriptionCancel`, `syncSubscription`) execute via Part 40's `executeShopifyGraphQLWithRetry` (`maxInlineRetries: 2`, `inlineWaitCapMs: 3000`) handling HTTP `429` (`Retry-After`), GraphQL `THROTTLED`, transient `5xx`, timeouts, and per-shop cooldown isolation.
- Non-retryable `userErrors` / GraphQL errors stop immediately and surface sanitized messages without creating duplicate subscriptions or falsely updating local state.
- `syncSubscription` now returns `{ plan, status, synced, error?, shopifySubscriptionId? }` so transient Shopify errors surface explicitly (`synced: false`) rather than displaying false sync confirmations in [api.billing.ts](file:///d:/project/image-optimazer/app/routes/api.billing.ts) and [BillingCard.tsx](file:///d:/project/image-optimazer/app/components/BillingCard.tsx).
- `cancelShopifySubscription` handles stale/pending charge `userErrors` safely by cross-checking `currentAppInstallation.activeSubscriptions` before resetting local state, never leaving Shopify active while DB says Free (or vice versa).

---

## 7. Server-Side Feature Enforcement

Every paid capability gate is enforced on the server independently of frontend controls:

- **Monthly Image Quota:** Enforced on `/api/optimize-image`, `/api/optimize-file` (under `withShopQuotaLock`), `/api/optimization/bulk` (pre-check + under `withShopQuotaLock`), `/api/sync-products` (under `withShopQuotaLock`), `productWebhook.server.ts` (under `withShopQuotaLock`), `retryOptimizationJob`/`retryFailedJobs` (under `withShopQuotaLock`), and background worker `revalidateWorkerJobPermissions`.
- **AVIF Output Format (`PRO` / `GROWTH`):** Blocked on Free/Pending/Inactive plans in `/api/optimize-image`, `/api/optimize-file`, `/api/optimization/bulk`, `/api/settings` (`saveStoreSettings`), `shopifyFileOptimizer.server.ts`, `productWebhook.server.ts`, `retryOptimizationJob`/`retryFailedJobs`, and worker `revalidateWorkerJobPermissions`.
- **Automatic Optimization Webhooks (`PRO` / `GROWTH`):** Enforced in `saveStoreSettings`, `/api/sync-products`, and `productWebhook.server.ts`.
- **Max File Size & Max Dimensions:** Loaded via `getActivePlanConfig(shop)` (now status-validated!) and passed into `parseAndValidateOptimizationParams` and `optimizeImage`.
- **Settings Sanitization:** `getStoreSettings()` now masks stale `enableAvif`/`autoOptimize` and clamps `maxWidth` to `resolveEffectivePlanTier` limits if a shop loses paid status.

---

## 8. Usage / Quota Integrity

- **Counting Policy (`getMonthlyUsage`):**
  - `PENDING` & `PROCESSING` `OptimizationJob` rows created or updated (`createdAt` or `updatedAt`) within the active `[periodStart, periodEnd]` window count `1` credit each (reserving quota immediately upon queueing or retrying).
  - Charged `COMPLETED` `OptimizationJob` rows (excluding skipped runs) count `1` per run (including explicit paid re-optimizations).
  - Legacy `COMPLETED` `ImageOptimization` rows not backed by a covered `OptimizationJob` (`shopifyImageId` / `shopifyMediaId`) count `1` without double-counting job-backed completions.
  - `FAILED`, `SKIPPED` (`savedBytes <= 0` & `"skipped"` reason), and `CANCELLED` jobs do **not** consume monthly credits.
- **Retry & Concurrency Protection:** `retryOptimizationJob` and `retryFailedJobs` now run inside `withShopQuotaLock`, verify active plan formats, fail when `remaining <= 0`, and cap batch retries to `usage.remaining`.
- **Fail-Closed DB Handling:** If both `getMonthlyUsage` attempts fail due to database errors, an exception is thrown rather than returning `used = 0` (`allowed = true`). (`app._index.tsx` loader isolates SSR display errors without failing open in mutation APIs.)

---

## 9. Monthly Reset Logic

Fixed `getBillingPeriod(currentPeriodEnd, activatedAt, now)` in [app/services/billing.server.ts](file:///d:/project/image-optimazer/app/services/billing.server.ts):
- Replaced host-local calendar calculations (`getFullYear`, `getMonth`, `setDate`, `setHours`) with deterministic **UTC calculations** (`Date.UTC`, `getUTCFullYear`, `getUTCMonth`, fixed 30-day millisecond offset floored via `setUTCHours(0, 0, 0, 0)`).
- Free, cancelled, expired, pending, DECLINED, or FROZEN stores always use the current UTC calendar month (`1st 00:00:00.000 UTC` through `lastDay 23:59:59.999 UTC`), preventing leftover future paid `currentPeriodEnd` timestamps from distorting Free resets and eliminating timezone/DST boundary shifts.
- Verified leap-year February (`2024-02-29` vs `2025-02-28`) and Dec->Jan year boundaries in `test-part42-billing-integrity.ts`.
- Formatted `formattedPeriodStart` / `formattedPeriodEnd` with explicit `timeZone: "UTC"` so displayed billing dates never drift by 1 day across server/client timezones.

---

## 10. Webhook Synchronization

- Created [app/services/billingWebhook.server.ts](file:///d:/project/image-optimazer/app/services/billingWebhook.server.ts) and [app/routes/webhooks.app_subscriptions.update.tsx](file:///d:/project/image-optimazer/app/routes/webhooks.app_subscriptions.update.tsx) for `app_subscriptions/update`:
  - Verifies Shopify HMAC signature via `authenticate.webhook(request)` (`401` on failure).
  - Deduplicates deliveries via `billingWebhookDeliveryStore` (`X-Shopify-Webhook-Id`).
  - Safely skips unknown shops and uninstalled shops (`!shop.installed`, never resurrecting `installed: true`).
  - Protects against stale replaced-charge cancellations (when upgrading `PRO -> GROWTH` fires out-of-order webhooks) and delayed out-of-order event timestamps (`updated_at < existing.updatedAt`).
  - Atomically revokes paid access and disables paid `ShopSettings` on `CANCELLED` / `EXPIRED` / `DECLINED` / `FROZEN` while leaving merchant image/history tables intact.
- Upgraded [app/routes/webhooks.app.uninstalled.tsx](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx) with `uninstallWebhookDeliveryStore` deduplication, clearing `currentPeriodEnd`/`activatedAt`, and HTTP `500` on transient DB failure so Shopify retries missed uninstalls.
- Kept `shopify.app.toml` and `shopify.app.staging.toml` unmodified per safety rules (live webhook registration remains an Owner Action Item).

---

## 11. Billing UI Findings

- Fixed [BillingCard.tsx](file:///d:/project/image-optimazer/app/components/BillingCard.tsx):
  - Never shows `"Current Plan"` / `"Active Plan"` or `"Cancel Subscription"` on `PENDING`, `CANCELLED`, `EXPIRED`, `DECLINED`, `FROZEN`, or `UNKNOWN` subscriptions.
  - Displays clear amber `"Shopify Billing Confirmation Pending"` alert + `"Pending Approval"` card indicator and `"Verify Confirmation Status"` button while awaiting Shopify approval.
  - Displays `"Paid Subscription {STATUS}"` alert when `FROZEN`/`EXPIRED`/`DECLINED`/`CANCELLED`.
  - Properly surfaces non-200 / `synced === false` errors in `handleSync()` and disables all plan CTA buttons while any billing action is in flight (`loadingAction !== null`).
- Fixed [OptimizationSettingsCard.tsx](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx):
  - Accepts optional `plan` and `onNavigateBilling`, displaying `"Pro & Growth"` lock indicators on `AVIF` & `Automatic Optimization` for Free stores and reverting optimistic checkbox toggle state if server `/api/settings` rejects a save.
- Fixed [app._index.tsx](file:///d:/project/image-optimazer/app/routes/app._index.tsx):
  - Automatically reconciles billing when `?billing=confirmed`, `?charge_id=`, or `needsSubscriptionResync(existingSub)`, opens the `"BILLING"` tab on billing confirmation return, and surfaces server-verified confirmation results without trusting client query params.

---

## 12. Security Findings

- Closed privilege-escalation bypass where unconfirmed `PENDING`, `CANCELLED`, `EXPIRED`, `DECLINED`, or `FROZEN` subscriptions could consume `PRO`/`GROWTH` limits & paid features.
- Closed `POST /api/billing` unknown-plan coercion vulnerability (`"ENTERPRISE"` -> `"FREE"` -> accidental cancellation).
- Closed `POST /api/billing { action: "cancel" }` silent error swallowing where failed Shopify cancellation returned `200 { success: true }`.
- Hardened relative `/app` redirect parsing in `resolveSafeBillingReturnUrl` against backslash/user-info trickery alongside existing HTTPS + hostname allowlist validation.
- Prevented webhook resurrection (`installed: true` removed from `getOrCreateShopSubscription` update path) and enforced fail-closed quota verification when DB reads fail.

---

## 13. Files Created

- [`app/services/billingWebhook.server.ts`](file:///d:/project/image-optimazer/app/services/billingWebhook.server.ts) — Safe `app_subscriptions/update` processor with state-machine & out-of-order protections.
- [`app/routes/webhooks.app_subscriptions.update.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app_subscriptions.update.tsx) — HMAC-authenticated Remix webhook endpoint for Shopify billing events.
- [`docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql) — Review-only additive SQL migration draft (NOT applied).
- [`scripts/test-part42-billing-integrity.ts`](file:///d:/project/image-optimazer/scripts/test-part42-billing-integrity.ts) — Isolated billing lifecycle, quota, reset, webhook & Billing UI verification suite.
- [`docs/production/PART_42_BILLING_SUBSCRIPTION_INTEGRITY_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_42_BILLING_SUBSCRIPTION_INTEGRITY_REPORT.md) — Part 42 audit report.

---

## 14. Files Modified

- [`app/types/billing.ts`](file:///d:/project/image-optimazer/app/types/billing.ts)
- [`app/services/billing.server.ts`](file:///d:/project/image-optimazer/app/services/billing.server.ts)
- [`app/routes/api.billing.ts`](file:///d:/project/image-optimazer/app/routes/api.billing.ts)
- [`app/services/queue.server.ts`](file:///d:/project/image-optimazer/app/services/queue.server.ts)
- [`app/services/settings.server.ts`](file:///d:/project/image-optimazer/app/services/settings.server.ts)
- [`app/routes/api.optimization.bulk.ts`](file:///d:/project/image-optimazer/app/routes/api.optimization.bulk.ts)
- [`app/utils/webhookIdempotency.server.ts`](file:///d:/project/image-optimazer/app/utils/webhookIdempotency.server.ts)
- [`app/routes/webhooks.app.uninstalled.tsx`](file:///d:/project/image-optimazer/app/routes/webhooks.app.uninstalled.tsx)
- [`app/components/BillingCard.tsx`](file:///d:/project/image-optimazer/app/components/BillingCard.tsx)
- [`app/components/OptimizationSettingsCard.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx)
- [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx)

---

## 15. Tests Executed

1. `npm run typecheck`
2. `npm run lint`
3. `npx --no-install prisma validate`
4. `npm run build`
5. `npm run build:worker`
6. `npx tsx scripts/test-optimizer.ts`
7. `npx tsx scripts/test-part38-backend-remediation.ts`
8. `npx tsx scripts/test-part39-worker.ts`
9. `npx tsx scripts/test-part40-shopify-reliability.ts`
10. `npx tsx scripts/test-part41-ui-polish.ts`
11. `npx tsx scripts/test-part42-billing-integrity.ts`

---

## 16. Actual Test Results

| Check / Suite | Exit Code | Reported Output |
| --- | --- | --- |
| `npm run typecheck` | `0` | `0` errors |
| `npm run lint` | `0` | `0` errors, `0` warnings |
| `npx --no-install prisma validate` | `0` | Schema valid |
| `npm run build` | `0` | Client (`393` modules), SSR (`92` modules), Worker (`453.9kb`) |
| `npm run build:worker` | `0` | `build/worker/optimization.worker.mjs` (`453.9kb`) |
| `scripts/test-optimizer.ts` | `0` | `TEST SUMMARY: 43 PASSED, 0 FAILED` |
| `scripts/test-part38-backend-remediation.ts` | `0` | `PART 38 SUMMARY: 44 PASSED, 0 FAILED` |
| `scripts/test-part39-worker.ts` | `0` | `PART 39 SUMMARY: 37 PASSED, 0 FAILED` |
| `scripts/test-part40-shopify-reliability.ts` | `0` | `ALL PART 40 RELIABILITY TESTS PASSED (9 test suites)` |
| `scripts/test-part41-ui-polish.ts` | `0` | `ALL PART 41 UI POLISH CHECKS PASSED (13/13)` |
| `scripts/test-part42-billing-integrity.ts` | `0` | `ALL PART 42 BILLING INTEGRITY CHECKS PASSED (11/11)` |

---

## 17. Remaining Issues

1. **Unregistered Billing Webhook Subscription:** `shopify.app.toml` / `shopify.app.staging.toml` have not been updated to subscribe to `app_subscriptions/update` (`/webhooks/app_subscriptions/update`), per safety rule preventing live webhook registration changes.
2. **Process-Local In-Flight Locks & Webhook Deduplication Stores:** `activeBillingShops` and `billingWebhookDeliveryStore` / `uninstallWebhookDeliveryStore` operate in-process; cross-replica webhook deduplication and dual pending/active upgrade tracking depend on the review-only migration draft.
3. **`advancedAnalytics` & `priorityProcessing` Feature Flags:** Defined in `PLAN_CONFIGS` (`FREE: false`, `PRO/GROWTH: true`) but intentionally left permissive in `api.analytics.ts` and `workerQueue.server.ts` (`ORDER BY nextRunAt, createdAt`) so existing Free dashboard charts remain functional.

---

## 18. Migration Drafts, If Required

- **Created (Review-Only, Not Applied):** [`docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql)
  - Adds nullable `pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, and `lastSyncedAt` columns to `"Subscription"`.
  - Creates `"BillingEvent"` with unique `"BillingEvent_webhookDeliveryId_key"` and FK `"BillingEvent_shopId_fkey"` for durable multi-replica webhook deduplication and audit history.
- **Note:** Prior reconciliation drafts [`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql) (which includes the `"Subscription"` table, `"PlanTier"`, and `"SubscriptionStatus"` enums) and [`PART_39_WORKER_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql) also remain unapplied pending staging DB verification.

---

## 19. Staging Verification Requirements

Before testing live billing or deploying to production:
1. Run read-only inspection on Neon staging (`ep-shy-leaf-axbe5lhf`), reconcile schema parity, and review/apply approved `PART_38`, `PART_39`, and optionally `PART_42` SQL migrations in order.
2. Register `[[webhooks.subscriptions]]` for `topics = [ "app_subscriptions/update" ]`, `uri = "/webhooks/app_subscriptions/update"` in `shopify.app.staging.toml` (and `shopify.app.toml` when ready) via `shopify app deploy` against the staging app.
3. Verify `SHOPIFY_BILLING_TEST` behavior on staging (ensure test charges only!) across:
   - `FREE -> PRO` confirmation approval & abandonment (`PENDING` rollback safety),
   - `PRO -> GROWTH` upgrade replacement & webhook out-of-order delivery,
   - Voluntary cancel & Shopify Billing admin cancel webhook delivery,
   - Concurrent `api.optimize-file` / `api.optimization.bulk` / `retryFailedJobs` requests hitting `pg_advisory_xact_lock` at quota boundaries (`100/100`).

---

## 20. Production Readiness Impact

- **Eliminates Paid-Plan Bypass:** Pending/lapsed/cancelled/frozen stores can no longer unlock 1,000/5,000 quotas, AVIF compression, or Auto-Optimization webhooks.
- **Prevents Billing State Desync & Silent Charge Loss:** Rejecting unknown plans cleanly, honoring `cancelShopifySubscription` errors, reporting `synced: false`, and protecting active subscriptions during pending upgrades significantly lowers merchant support/refund risk.
- **Protects Worker & Quota Integrity:** Job retries respect per-shop PostgreSQL advisory locks, remaining quotas, and downgraded plan format entitlements.

---

## 21. Owner Action Items

1. Review this Part 42 report and [`PART_42_BILLING_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql) before advancing to staging deployment.
2. When ready to configure Shopify staging, add the `app_subscriptions/update` webhook subscription pointing to `/webhooks/app_subscriptions/update` in `shopify.app.staging.toml` / `shopify.app.toml`.
3. Confirm product decision for `PLAN_CONFIGS` flags `advancedAnalytics` and `priorityProcessing` (keep as informational/upcoming benefits, enforce SQL plan-priority sorting in worker, or restrict analytics filters on `FREE`).
4. Verify live `SHOPIFY_BILLING_TEST="false"` only in production environment variables (keeping test charges enabled everywhere else).
