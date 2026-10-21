# Billing, Refund & Cancellation Policy Draft — Shopify Image Optimizer

**Document Version:** 1.0  
**Effective Date:** October 21, 2026  
**Auditor / Engineering Team:** Antigravity Engineering  
**Compliance Standard:** [Shopify App Billing API Guidelines](https://shopify.dev/docs/apps/launch/billing)  
**Status:** DRAFT (Awaiting Owner Final Review)

---

## 1. Overview & Shopify Billing Mandate

All subscription billing for the **Image Optimizer** application is handled exclusively through Shopify's official **Billing API** in accordance with Shopify App Store requirements. 

- We do **not** collect, store, or process credit cards, bank account details, or payment card information.
- All charges are billed directly to the merchant's unified Shopify invoice.
- Billing is conducted in **USD ($)** on a recurring **30-day billing interval** (`EVERY_30_DAYS`).

---

## 2. Plan Structure & Limits

The application operates on a clear, three-tier model. Quotas and feature gates are enforced strictly on the server:

| Plan Tier | Price (USD) | Billing Interval | Monthly Image Quota | Included Features |
| :--- | :--- | :--- | :--- | :--- |
| **FREE** | **$0.00** | Standard 30 Days | **100 images / month** | WebP, JPEG, PNG compression; manual & bulk optimization; basic SEO audit; standard processing queue. |
| **PRO** | **$9.99** | Standard 30 Days | **1,000 images / month** | Next-gen AVIF & WebP; automatic background optimization on new uploads; advanced analytics; priority processing queue. |
| **GROWTH** | **$29.99** | Standard 30 Days | **5,000 images / month** | Next-gen AVIF & WebP; real-time automatic optimization; uncapped bulk queueing; dedicated high-throughput queue; full audit reports. |

---

## 3. Server-Side Quota Enforcement & Overage Behavior

1. **Strict Credit Accounting:** Every image optimization job is counted against the active 30-day billing cycle. The usage count strictly includes completed optimizations and currently processing jobs.
2. **No Stealth Overage Charges:** We do not automatically bill overage fees without consent. Once a store reaches 100% of its monthly image quota, further optimization operations are paused.
3. **Usage Alerts:** The in-app billing dashboard displays warning indicators when reaching 80% (Approaching Limit) and 90% (Near Limit) of capacity.
4. **Plan Gating:** Features such as AVIF conversion and Automatic Background Optimization (`canUseFormat`, `canUseAutomaticOptimization`) are locked to Pro and Growth tiers.

---

## 4. Upgrades and Downgrades

1. **Upgrades:** When upgrading from Free to Pro, or Pro to Growth:
   - The merchant is redirected to Shopify's secure `confirmationUrl`.
   - Upon merchant approval in Shopify Admin, Shopify activates the new subscription.
   - Shopify automatically applies pro-rated billing credits for any unused days on the prior paid plan.
   - The increased image quota becomes immediately available in the application.
2. **Downgrades:**
   - A merchant may downgrade to the Free plan at any time through the in-app billing interface.
   - When downgrading, the App issues a GraphQL `appSubscriptionCancel` mutation to Shopify, immediately halting future recurring charges.
   - The store's account immediately returns to the Free plan limits. Unused quota from the paid tier is surrendered upon cancellation.

---

## 5. Cancellation & Uninstallation

1. **Cancellation without Uninstalling:** Merchants can downgrade to the Free plan at any time while retaining access to the app's basic features and history.
2. **Cancellation by Uninstalling:** 
   - Uninstalling the App from Shopify Admin immediately triggers Shopify's `app/uninstalled` webhook.
   - Shopify automatically cancels any active recurring app subscription at the platform level.
   - The App's server immediately marks the subscription status as `CANCELLED` and invalidates access tokens. No further charges will occur.

---

## 6. Refund Policy

Because billing is managed directly through the Shopify platform:
1. **Trial Periods:** Currently, subscriptions do not include a free trial; billing commences upon merchant confirmation in Shopify Admin.
2. **Refund Requests:** If you experience technical defects, failed optimizations, or were billed in error, please contact our support team at **[OWNER MUST PROVIDE SUPPORT EMAIL]** within fourteen (14) days of the charge.
3. **Refund Processing:** Refund requests are reviewed on a case-by-case basis. Approved refunds are credited directly through the Shopify Partner Dashboard back to your Shopify merchant account.
4. **Non-Refundable Circumstances:** Refunds will not be granted for unused monthly quotas resulting from store inactivity or voluntary uninstallation midway through an active cycle where services were available.

---

## 7. Contact for Billing Inquiries

For questions regarding charges, invoice disputes, or plan changes:

**[OWNER MUST PROVIDE BUSINESS LEGAL NAME]**  
Support Email: [OWNER MUST PROVIDE SUPPORT EMAIL]  
Billing Escalations: [OWNER MUST PROVIDE BILLING CONTACT OR DESK URL]
