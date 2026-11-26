# Part 22 — App Store Asset & Screenshot Checklist

## 1. Overview & Shopify Guidelines

This checklist specifies the exact visual assets, dimensions, resolutions, and capture instructions required for submission to the **Shopify App Store** in accordance with the [Shopify App Store Listing Asset Guidelines](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements#app-listing-assets).

> [!IMPORTANT]
> **Authenticity Standard:**
> - Screenshots must capture the genuine, running application loaded inside the Shopify Admin embedded frame.
> - Do not submit static Figma mockups, wireframes, or non-functional placeholder illustrations.
> - Do not include AI-generated alt text claims or unverified features.

---

## 2. App Icon Specifications

| Requirement | Shopify Standard | App Implementation Specification | Status |
| :--- | :--- | :--- | :---: |
| **Dimensions** | 1200 x 1200 px (1:1 aspect ratio) | 1200 x 1200 px | `[ ] DESIGN PENDING` |
| **File Format** | 24-bit PNG (no outer transparency) | PNG | `[ ] DESIGN PENDING` |
| **Color Profile** | sRGB | sRGB standard web profile | `[ ] DESIGN PENDING` |
| **Safe Zone** | Center 900 x 900 px circle | Keep core icon motif centered | `[ ] DESIGN PENDING` |
| **Corner Radius** | **Square (0px border radius)** | Do NOT pre-round corners (Shopify applies a 20% curve automatically) | `[ ] COMPLIANT RULE` |
| **Branding Rule** | No Shopify logos, shopping bags, or words | Geometric aperture + compression speed spark | `[ ] COMPLIANT RULE` |

---

## 3. Brand Identity & Visual Tokens

The user interface follows a modern, cohesive design system built for Shopify App Bridge v4:

- **Primary Brand Color:** `#2563eb` (Modern Royal Blue / Indigo accent)
- **Secondary Accent:** `#10b981` (Emerald green for compression success & byte savings)
- **Warning Color:** `#f59e0b` (Amber for approaching monthly credit limit)
- **Error / Danger:** `#ef4444` (Rose red for failed jobs)
- **Canvas Background:** `#f8fafc` (Slate-50 light background)
- **Card Background:** `#ffffff` (Pure white container with `#e2e8f0` border)
- **Typography:** System UI Font Stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`) matching native Shopify Polaris typography.

---

## 4. Screenshot Storyboard & Capture Instructions

Shopify requires **minimum 3, recommended 5–6 high-resolution screenshots**.
- **Recommended Dimensions:** **1600 x 1000 px** (16:10 aspect ratio) or **1280 x 800 px**.
- **Browser State:** Desktop Google Chrome on 100% zoom, high-DPI display, embedded inside Shopify Admin.

---

### Screenshot 1: Main Merchant Dashboard & Metric Overview
- **Route / Component:** [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx) (Overview Tab)
- **Visible Content:**
  - 4 primary metric cards: Total Images Scanned, Total Storage Saved (MB), Average Compression (-64%), Monthly Usage Credits (`99 / 100 Free`).
  - Catalog image table with product thumbnails, dimensions, format badges (`WEBP`, `JPEG`), and status tags.
  - Action buttons: "Sync Products" and "Bulk Optimize".
- **Overlay Headline Banner:**
  *"Instant Storefront Health: Track Catalog Weight & Savings Across Your Products"*
- **Capture Instructions:**
  1. Open app inside Shopify Admin on a store populated with at least 10 products.
  2. Optimize 2–3 images so metrics and progress bars show real non-zero values.
  3. Capture the full browser viewport at 1600x1000px.

---

### Screenshot 2: Shopify Files & Media Management Grid
- **Route / Component:** `ShopifyFilesGrid.tsx` (Shopify Files Tab)
- **Visible Content:**
  - Grid of store assets with multi-select checkboxes.
  - File dimension badges, byte weights, and original format tags.
  - Floating bulk action bar: "Bulk Optimize Selected (5)".
- **Overlay Headline Banner:**
  *"Comprehensive Media Management: Select & Compress Shopify Files in Bulk"*
- **Capture Instructions:**
  1. Click the **"Shopify Files"** tab.
  2. Check the checkboxes for 4–5 sample files.
  3. Ensure the bulk action bar is visible at the bottom or top of the grid.
  4. Capture at 1600x1000px.

---

### Screenshot 3: Interactive Before / After Visual Comparison
- **Route / Component:** `OptimizationPreviewModal.tsx` open over the image browser
- **Visible Content:**
  - Modal dialog (`role="dialog"`) with split comparison slider centered across a high-resolution product photo.
  - Left pane: Original JPEG/PNG (e.g., 1.4 MB). Right pane: Compressed WebP (e.g., 420 KB).
  - Prominent badge: `"-70% Storage Saved (Visually Lossless)"`.
  - Dimensions preserved: e.g., `1200 x 800 px`.
- **Overlay Headline Banner:**
  *"Visually Lossless Fidelity: Compare Side-by-Side Quality Before Replacing Images"*
- **Capture Instructions:**
  1. In the image table, click **"Preview"** on an optimized image row.
  2. Drag the slider to approximately 50% across the image.
  3. Capture the active modal dialog with blurred background backdrop.

---

### Screenshot 4: Bulk Background Optimization Queue in Action
- **Route / Component:** `BulkOptimizationModal.tsx`
- **Visible Content:**
  - Modal showing active batch progress: e.g., `"Processing 12 of 20 images (60%)"`.
  - Active animated progress bar.
  - Itemized queue list with status transitions: `COMPLETED`, `PROCESSING`, `PENDING`.
  - Cancel and Close controls.
- **Overlay Headline Banner:**
  *"Automated Queue Engine: Process Hundreds of Catalog Images in the Background"*
- **Capture Instructions:**
  1. Select 10 images and click **"Bulk Optimize Selected"**.
  2. Click **"Start Optimization"**.
  3. Capture screenshot mid-batch while the progress bar is active and animated.

---

### Screenshot 5: Storage Savings & Bandwidth Analytics
- **Route / Component:** `AnalyticsDashboard.tsx` (Analytics Tab)
- **Visible Content:**
  - Storage savings chart (saved megabytes over time).
  - Format adoption distribution: WebP vs AVIF vs Legacy JPEG/PNG.
  - 30-day activity summary and compression efficiency breakdown.
- **Overlay Headline Banner:**
  *"Performance Analytics: Monitor Bandwidth Savings & Next-Gen Format Adoption"*
- **Capture Instructions:**
  1. Navigate to the **"Analytics"** tab.
  2. Select Date Range: "Last 30 Days".
  3. Ensure all chart bars and format breakdown percentages render cleanly.

---

### Screenshot 6: Quality Presets & Automation Settings
- **Route / Component:** `OptimizationSettingsCard.tsx` (Settings Tab)
- **Visible Content:**
  - Automatic background optimization toggle (`ON`).
  - Output format radio selector: Modern WebP vs Next-Gen AVIF.
  - Compression quality slider (Balanced 80%).
  - Safety toggle: "Skip if compressed file is larger than original" (`ON`).
- **Overlay Headline Banner:**
  *"Set & Forget Automation: Automatically Compress New Product Uploads"*
- **Capture Instructions:**
  1. Navigate to the **"Settings"** tab.
  2. Toggle Automatic Optimization to `ON` and set Format to `WebP`.
  3. Capture the full configuration card.

---

## 5. App Review Walkthrough Screencast (2–3 Minutes)

Shopify App Review requires a clear video walkthrough URL (e.g. unlisted YouTube or Loom video):

| Time | Step | Action & Narration |
| :---: | :--- | :--- |
| **0:00 – 0:30** | **Installation & OAuth** | Click Install in Shopify Admin. Show OAuth permissions screen requesting `read_products`, `write_products`, `read_files`, `write_files`. Approve installation and show clean redirect into embedded App Bridge dashboard. |
| **0:30 – 1:00** | **Catalog Sync & Overview** | Click "Sync Products". Show table populating with product photography. Open the Before/After Preview modal on a sample product. Demonstrate interactive slider showing zero visual degradation. |
| **1:00 – 1:40** | **Bulk Queue Processing** | Select 5 images with checkboxes. Click "Bulk Optimize Selected". Watch the real-time background queue transition items from Pending to Processing to Completed. |
| **1:40 – 2:10** | **Settings & Automation** | Open Settings. Show format selector (WebP/AVIF), quality presets, and the "Skip larger files" safety switch. Explain automated compression on `products/create` webhooks. |
| **2:10 – 2:40** | **Billing & Plan Upgrade** | Open Billing tab. Show Free tier credits (100 images). Click "Upgrade to Pro". Show Shopify's official test charge confirmation screen (`test: true`). Approve test charge and show immediate tier activation. |
| **2:40 – 3:00** | **Compliance & Help** | Open Help modal. Demonstrate public `/support`, `/privacy`, and `/terms` links. Conclude walkthrough. |

---

## 6. Asset Production Checklist Sign-off

| Asset | Target File | Dimensions | Status |
| :--- | :--- | :---: | :---: |
| App Icon | `app-icon.png` | 1200 x 1200 px | `[ ] PENDING DESIGN` |
| Screenshot 1: Dashboard Overview | `screenshot-1-dashboard.png` | 1600 x 1000 px | `[ ] PENDING CAPTURE` |
| Screenshot 2: Media Files Grid | `screenshot-2-files-grid.png` | 1600 x 1000 px | `[ ] PENDING CAPTURE` |
| Screenshot 3: Before/After Slider | `screenshot-3-preview-modal.png` | 1600 x 1000 px | `[ ] PENDING CAPTURE` |
| Screenshot 4: Bulk Queue Progress | `screenshot-4-bulk-queue.png` | 1600 x 1000 px | `[ ] PENDING CAPTURE` |
| Screenshot 5: Storage Analytics | `screenshot-5-analytics.png` | 1600 x 1000 px | `[ ] PENDING CAPTURE` |
| Screenshot 6: Settings & Presets | `screenshot-6-settings.png` | 1600 x 1000 px | `[ ] PENDING CAPTURE` |
| Review Screencast Video | `demo-walkthrough.mp4` / Loom URL | 1080p, 2–3 min | `[ ] PENDING RECORDING` |
