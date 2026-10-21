# Shopify App Store Visual Asset & Media Plan

**Project:** Shopify Image Optimizer  
**Compliance Standard:** [Shopify App Store Asset Guidelines](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements#app-listing-assets)  
**Date:** October 21, 2026  
**Auditor:** Antigravity Engineering  
**Status:** BLUEPRINT READY FOR DESIGN & RECORDING

---

## 1. App Icon Specifications

| Property | Requirement | Compliance Target |
| :--- | :--- | :--- |
| **Dimensions** | 1200 x 1200 px | 1200 x 1200 px square PNG |
| **Format** | PNG (recommended) or JPG | 24-bit PNG with no transparency on the outer canvas |
| **Safe Area** | Keep key focal elements within central 900 x 900 px circle | Centered modern gradient icon: stylized image aperture + compression spark |
| **Corner Radius** | Square | Do NOT apply corner rounding; Shopify applies an automatic 20% border radius |
| **Branding Rules** | No Shopify logos, shopping bags, or text | Clean geometric motif symbolizing image clarity and lightning speed |

---

## 2. Listing Screenshots Blueprint

Shopify mandates a minimum of **3 screenshots** (recommended 5–6) demonstrating real functionality.  
- **Dimensions:** **1600 x 1000 px** (16:10 aspect ratio) or **1280 x 800 px**.  
- **Format:** High-resolution PNG or JPG.  
- **Visual Style:** Real app user interface within desktop viewport, framed with subtle branded headline banners.

### Screenshot 1: Storefront Image Health & Metric Overview
- **View:** Main Overview tab in [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx)
- **Highlighted Elements:**
  - Dynamic SEO Health Score (e.g., 85/100)
  - Key metric cards: Total Images Scanned, Total Space Saved (MB), Compression Ratio
  - Fast-action buttons: "Scan Store Media", "Bulk Optimize All"
- **Top Banner Headline:** *"Instant Storefront Health: Track Catalog Image Weight & Optimization Opportunities"*

### Screenshot 2: Shopify Files & Media Grid
- **View:** Shopify Files tab with responsive image cards
- **Highlighted Elements:**
  - Multi-image selection checkboxes
  - Format badges (JPEG, PNG, WebP, AVIF)
  - Real-time file dimensions and byte weight display
  - "Optimize Selected" bulk action bar
- **Top Banner Headline:** *"Comprehensive Media Management: Select & Compress Shopify Files in Bulk"*

### Screenshot 3: Interactive Before / After Quality Inspection
- **View:** `OptimizationPreviewModal.tsx` open over the image browser
- **Highlighted Elements:**
  - Interactive split-screen slider comparing Original vs WebP/AVIF
  - Real-time compression percentage badge (-68% savings)
  - Side-by-side zoom showing zero visible quality degradation
- **Top Banner Headline:** *"Visually Lossless Compression: Inspect Pixel Clarity Before Replacing Assets"*

### Screenshot 4: Transparent Savings History & Audit Log
- **View:** Optimization History tab with `OptimizationHistoryTable.tsx`
- **Highlighted Elements:**
  - Chronological audit table: Timestamp, File Name, Original Size, Compressed Size, Bytes Saved
  - Filter by status: Completed, Skipped, Processing
- **Top Banner Headline:** *"Complete Audit Trail: Track Every Kilobyte Saved Across Your Catalog"*

### Screenshot 5: Deep Analytics & Storage Breakdown
- **View:** Analytics tab with `AnalyticsDashboard.tsx`
- **Highlighted Elements:**
  - Cumulative bandwidth and storage savings charts
  - Format distribution breakdown (AVIF vs WebP vs Legacy)
  - 30-day optimization activity timeline
- **Top Banner Headline:** *"Performance Analytics: Visual Metrics on Bandwidth Saved & Format Adoption"*

### Screenshot 6: Automated Workflows & Quality Presets
- **View:** Settings tab with `OptimizationSettingsCard.tsx`
- **Highlighted Elements:**
  - Automatic background optimization toggle
  - Output format selector (WebP / AVIF)
  - Compression quality slider (Balanced 80%, Maximum 70%, High Quality 85%)
  - Skip larger files safety switch
- **Top Banner Headline:** *"Set & Forget Automation: Compress New Product Uploads in the Background"*

---

## 3. Demo Store Blueprint

Shopify App Review requires a functioning demo store or test environment:
1. **Store Catalog:** Minimum 15–20 sample products across multiple categories (e.g. Apparel, Electronics, Home Decor) with diverse image types (high-res photography, transparent PNG logos, square catalog shots).
2. **Shopify Files Assets:** 10–15 promotional banners and theme assets in Shopify Admin > Files.
3. **Pre-Optimized Samples:** Several products pre-optimized to showcase the History and Analytics tabs on first launch.

---

## 4. App Review Screencast Script (2–3 Minutes)

Shopify App Review requires a video walkthrough demonstrating OAuth installation, core workflows, and billing:

| Timestamp | Screen | Voiceover / Narrative Action |
| :--- | :--- | :--- |
| **0:00 – 0:30** | Shopify Admin > App Store | Click "Install App", show OAuth permissions screen (`read_products`, `write_products`, `read_files`, `write_files`), approve installation, and show seamless redirect into embedded App Bridge dashboard. |
| **0:30 – 1:00** | Overview & Shopify Files Grid | Tour the Image Health score. Navigate to Shopify Files. Filter uncompressed JPEG/PNG assets. Select 3 product images and open the Before/After Preview Modal to demonstrate visual fidelity. |
| **1:00 – 1:40** | Bulk Background Optimization | Click "Optimize Selected". Show real-time background queue updating progress. Navigate to History tab to verify completed records and saved bytes. |
| **1:40 – 2:10** | Settings & Automation | Navigate to Settings. Enable "Automatic Optimization" and demonstrate format selection (WebP/AVIF). Highlight the "Skip Larger Files" safety guard. |
| **2:10 – 2:40** | Billing & Plan Upgrade | Navigate to Billing tab. Explain the Free tier limits (100 images). Click "Upgrade to Pro" to trigger Shopify's official GraphQL `appSubscriptionCreate` confirmation screen. Show test charge confirmation and immediate tier activation. |
| **2:40 – 3:00** | Support & Help | Open Help modal and demonstrate public `/privacy`, `/terms`, and `/support` links. Conclude walkthrough. |
