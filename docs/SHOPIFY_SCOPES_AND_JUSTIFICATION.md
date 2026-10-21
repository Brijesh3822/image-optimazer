# Shopify API Scopes & Access Justification

**Project:** Shopify Image Optimizer  
**Configuration File:** [`shopify.app.toml`](file:///d:/project/image-optimazer/shopify.app.toml) (`scopes = "read_products,write_products,read_files,write_files"`)  
**Server Reference:** [`app/shopify.server.ts`](file:///d:/project/image-optimazer/app/shopify.server.ts)  
**Date:** October 21, 2026  
**Auditor:** Antigravity Engineering  
**Status:** **MINIMAL & FULLY JUSTIFIED (100% Essential)**

---

## 1. Overview of Requested Scopes

Shopify App Review enforces the principle of least privilege. Apps must request only the permissions strictly required to perform their core merchant-facing functions.

The **Image Optimizer** app requests exactly four (4) access scopes. It does not request customer, order, financial, theme, or marketing scopes.

---

## 2. Scope Justification Matrix

| Scope | Essential? | Purpose & Code Usage | Merchant Benefit | Verification Status |
| :--- | :--- | :--- | :--- | :--- |
| **`read_products`** | **YES** | Used in [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx#L97) and [`app/routes/api.sync-products.ts`](file:///d:/project/image-optimazer/app/routes/api.sync-products.ts) via GraphQL query `products(first: $first)` to index product catalog images, image IDs, and source URLs. | Allows the merchant to view catalog images, inspect file weights, and calculate their store's Image Health score. | **VERIFIED PASS** |
| **`write_products`** | **YES** | Used in [`app/services/imageOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/imageOptimizer.server.ts) and [`app/routes/api.optimize-image.ts`](file:///d:/project/image-optimazer/app/routes/api.optimize-image.ts) to update product media with compressed WebP/AVIF versions. | Enables automated and manual replacement of oversized product images with optimized assets directly in the merchant's catalog. | **VERIFIED PASS** |
| **`read_files`** | **YES** | Used in [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts#L47) via GraphQL query `files(first: $first, query: $query)` to browse store media banners, logos, and theme files stored in Shopify Files. | Allows merchants to manage and optimize non-product store assets, hero banners, and promotional media. | **VERIFIED PASS** |
| **`write_files`** | **YES** | Used in [`app/services/shopifyFileOptimizer.server.ts`](file:///d:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts#L360-L420) for GraphQL mutations `stagedUploadsCreate` and `fileUpdate` to push optimized image buffers to Shopify CDN. | Essential for in-place replacement of media files without breaking existing theme links or storefront image URLs. | **VERIFIED PASS** |

---

## 3. Audit for Unnecessary Scopes

An inspection of the codebase verified that:
- **No Customer Scopes (`read_customers`, `write_customers`):** The app never queries customer data, ensuring strict privacy compliance.
- **No Order Scopes (`read_orders`, `write_orders`):** The app does not process orders or sales records.
- **No Theme Scopes (`read_themes`, `write_themes`):** The app does not alter liquid code or theme templates, avoiding theme corruption risks.
- **No Marketing Scopes:** The app does not send marketing campaigns or inject tracking scripts.

**Conclusion:** All four requested scopes are strictly necessary for the application's core functionality, with zero extraneous privileges requested.
