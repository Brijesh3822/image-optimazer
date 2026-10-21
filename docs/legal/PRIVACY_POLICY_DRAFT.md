# Privacy Policy Draft — Shopify Image Optimizer

**Document Version:** 1.0  
**Effective Date:** October 21, 2026  
**Route Location:** `app/routes/privacy.tsx`  
**Public URL:** `https://[APP_DOMAIN]/privacy`  
**Status:** DRAFT (Awaiting Owner Review & Legal Particulars)

> [!IMPORTANT]
> **Owner Review Checklist:**
> - [ ] Replace `[OWNER MUST PROVIDE BUSINESS LEGAL NAME]` with registered legal entity.
> - [ ] Replace `[OWNER MUST PROVIDE SUPPORT EMAIL]` with official merchant support email.
> - [ ] Replace `[OWNER MUST PROVIDE BUSINESS ADDRESS]` with registered company physical address.
> - [ ] Verify data retention period commitments with your legal counsel.

---

## 1. Introduction

This Privacy Policy describes how **[OWNER MUST PROVIDE BUSINESS LEGAL NAME]** ("Company", "we", "us", or "our") collects, uses, and discloses information when merchants install and use the **Image Optimizer** application (the "App") on the Shopify eCommerce platform.

The App helps merchants optimize product images, compress store media files, convert graphics to modern next-gen formats (WebP and AVIF), and track SEO image attributes.

---

## 2. Information We Collect

### A. Store Information
When you install the App, we automatically access certain store information via the Shopify API:
- Store myshopify domain (e.g. `store.myshopify.com`)
- Store primary email address, store name, default currency, and timezone
- Shopify OAuth access tokens and rotating refresh tokens (persisted securely in encrypted PostgreSQL storage to authorize background operations)

### B. Product & Media Metadata
To perform optimization and file management, the App accesses:
- Product identifiers, titles, and product handles
- Image identifiers, source URLs hosted on Shopify CDN, dimensions, file size in bytes, and image format
- Optimization history records (original size, compressed size, bytes saved, compression ratio, target format, and processing timestamp)
- Image alt text attributes for accessibility scoring

### C. Billing Information
When you subscribe to a paid tier (Pro or Growth), all financial transactions, card details, and subscriptions are processed directly through **Shopify Billing API**. We do not receive, process, or store your credit card or banking details. We only store:
- Shopify Subscription ID
- Current active plan tier (`FREE`, `PRO`, or `GROWTH`)
- Subscription status (`ACTIVE`, `PENDING`, `CANCELLED`)
- Monthly optimization usage count and billing interval dates

### D. End-Consumer Personal Data
**We do not collect, process, or store personal identifiable information (PII) belonging to your retail customers.** The App does not access customer names, emails, shipping addresses, phone numbers, or checkout details.

---

## 3. How We Use Your Information

We process collected information strictly to:
1. Fetch store media files from the Shopify GraphQL API.
2. Optimize, compress, and convert images using Sharp in transient server memory.
3. Upload optimized media back to your Shopify CDN storage via official Staged Upload endpoints.
4. Enforce plan quotas and calculate aggregate bandwidth and storage savings.
5. Execute automated optimization webhooks on product creation or update if configured.
6. Provide customer support and debug failed processing attempts.

---

## 4. Third-Party Services and Data Processors

The App utilizes the following third-party infrastructure providers to deliver its services:
- **Shopify Inc.:** Platform provider, OAuth identity provider, CDN host, and billing processor.
- **Neon Inc. / Amazon Web Services (AWS us-east-2):** Managed serverless PostgreSQL database providing encrypted-at-rest storage for sessions and metadata.
- **Hosting Infrastructure:** [OWNER MUST SPECIFY HOSTING PROVIDER, e.g., Render, Fly.io, Vercel, AWS].

We do not sell, rent, or trade merchant or store data to third parties or advertising networks.

---

## 5. Security Safeguards

We implement industry-standard administrative, physical, and technical safeguards:
- **Encryption:** All data in transit is protected using TLS 1.3 / HTTPS. Database connections require SSL mode and channel binding.
- **Shop Isolation:** Rigid tenant scoping prevents any store from accessing another store's assets or records.
- **SSRF Defenses:** External URL download requests are strictly filtered to prevent Server-Side Request Forgery against private IP ranges and cloud metadata endpoints.
- **Buffer Management:** Images are processed in transient memory; uncompressed pixel buffers are cleared immediately following file upload.

---

## 6. Retention and Deletion (GDPR & CCPA Compliance)

- **Uninstallation:** When you uninstall the App, Shopify sends an `app/uninstalled` webhook. We immediately revoke active sessions, cancel running background workers, and mark your store status as inactive.
- **Shop Redact:** 48 hours post-uninstallation, Shopify triggers a mandatory `shop/redact` webhook. Our systems permanently delete or anonymize all stored store settings, product indexes, and optimization history.
- **Customer Redact / Data Request:** Although we store no customer PII, we maintain verified GDPR webhooks (`customers/data_request` and `customers/redact`) that acknowledge and respond to all compliance events within the mandatory timeframe.

---

## 7. Contact Us

If you have questions regarding this Privacy Policy or wish to exercise your data rights, please contact:

**[OWNER MUST PROVIDE BUSINESS LEGAL NAME]**  
Email: [OWNER MUST PROVIDE SUPPORT EMAIL]  
Address: [OWNER MUST PROVIDE BUSINESS ADDRESS]
