# Shopify App Store Listing Content Blueprint

**Project:** Shopify Image Optimizer  
**Compliance Standard:** [Shopify App Listing Guidelines](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements#listing-content)  
**Date:** October 21, 2026  
**Auditor:** Antigravity Engineering  
**Status:** READY FOR OWNER REVIEW

---

## 1. App Name Candidates

Shopify App Store rules require app names to be unique, under 30 characters, and forbid using "Shopify" as the primary brand word (e.g., cannot be "Shopify Image Optimizer").

| Candidate Name | Length | Style / Positioning |
| :--- | :--- | :--- |
| **OptiPixel: Image Optimizer** *(Recommended)* | 29 chars | Modern, clean, memorable. Clear keyword focus. |
| **PixCompress: WebP & AVIF** | 24 chars | Modern format emphasis; speed-oriented. |
| **FastMedia: Image Compression** | 29 chars | Emphasizes store loading speed and media weight. |
| **Veloce: Image Optimizer** | 24 chars | Sleek European moniker conveying speed. |

*Current `shopify.app.toml` setting:* `Image Optimizer` (Can be retained or updated to one of the above brand names in Partner Dashboard).

---

## 2. Short Description
*Limit: Under 100 characters.*

> **"Compress images to WebP & AVIF, boost page speed, and automate catalog image optimization."**  
*(92 characters)*

---

## 3. App Introduction
*Limit: Under 250 characters.*

> **"Speed up your storefront by compressing product images and Shopify Files into lightweight WebP and AVIF formats. Features background bulk optimization, real-time savings analytics, and automatic compression on new product uploads."**  
*(238 characters)*

---

## 4. Key Highlights (Bullet Points for Listing)

- **Next-Gen WebP & AVIF Formats:** Convert heavy JPEG and PNG files to modern, ultra-light formats supported by modern browsers.
- **Shopify Files & Media Sync:** Directly optimize your store's media files and product catalogs with seamless in-place replacement.
- **Automated Background Optimization:** Automatically compress newly uploaded product images as soon as they are added to your store.
- **Bulk Queue Processing:** Optimize hundreds of images with one click; reliable background queue with automatic recovery and retry logic.
- **Before / After Preview Slider:** Inspect compression fidelity side-by-side before applying changes to your live storefront.
- **Transparent Savings Dashboard:** Track exact kilobytes saved, format distributions, and storefront image health.

---

## 5. Detailed Description

### Accelerate Your Shopify Storefront with Modern Image Optimization

High-resolution photography sells products, but oversized images slow down page load times, elevate bounce rates, and hurt your search rankings.

**OptiPixel: Image Optimizer** makes it effortless to optimize your entire product catalog and Shopify Files without sacrificing visual sharpness. By converting uncompressed files to modern WebP and AVIF formats, your pages load faster and deliver a smooth shopping experience across mobile and desktop.

---

### How It Works

1. **Instant Catalog Scan:** The app scans your Shopify product images and media files, calculating current weights and identifying compression opportunities.
2. **Choose Your Preset:** Select your desired format (WebP or AVIF) and compression quality (Balanced 80%, High Quality 85%, or Maximum Compression 70%).
3. **Optimize with Confidence:** Preview image quality with the interactive before/after visual slider. Optimize individual files or trigger the bulk background optimizer.
4. **Automate New Uploads:** Enable automatic optimization to compress new product images the moment you publish them.

---

### Transparent, Safety-First Processing

- **Smart Skip Logic:** The optimizer automatically checks file sizes; if a compressed file is ever larger than the original, it skips replacement.
- **Direct CDN Integration:** Optimized assets are staged and replaced directly on Shopify's Content Delivery Network for zero broken links.
- **Strict Tenant Privacy:** Your images and data are processed with enterprise-grade multi-tenant isolation and security controls.

---

## 6. Integrations

- **Shopify Admin:** Fully embedded using Shopify App Bridge v4.
- **Shopify Files API:** Direct synchronization and management of store media assets.
- **Shopify CDN:** High-speed delivery across global edge nodes.

---

## 7. Pricing Tiers

### **Free Plan** — $0.00 / month
- 100 optimized images per month
- Modern WebP compression
- Manual and bulk file optimization
- Shopify Files & Media integration
- Basic image health and SEO analysis
- Standard worker queue

### **Pro Plan** — $9.99 / month
- 1,000 optimized images per month
- Next-Gen AVIF & WebP format support
- ⚡ Automatic optimization on new product uploads
- Advanced storage & bandwidth analytics
- Priority background processing queue
- Full optimization audit log

### **Growth Plan** — $29.99 / month
- 5,000 optimized images per month
- Next-Gen AVIF & WebP compression
- ⚡ Real-time automatic optimization
- Uncapped bulk queueing capacity
- Dedicated highest priority worker queue
- Complete historical export reports

---

## 8. Frequently Asked Questions (FAQs)

**Q: Will compression ruin my product image quality?**  
A: No. Our default presets use visually lossless compression algorithms (80% WebP quality) that eliminate unnecessary file bloat and metadata while preserving crisp detail. You can also test and preview any image before applying changes.

**Q: Are my original images preserved?**  
A: Images are replaced on your store's CDN to save bandwidth and improve page speeds. We strongly advise merchants to keep local offline master copies of their original brand photography. If an optimized version ever exceeds the original size, our safety guard automatically keeps the original.

**Q: Do unused image credits roll over to the next month?**  
A: No, monthly image quotas reset at the beginning of each 30-day billing cycle.

**Q: How do I cancel my subscription?**  
A: You can downgrade to the Free plan at any time in the app settings, or uninstall the app from your Shopify Admin. Shopify automatically cancels active billing upon uninstall.

---

## 9. Required Listing URLs & Compliance

- **Privacy Policy URL:** `https://[APP_DOMAIN]/privacy`
- **Terms of Service URL:** `https://[APP_DOMAIN]/terms`
- **Support Contact URL:** `https://[APP_DOMAIN]/support`
- **Support Email:** `[OWNER MUST PROVIDE SUPPORT EMAIL]`

---

## 10. API Scopes Justification for App Review

- `read_products` & `write_products`: Required to read product image URLs, analyze image dimensions, and update product images with optimized assets.
- `read_files` & `write_files`: Required to fetch store media files from the Shopify Files library, upload optimized assets via Staged Uploads, and replace existing files with compressed WebP/AVIF equivalents.
