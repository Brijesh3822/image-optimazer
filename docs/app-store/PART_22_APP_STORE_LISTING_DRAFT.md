# Part 22 — Shopify App Store Listing Draft

## 1. Overview & Compliance Standard

This document provides the official draft listing content for the **Shopify Image Optimizer** application in accordance with the [Shopify App Store Requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements#listing-content).

> [!IMPORTANT]
> **Strict Anti-Fabrication Rule:**
> All features, formats, and benefits detailed below are verified against active code in `D:\project\image-optimazer`. No fabricated metrics, artificial speed scores, simulated customer testimonials, or fake endorsements are included.

---

## 2. App Name & Tagline

Shopify guidelines require the app name to be under 30 characters, unique, and forbid using "Shopify" as the primary brand word.

### Recommended Name Candidates:
1. **OptiPixel: Image Optimizer** *(29 characters — Recommended)*: Clear, professional, keyword-focused.
2. **PixCompress: WebP & AVIF** *(24 characters)*: Highlights modern next-gen format support.
3. **FastMedia: Image Compression** *(29 characters)*: Emphasizes media weight and store speed.

*(Current internal repository configuration:* `Image Optimizer` in `shopify.app.toml`*).*

### Tagline (Short Description):
*Limit: Under 100 characters.*
> **"Compress images to WebP & AVIF, save storage, and automate catalog image optimization."**  
*(90 characters)*

---

## 3. App Summary

*Limit: Under 250 characters.*
> **"Speed up your store by compressing product images and Shopify Files into WebP and AVIF formats. Features background bulk optimization, storage savings analytics, non-destructive replacement, and auto-optimization on new product uploads."**  
*(241 characters)*

---

## 4. Key Highlights (App Store Bullet Points)

- **Next-Gen WebP & AVIF Compression:** Convert heavy JPEG and PNG assets to modern WebP and AVIF formats supported by modern browsers.
- **Bulk Queue Processing:** Optimize catalog images with one click; reliable worker queue with automatic recovery and retry logic.
- **Shopify Files & Media Integration:** Directly optimize store media assets and product photography via Shopify Admin GraphQL.
- **Automated Background Optimization:** Automatically queue and compress newly published product images as they are added (Pro & Growth).
- **Interactive Before / After Preview:** Inspect visual fidelity with a split-screen slider before replacing any store images.
- **Non-Destructive Size Guard:** Smart skip logic preserves the original asset if the compressed output is ever larger than the original.
- **Transparent Storage Analytics:** Monitor saved megabytes, compression ratios, and format adoption across your catalog.

---

## 5. Detailed App Description

### Accelerate Storefront Media Without Sacrificing Visual Quality

High-resolution photography is essential for customer trust and conversion, but oversized images increase page weight, extend load times, and impact search engine rankings.

**OptiPixel: Image Optimizer** provides Shopify merchants with automated, visually lossless image compression. Built natively for Shopify using App Bridge v4 and the Admin GraphQL API, the app converts uncompressed catalog images and Shopify Files to lightweight WebP and AVIF formats.

---

### How It Works

1. **Catalog Synchronization:** With one click, the app queries your Shopify store catalog and media files, cataloging current dimensions, byte sizes, and formats.
2. **Preset Configuration:** Choose your target format (WebP or AVIF) and compression quality (default 80%, configurable from 60% to 90%).
3. **Visual Inspection:** Use the interactive Before/After comparison slider to verify image clarity and sharpness before applying changes.
4. **Bulk Background Optimization:** Trigger queue processing for selected images or your entire catalog. The background worker compresses images asynchronously without freezing your browser.
5. **Set-and-Forget Automation:** Enable automatic optimization (Pro/Growth) to compress incoming product images the moment they are created or updated.

---

### Safety-First Engineering

- **Larger File Guard:** If compressed output is not smaller than the original image, replacement is skipped and the original is retained.
- **Bounded Error Retries:** If an image download encounters a network error, the queue safely retries up to 3 times before marking the job failed, preventing infinite worker loops.
- **Non-Destructive Staging:** Compressed assets are uploaded directly via Shopify Staged Uploads, verified for readiness, and linked with zero broken image links.
- **Multi-Tenant Shop Isolation:** Merchant catalog data and job queues are strictly isolated by shop domain in our database.

---

## 6. Supported Image Formats & Options

Verified directly against [`app/services/imageOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts):

| Format | Input Supported | Output Compression | Notes |
| :--- | :---: | :---: | :--- |
| **JPEG / JPG** | **YES** | **YES** | Standard photographic format; compressed with mozjpeg/Sharp presets. |
| **PNG** | **YES** | **YES** | Supports alpha transparency; converts to WebP/AVIF while preserving transparency. |
| **WebP** | **YES** | **YES** | Modern standard format supported by 97%+ of web browsers. |
| **AVIF** | **YES** | **YES** | Next-gen high-efficiency format (Available on Pro & Growth plans). |
| **GIF / SVG** | Skipped | Skipped | Vector and animated assets are skipped safely to avoid frame degradation. |

---

## 7. Merchant Onboarding Instructions

1. **Install App:** Install the app from the Shopify App Store and grant requested permissions on the OAuth screen.
2. **Initial Sync:** In the Overview dashboard, click **"Sync Products"** to load your store's existing product photography.
3. **Review Settings:** Navigate to **Settings** to select your preferred output format (WebP default) and quality preset.
4. **Test Run:** Select a single image row and click **"Optimize"**. Open the **"Preview"** modal to inspect the before/after result.
5. **Bulk Optimize:** Select multiple items and click **"Bulk Optimize Selected"** to process your catalog in the background.

---

## 8. Permissions & API Scopes Justification

| Scope Requested | Technical Justification for Shopify App Review |
| :--- | :--- |
| `read_products` | Required to query product images, titles, and media associations from the merchant's catalog. |
| `write_products` | Required to update product image references after optimized assets have been prepared and uploaded. |
| `read_files` | Required to inspect assets stored in the Shopify Files library (`files` GraphQL query). |
| `write_files` | Required to generate signed upload targets via `stagedUploadsCreate` and update file binaries. |

*Note: The app does NOT request customer data, financial records, orders, or checkout access.*

---

## 9. Merchant Data & Privacy Handling

- **Zero Customer PII:** The app does not collect, store, or process shopper personal data, customer names, emails, addresses, or order information.
- **Catalog Metadata Retention:** The app stores only non-PII technical metadata: product IDs, image URLs, original file sizes, optimized file sizes, and optimization status.
- **GDPR Compliance:** Three mandatory privacy webhook endpoints are implemented:
  - `POST /webhooks/customers/data_request` (Confirms zero customer PII held)
  - `POST /webhooks/customers/redact` (Confirms zero customer PII held)
  - `POST /webhooks/shop/redact` (Cascades deletion of merchant settings, subscriptions, and job history 48 hours post-uninstall)
- **App Uninstallation:** Receiving `app/uninstalled` immediately disables the shop record, cancels active subscriptions, and terminates pending jobs.

---

## 10. Pricing Plans Draft

| Plan Tier | Price | Monthly Image Limit | Core Features |
| :--- | :---: | :---: | :--- |
| **Free** | **$0.00** / mo | 100 images / month | WebP compression, manual and bulk optimization, Shopify Files support, standard processing queue. |
| **Pro** | **$9.99** / mo | 1,000 images / month | Next-gen AVIF & WebP, automatic background optimization on new uploads, storage analytics, priority worker queue. |
| **Growth** | **$29.99** / mo | 5,000 images / month | Next-gen AVIF & WebP, real-time auto optimization, uncapped bulk queueing capacity, highest priority queue, full historical reports. |

*Billing model uses official Shopify GraphQL `appSubscriptionCreate` recurring charges.*

---

## 11. Frequently Asked Questions (FAQ)

**Q: Will optimizing images harm visual quality?**  
A: No. The optimizer uses visually lossless compression algorithms (80% quality preset) that strip unnecessary EXIF metadata and optimize encoding without introducing visible compression artifacts. You can preview results before optimizing.

**Q: What happens if an optimized image is larger than the original?**  
A: Our smart size guard detects when a compressed output is larger than the original file, skips replacement, and keeps your original image.

**Q: Can I re-optimize an image if I change my quality settings?**  
A: Yes. Any completed image can be re-optimized with new format or quality settings directly from the image table.

**Q: Do unused monthly optimization credits roll over?**  
A: No. Monthly optimization quotas reset at the beginning of each 30-day billing period.

**Q: How do I cancel or uninstall?**  
A: You can downgrade to the Free plan at any time in the Billing tab, or uninstall the app from Shopify Admin > Settings > Apps and sales channels. Shopify automatically terminates billing upon uninstallation.

---

## 12. Support & Merchant Contact Information

- **Support Portal:** `https://[APP_DOMAIN]/support`
- **Privacy Policy:** `https://[APP_DOMAIN]/privacy`
- **Terms of Service:** `https://[APP_DOMAIN]/terms`
- **Support Desk Email:** `[OWNER MUST PROVIDE SUPPORT EMAIL]` *(e.g., support@yourbrand.com)*
- **Legal Entity:** `[OWNER MUST PROVIDE BUSINESS LEGAL NAME]`
- **Business Address:** `[OWNER MUST PROVIDE BUSINESS ADDRESS]`
