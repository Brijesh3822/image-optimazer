# Shopify App Store Final Submission Checklist

**Project:** Shopify Image Optimizer  
**Audit & Remediation:** Part 16 Launch Package  
**Date:** October 21, 2026  
**Auditor:** Antigravity Engineering  
**Submission Readiness:** **AWAITING OWNER PRODUCTION DETAILS & LEGAL PARTICULAR ENTITIES**

---

| # | Checklist Item | Status | Evidence | Remaining Action | Responsible Party |
| :- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Unique App Identity** | **READY FOR SELECTION** | `shopify.app.toml` updated from typo `"image optimazer"` to `"Image Optimizer"`. Brand candidates documented in `docs/SHOPIFY_APP_STORE_LISTING_DRAFT.md`. | Select final trademarked brand name (e.g. *OptiPixel: Image Optimizer*). | App Owner |
| **2** | **Correct App Configuration** | **PASS** | `shopify.app.toml` configured with API `2026-07`, `embedded = true`, and `[webhooks.privacy_compliance]`. | None for codebase. Match settings in Partner Dashboard. | App Owner |
| **3** | **Production URL** | **PENDING DEPLOYMENT** | Currently set to `https://example.com` in `shopify.app.toml`. | Deploy app to production host (Render/Fly/AWS/Vercel) and update `application_url`. | App Owner / DevOps |
| **4** | **OAuth Tested** | **PASS** | App Bridge v4 embedded OAuth flow verified; `expiringOfflineAccessTokens` rotation verified in `app/shopify.server.ts`. | Re-verify in live production browser iframe. | App Owner |
| **5** | **Required Scopes Justified** | **PASS** | Scopes minimal (`read_products,write_products,read_files,write_files`). Justification table in `docs/SHOPIFY_SCOPES_AND_JUSTIFICATION.md`. | Copy justifications into Partner Dashboard review submission notes. | App Owner |
| **6** | **Mandatory Compliance Webhooks Verified** | **PASS** | Handlers implemented in `app/routes/webhooks.customers.data_request.tsx`, `webhooks.customers.redact.tsx`, `webhooks.shop.redact.tsx`. Verified 6/6 passed in `test-privacy-webhooks.ts`. | Ensure Partner Dashboard webhook subscription URLs point to live app. | App Owner |
| **7** | **Privacy Policy Reviewed & Published** | **CODE READY (Needs Owner Input)** | Public route active at [`app/routes/privacy.tsx`](file:///d:/project/image-optimazer/app/routes/privacy.tsx) and draft in `docs/legal/PRIVACY_POLICY_DRAFT.md`. | Replace `[OWNER MUST PROVIDE BUSINESS LEGAL NAME]`, `[SUPPORT EMAIL]`, and address with real business details. | App Owner / Legal |
| **8** | **Terms of Service Reviewed & Published** | **CODE READY (Needs Owner Input)** | Public route active at [`app/routes/terms.tsx`](file:///d:/project/image-optimazer/app/routes/terms.tsx) and draft in `docs/legal/TERMS_OF_SERVICE_DRAFT.md`. | Confirm governing law jurisdiction and replace company placeholders. | App Owner / Legal |
| **9** | **Billing Model Configured** | **PASS** | Uses official GraphQL `appSubscriptionCreate` and `appSubscriptionCancel`. 3 tiers: Free, Pro ($9.99), Growth ($29.99). Policy in `docs/legal/BILLING_AND_CANCELLATION_POLICY_DRAFT.md`. | Configure test charges in development store before live review. | App Owner |
| **10** | **Plan Limits Tested** | **PASS** | `test_billing.ts` verified 61/61 tests: strict 30-day limits, overage rejection, AVIF gating, downgrade to Free. | None. | Antigravity Engineering |
| **11** | **Security Audit Completed** | **PASS** | `scripts/test-part14-security-hardening.ts` verified 22/22 tests: multi-tenant isolation, SSRF, rate limits, decompression bomb guards, credential sanitization. | None. Documented in `docs/SECURITY_AUDIT_PART_16.md`. | Antigravity Engineering |
| **12** | **Shop Isolation Tested** | **PASS** | Confirmed Shop A cannot access or mutate Shop B's records or jobs. | None. | Antigravity Engineering |
| **13** | **Uninstall Behavior Verified** | **PASS** | `webhooks.app.uninstalled.tsx` sets `installed = false`, deletes sessions, cancels active subscriptions, and cancels pending/processing jobs. Worker queue filters `shop: { installed: true }`. | None. Documented in `docs/DATA_RETENTION_AND_DELETION.md`. | Antigravity Engineering |
| **14** | **Privacy Deletion Behavior Verified** | **PASS** | `webhooks.shop.redact.tsx` cascades purge across all tables 48h post-uninstall. Verified with automated test. | None. Documented in `docs/PRIVACY_WEBHOOK_TEST_REPORT.md`. | Antigravity Engineering |
| **15** | **Merchant Support Contact Confirmed** | **SUBMISSION BLOCKER** | Support portal implemented at [`app/routes/support.tsx`](file:///d:/project/image-optimazer/app/routes/support.tsx) with placeholder `[OWNER MUST PROVIDE SUPPORT EMAIL]`. | Configure live merchant support email (e.g., `support@yourdomain.com`). | App Owner |
| **16** | **Help Documentation Ready** | **PASS** | Comprehensive quick-start guide, WebP/AVIF FAQs, and in-app modal in `HelpModal.tsx` and `app/routes/support.tsx`. | Review copy before launch. | App Owner |
| **17** | **App Icon Prepared** | **PLAN READY** | Specifications documented in `docs/SHOPIFY_APP_STORE_ASSET_PLAN.md` (1200x1200px PNG, square). | Produce visual icon file using graphic designer or design tool. | App Owner / Designer |
| **18** | **Unique Screenshots Prepared** | **PLAN READY** | Blueprint for 6 distinct feature screens (Health, Files, Slider, History, Analytics, Settings) in `docs/SHOPIFY_APP_STORE_ASSET_PLAN.md`. | Capture screenshots from production demo store at 1600x1000px. | App Owner |
| **19** | **Listing Content Reviewed** | **DRAFT READY** | Copy prepared in `docs/SHOPIFY_APP_STORE_LISTING_DRAFT.md` (title, short description, long description, features, FAQs). | Copy-paste approved text into Partner Dashboard listing form. | App Owner |
| **20** | **Demo Store Prepared** | **BLUEPRINT READY** | Requirements specified in `docs/SHOPIFY_APP_STORE_ASSET_PLAN.md` (15–20 products, mixed categories, pre-optimized assets). | Set up test products in Shopify development store for reviewer login. | App Owner |
| **21** | **Review Screencast Prepared** | **SCRIPT READY** | 3-minute storyboard and script prepared in `docs/SHOPIFY_APP_STORE_ASSET_PLAN.md`. | Record screencast demonstrating OAuth, optimization, settings, and billing. | App Owner |
| **22** | **Automated Shopify Checks Passed** | **PASS** | TypeScript typegen and `tsc --noEmit` pass with zero errors. Prisma schema valid. | Run `shopify app config use` and test in development store. | App Owner |
| **23** | **Production Build Passed** | **PASS** | `npm run build` executed successfully (Vite 6 SSR bundle and client bundle built in 9.5s with zero errors). | None. Ready for deployment. | Antigravity Engineering |
| **24** | **Known Blockers Resolved** | **PARTIALLY BLOCKED** | Technical blockers resolved (GDPR webhooks, public legal routes, uninstall job cleanup). Remaining blockers: Owner contact email, legal entities, production domain. | Provide email, company name, and production hosting URL. | App Owner |
| **25** | **Owner / Legal Review Completed** | **PENDING OWNER** | Drafts provided in `docs/legal/`. | Review drafts with legal counsel. | App Owner / Legal |
