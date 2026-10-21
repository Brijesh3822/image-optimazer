# Terms of Service Draft — Shopify Image Optimizer

**Document Version:** 1.0  
**Effective Date:** October 21, 2026  
**Route Location:** `app/routes/terms.tsx`  
**Public URL:** `https://[APP_DOMAIN]/terms`  
**Status:** DRAFT (Awaiting Owner Review & Legal Particulars)

> [!IMPORTANT]
> **Owner Review Checklist:**
> - [ ] Replace `[OWNER MUST PROVIDE BUSINESS LEGAL NAME]` with your registered entity name.
> - [ ] Replace `[OWNER MUST PROVIDE SUPPORT EMAIL]` with official merchant support email.
> - [ ] Replace `[OWNER MUST PROVIDE BUSINESS ADDRESS]` with company physical address.
> - [ ] Replace `[OWNER MUST CONFIRM GOVERNING LAW AND JURISDICTION]` with your country/state jurisdiction (e.g. State of Delaware, United States / Province of Ontario, Canada / England & Wales).
> - [ ] Confirm trial period terms (currently no trial period is advertised; billing is standard 30-day interval).
> - [ ] Ensure legal counsel reviews the limitation of liability clauses.

---

## 1. Agreement to Terms

These Terms of Service ("Terms") constitute a legally binding agreement between **[OWNER MUST PROVIDE BUSINESS LEGAL NAME]** ("Company", "we", "us", or "our") and the Shopify merchant ("Merchant", "you", or "your") accessing or using the **Image Optimizer** application (the "App").

By installing the App from the Shopify App Store, you agree to comply with and be bound by these Terms and our Privacy Policy. If you do not agree to these Terms, you must immediately uninstall and discontinue use of the App.

---

## 2. Eligibility & Merchant Account

To use the App, you must:
1. Maintain an active, valid Shopify merchant store account.
2. Possess the legal power and authority to enter into these Terms on behalf of your store or business.
3. Comply with Shopify's Terms of Service and Acceptable Use Policy.

---

## 3. Scope of Service & Image Processing

1. **Digital Image Optimization:** The App provides image compression, modern format transcoding (WebP and AVIF), bulk processing queues, and media attribute auditing for images stored within your Shopify store.
2. **Quality Alterations:** Compression algorithms reduce file sizes through data transformation. Although the App is calibrated to maximize compression while maintaining visual fidelity, you acknowledge that compression can alter image bytes.
3. **Shopify CDN In-Place Update:** When images are optimized, the App replaces files on the Shopify Content Delivery Network (CDN) using Shopify Staged Uploads. **The Merchant is solely responsible for maintaining uncompressed master backup copies of original image assets.**
4. **Safety Verification:** The App automatically verifies compressed file size against the original. If compression results in an equal or larger file, the optimization is skipped and the original asset is retained.

---

## 4. Subscription Plans & Billing

1. **Shopify Billing Integration:** All recurring subscription charges are processed exclusively through the official **Shopify App Subscription API**. No credit card or banking details are collected or processed directly by the App.
2. **Pricing Structure:**
   - **Free Plan:** $0.00 / 30 days (100 images/month, WebP/JPEG/PNG format support, manual and bulk optimization).
   - **Pro Plan:** $9.99 / 30 days (1,000 images/month, AVIF and WebP next-gen formats, automatic new upload optimization, priority worker queue).
   - **Growth Plan:** $29.99 / 30 days (5,000 images/month, AVIF and WebP formats, automatic optimization, highest priority worker queue).
3. **Usage Enforcement:** Monthly usage quotas are enforced server-side. Once a merchant reaches their plan limit, additional optimization jobs are gated until the start of the next 30-day billing cycle or upon upgrading to a higher plan tier.
4. **Upgrades & Downgrades:** Upgrades and plan modifications are handled in accordance with Shopify App Store billing rules. Pro-rated charges or credits are calculated directly by Shopify.
5. **No Rollover:** Unused image optimization quotas expire at the end of each monthly billing period and do not roll over.

---

## 5. Acceptable Use & Content Warranties

You represent and warrant that:
1. You own or hold all necessary intellectual property licenses, permissions, and rights to upload, compress, and publish all images processed by the App.
2. You will not process material that violates third-party copyright, privacy, or trademark rights, or material that is illegal, defamatory, or harmful.
3. You will not attempt to exploit the App via denial-of-service attempts, decompression bombs, or unauthorized API querying.

---

## 6. Service Availability & Performance

1. **Uptime:** We endeavor to ensure continuous service availability. However, service operation is subject to scheduled maintenance, cloud infrastructure outages, and Shopify API rate limits or downtime.
2. **Rate Limits & API Governance:** Processing velocity may be throttled to adhere to Shopify GraphQL API rate limits and avoid disruptions to your store.

---

## 7. Limitation of Liability

TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW:
1. THE APP IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND.
2. IN NO EVENT SHALL **[OWNER MUST PROVIDE BUSINESS LEGAL NAME]**, ITS DIRECTORS, EMPLOYEES, OR PARTNERS BE LIABLE FOR ANY CONSEQUENTIAL, INDIRECT, SPECIAL, INCIDENTAL, OR PUNITIVE DAMAGES, INCLUDING STORE DOWNTIME, LOST REVENUE, LOST SALES, REPUTATIONAL DAMAGE, OR CORRUPTED DATA.
3. IN ALL CIRCUMSTANCES, OUR MAXIMUM AGGREGATE LIABILITY FOR ALL CLAIMS ARISING OUT OF THESE TERMS SHALL NOT EXCEED THE TOTAL FEES PAID BY YOU FOR THE USE OF THE APP IN THE PRECEDING THREE (3) MONTHS.

---

## 8. Termination & Uninstallation

1. You may terminate your subscription and these Terms at any time simply by uninstalling the App from your Shopify store admin.
2. Uninstallation triggers an automatic Shopify webhook that immediately revokes active sessions, cancels queued jobs, and ceases recurring subscription billing through Shopify.
3. 48 hours post-uninstallation, your store data will be deleted or anonymized in compliance with Shopify's `shop/redact` policy.

---

## 9. Governing Law & Dispute Resolution

These Terms and any dispute arising from them shall be governed by and construed under the laws of **[OWNER MUST CONFIRM GOVERNING LAW AND JURISDICTION]**, without regard to conflict of law rules.

---

## 10. Contact Information

**[OWNER MUST PROVIDE BUSINESS LEGAL NAME]**  
Email: [OWNER MUST PROVIDE SUPPORT EMAIL]  
Address: [OWNER MUST PROVIDE BUSINESS ADDRESS]
