# Merchant Support & Onboarding Readiness Audit

**Project:** Shopify Image Optimizer  
**Audit Date:** October 21, 2026  
**Auditor:** Antigravity Engineering  
**Status:** ROUTE IMPLEMENTED — AWAITING OWNER SUPPORT EMAIL

---

## 1. Onboarding & Experience Checklist

| Flow | Current Implementation | Status |
| :--- | :--- | :--- |
| **First-Install Welcome** | Embedded app lands on Overview tab with Image Health meter and Quick Start guidance. | **READY** |
| **Catalog Scan** | Scans product images and Shopify Files via GraphQL, calculating total image weight. | **READY** |
| **Scan Progress & Results** | Real-time status cards show Total Images, Potential Space Savings, and Health Score. | **READY** |
| **First Optimization** | Single image preview modal (`OptimizationPreviewModal.tsx`) allows interactive before/after inspection. | **READY** |
| **Error Recovery** | Bounded retry queue (up to 3 retries) with informative, sanitized error messaging. | **READY** |
| **Usage Limits Visibility** | Dedicated Billing Card and navigation badge indicating consumed quota and reset dates. | **READY** |
| **Subscription Management** | In-app Plan selector utilizing Shopify's official `appSubscriptionCreate` and `appSubscriptionCancel`. | **READY** |
| **Help Documentation** | Public support portal created at [`app/routes/support.tsx`](file:///d:/project/image-optimazer/app/routes/support.tsx) + internal modal [`app/components/HelpModal.tsx`](file:///d:/project/image-optimazer/app/components/HelpModal.tsx). | **READY** |
| **Support Contact** | Placeholder configured: `[OWNER MUST PROVIDE SUPPORT EMAIL]`. | **SUBMISSION BLOCKER** |
| **Uninstall Guidance** | Detailed explanation of uninstall lifecycle and Shopify CDN persistence in support portal. | **READY** |

---

## 2. Identified Submission Blockers

> [!WARNING]
> **Submission Blocker:**
> Shopify App Store review requires a **functional, dedicated merchant support contact email**.
> 
> The application currently uses the explicit placeholder:
> `[OWNER MUST PROVIDE SUPPORT EMAIL]`
> 
> Before submitting the app for review in the Shopify Partner Dashboard:
> 1. Set up an operational email inbox (e.g., `support@yourdomain.com`).
> 2. Update the contact email in [`app/routes/support.tsx`](file:///d:/project/image-optimazer/app/routes/support.tsx), [`app/routes/privacy.tsx`](file:///d:/project/image-optimazer/app/routes/privacy.tsx), and [`app/routes/terms.tsx`](file:///d:/project/image-optimazer/app/routes/terms.tsx).
> 3. Enter this email in the **App listing > Support details** section of the Shopify Partner Dashboard.
