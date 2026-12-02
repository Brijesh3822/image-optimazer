# Part 41 — UI/UX Polish, Dashboard Consistency & Shopify App Quality Report

**Project:** Shopify Image Optimizer  
**Workspace:** `D:\project\image-optimazer`  
**Branch:** `develop`  
**Date:** December 1, 2026

---

## Final Status

**`PASS — UI improvements completed and verified`**

All Part 41 UI/UX audit remediations, design-system standardizations, accessibility improvements, responsive fixes, embedded navigation cleanups, and automated verification suites completed cleanly after the final code edit. Live embedded Shopify Admin runtime rendering and interactive browser screenshots were not run in this CLI environment and are separated explicitly under **Unverified Shopify behavior** below.

---

## Verification Evidence Separation

### Verified Automated Results (Executed After Final Edit)

| Check / Command | Exit Code | Result Summary |
| --- | --- | --- |
| `npm run typecheck` (`react-router typegen && tsc --noEmit`) | `0` | Clean TypeScript validation across `app/` and `scripts/` |
| `npm run lint` (`eslint --ignore-path .gitignore --cache ...`) | `0` | Zero ESLint errors or warnings |
| `npx --no-install prisma validate` | `0` | Prisma schema validated cleanly |
| `npm run build` (`react-router build && npm run build:worker`) | `0` | Client bundle (`391 modules`), SSR bundle (`90 modules`), and worker built |
| `npm run build:worker` | `0` | Worker bundle `build/worker/optimization.worker.mjs` (`449.1kb`) |
| `npx tsx scripts/test-part40-shopify-reliability.ts` | `0` | `9` suites passed (throttling, pagination, catalog, webhooks, worker) |
| `npx tsx scripts/test-part39-worker.ts` | `0` | `37 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part38-backend-remediation.ts` | `0` | `44 PASSED, 0 FAILED` |
| `npx tsx scripts/test-optimizer.ts` | `0` | `43 PASSED, 0 FAILED` |

### Mocked Verification (Executed After Final Edit)

| Check / Command | Exit Code | Mock Scope & Assertions |
| --- | --- | --- |
| `npx tsx scripts/test-part41-ui-polish.ts` | `0` | `13/13` SSR (`renderToStaticMarkup`) + static invariant checks using mocked `ShopifyFile[]`, `MonthlyUsageInfo`, `AnalyticsResponse`, `HistoryRecord[]`, and loopback DB guard (`127.0.0.1:1/mock_db`) |

### Manual Verification

- None performed interactively in a desktop/mobile viewport browser or live Shopify Admin session during Part 41 (this environment runs CLI/SSR verification without opening a live Shopify Admin dev store).

### Unverified Shopify Behavior

- Live Shopify Admin embedded iframe host behavior (`@shopify/app-bridge-react` initialization, `<s-app-nav>` menu hydration inside Shopify Admin chrome, App Bridge toast/redirect interactions).
- Live visual inspection of browser layouts across large desktop (`1560px+`), tablet, and mobile viewports (CSS rules, grid `minmax` sizing, `.s-table-container`, and `.app-container` were verified by code inspection and SSR class/markup tests rather than rendered pixel screenshots).
- Live interactive range scrubbing in `OptimizationPreviewModal`, client-side polling transitions inside `BulkOptimizationModal`, and live Shopify Billing confirmation redirects in `BillingCard`.
- Note: Part 41 deliberately preserved backend API contracts, database schema, `.env`, Shopify scopes, and deployment state unchanged.

---

## 1. Executive Summary

Part 41 audited the existing Shopify Image Optimizer frontend (`app/styles/theme.css`, `app/routes/app.tsx`, `app/routes/app._index.tsx`, layout chrome, shared primitives, feature cards/tables, and secondary modals) and elevated visual polish, interaction clarity, accessibility, and Shopify App Store quality without rebuilding the app or altering backend business logic.

Key outcomes:
- Established consistent visual hierarchy around **`.app-container`** (`width: 92%; max-width: 1560px; margin: 0 auto;`), **Indigo (`#4f46e5`)** for primary brand/CTA actions, and **Emerald (`#047857`)** strictly for verified savings/safety states and current-plan indicators.
- Eliminated the dead template navigation item (`"Additional page"`) from embedded `<s-app-nav>` and replaced the non-functional notification bell in `Header.tsx` with an interactive Queue & Usage Status popover.
- Corrected a dashboard KPI undercounting edge case when database records exceeded the `500`-row UI table window (`extraDbCompleted`, `extraDbSavedBytes`), clamped percentage savings/rates cleanly (`Math.min(100, ...)`), and wired History `"Retry"` actions directly to focus/filter the target file in the `Files` view via `focusFileId`.
- Added a **pre-flight confirmation phase (`"confirm"`)** to `BulkOptimizationModal` so merchants review selected images and compression settings (`format`, `quality`, `width`/dimensions guardrails) before initiating background jobs, upgraded `OptimizationPreviewModal` with an **Interactive Comparison Slider** (`clipPath` + range scrubber), **Side-by-Side** toggle, and neutral **`.s-checkerboard`** transparency surface, and added **Grid / Table** switching plus **24-per-page shared pagination** to `ShopifyFilesGrid`.
- Standardized all modals onto the upgraded accessible `Modal` / `ConfirmationDialog` primitive (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape` dismissal) and verified all UI and backend regression checks cleanly.

---

## 2. UI Audit Findings

Auditing the full frontend surfaced the following concrete defects:

1. **Inconsistent Primary Brand & Button Tokens:** `Button.tsx` (`variant="primary"`) and `ProgressBar.tsx` (`variant="primary"`) used Emerald `#047857` while hero/sidebar/active navigation surfaces used Indigo `#4f46e5`, diluting visual hierarchy between primary actions and success metrics.
2. **Template Navigation Artifact:** `app/routes/app.tsx` still rendered `<s-link href="/app/additional">Additional page</s-link>` inside `<s-app-nav>`.
3. **Non-Functional Topbar Control:** `Header.tsx` rendered a notification bell icon button with a static red dot that performed no action on click and had no keyboard/ARIA menu state.
4. **DOM Scalability & Redundant Controls in Files Browser:** `ShopifyFilesGrid.tsx` rendered up to 1,000 Shopify file cards simultaneously into the DOM without pagination or a compact Table view option, duplicated `"Select All"` controls, and labeled unoptimized catalog images with `"Pending"` alongside actively queued jobs.
5. **Immediate Bulk Execution Without Pre-Flight Confirmation:** Opening `BulkOptimizationModal.tsx` triggered `POST /api/optimization/bulk` immediately in `useEffect`, leaving merchants no opportunity to inspect selected images, target format/quality/resize settings, or cancel before queueing jobs.
6. **Comparison Modal Surface & Mobile Sizing:** `OptimizationPreviewModal.tsx` lacked an interactive split slider, lacked a checkerboard transparency backdrop for PNG/WebP alpha inspection, and risked tight horizontal grids on narrow mobile screens.
7. **Dead-End History Retry & Dashboard KPI Window Mismatch:** Clicking `"Retry"` in `OptimizationHistoryTable.tsx` switched to the `FILES` tab without identifying the failed file (`focusFileId`), while `app._index.tsx` combined KPI stats inaccurately when total database optimizations exceeded the `take: 500` query limit.
8. **Duplicate Modal Chrome & Stale Client Sync:** `DateRangeSelector`, `HelpModal`, `EditAltTextModal`, `ImageSeoDetailsModal`, `OptimizationDetailsModal`, and `BillingCard`'s inline cancel prompt duplicated modal containers without consistent `Escape` dismissal or `aria-labelledby` attributes; `BillingCard` and `OptimizationSettingsCard` did not sync local state when parent loader props revalidated; `AnalyticsDashboard` used `minmax(320px/340px)` grid tracks capable of horizontal overflow on narrow mobile viewports.

---

## 3. Design System Improvements

- **Layout Container (`app/styles/theme.css`):** Added `.app-container` (`width: 92%; max-width: 1560px; margin: 0 auto;`) plus `.s-card-interactive`, `.s-checkerboard` (light checkerboard pattern for transparent PNG/WebP asset inspection), and `.sr-only` accessibility utilities.
- **Color & Action Semantics (`Button.tsx`, `ProgressBar.tsx`, `StatusBadge.tsx`):**
  - Standardized `Button` `variant="primary"` to Indigo `#4f46e5`, introduced `variant="success"` (`#047857`) for explicit safe-confirm states, enforced `type="button"` default, and marked spinner graphics `aria-hidden="true"`.
  - Updated `ProgressBar` `variant="primary"` to Indigo `#4f46e5` to distinguish progress from completed success (`#10b981`/`#047857`).
  - Added distinct `UNOPTIMIZED` (`"Not Optimized"`, neutral slate) state in `StatusBadge.tsx` separate from `PENDING` (amber queued) and `PROCESSING` (Indigo animated spinner).
- **Reusable Modals & Pagination (`Modal.tsx`, `Pagination.tsx`):**
  - Upgraded `Modal.tsx` to support `eyebrow`, `headerVariant: "light" | "dark"`, `preventClose`, `bodyBackground`, `aria-labelledby` via `useId()`, `Escape` key closing, optional `children`, and exported `ConfirmationDialog`.
  - Created `app/components/ui/Pagination.tsx` providing shared accessible pagination (`<nav aria-label="Pagination">`, `aria-current="page"`) with smart ellipsis compression above 7 pages.

---

## 4. Dashboard Improvements

- **Container & Navigation (`app._index.tsx`, `Header.tsx`, `Sidebar.tsx`):**
  - Switched `<main>` layout container to `.app-container`.
  - Converted Hero/Quick-Action tiles in `app._index.tsx` from `<div role="button">` to semantic `<button type="button" className="s-card-interactive">`.
  - Replaced the static notification bell in `Header.tsx` with an interactive Queue & Store Status popover (`aria-expanded`, `Escape`/outside-click dismissal, conditional alert badge only when queued/failed jobs exist or monthly quota >= 80%, and tab deep-link buttons to `FILES`, `HISTORY`, `BILLING`).
  - Passed `queueStats`, `usagePercentage`, `onNavigateTab`, `onSync`, and `syncing` into `Header`, `loading={revalidator.state === "loading"}` to `MetricCard`s, and added a recovery `"Retry"` CTA inside loader error banners.
- **KPI Metric Integrity (`app._index.tsx`):** Reconciled aggregate totals beyond the 500-row UI slice (`extraDbCompleted`, `extraDbSavedBytes`) and clamped optimization completion percentage with `Math.min(100, ...)`.
- **Settings, Billing & Analytics Sync (`BillingCard.tsx`, `OptimizationSettingsCard.tsx`, `AnalyticsDashboard.tsx`):**
  - Added `useEffect` prop synchronization for `BillingCard` (`initialUsage`) and `OptimizationSettingsCard` (`settings`) when loader revalidation updates server data.
  - Replaced `<div role="button">` preset/format selectors in `OptimizationSettingsCard` with semantic `<button type="button" aria-pressed={...}>` aligned to Indigo `#4f46e5` while keeping `"Safety Guard: Skip Larger Files"` visually green (`#047857`).
  - Updated `AnalyticsDashboard` Recent Activity rows to reuse shared `<StatusBadge>` and lowered chart grid `minmax` minimums to `260px`.

---

## 5. Bulk Optimization & Comparison UI Improvements

- **Pre-Flight Bulk Confirmation (`BulkOptimizationModal.tsx`):**
  - Opening the modal now initializes cleanly in `phase = "confirm"` instead of immediately POSTing `/api/optimization/bulk`.
  - Displays: (1) active compression settings (`Output Format`, `Quality Level`, `Dimensions` / max width guard), (2) concise explanation of persistent background queue + skip-if-larger protection, (3) scrollable selected-images list with file names & byte sizes, and (4) explicit `"Start Optimization (N)"` primary action alongside `"Cancel"`.
  - Running/finished states preserve real backend queue counts (`completed`, `failed`, `processing`, `pending`, `cancelled`), shared `<ProgressBar>` and `<StatusBadge>`, `"Retry Failed"`, `"Cancel Pending"`, and `"Close (Run in Background)"`.
- **Before / After Comparison Upgrade (`OptimizationPreviewModal.tsx`):**
  - Added **Comparison Slider** mode (`clipPath` before/after split + accessible `<input type="range" id="preview-split-slider">` scrubber) alongside **Side-by-Side** mode (`repeat(auto-fit, minmax(240px, 1fr))`).
  - Rendered preview images over `.s-checkerboard` for accurate alpha/transparency evaluation, surfaced honest inspection text (*"Preview generated at {quality}% quality. Visually inspect edges and text details before replacing your live Shopify file."*), and preserved the Emerald/Amber skipped-if-larger notice and `write_files` permission recovery path.

---

## 6. Tables and History

- **Shopify Files Browser (`ShopifyFilesGrid.tsx`):**
  - Added **Grid / Table** view switcher (`aria-pressed`) wrapping Table mode inside `.s-table-container`.
  - Added `24`-items-per-page shared `<Pagination>` so large catalogs do not dump 1,000 cards into the DOM on initial render.
  - Mapped untouched files to `StatusBadge status="UNOPTIMIZED"` (`"Not Optimized"`) instead of `"Pending"`.
  - Removed the duplicate Select All control in favor of one accessible `"Select All Visible (N)"` bar with floating selection bar controls on mobile.
  - Separated empty-store `<EmptyState>` (`"No store images loaded yet"` with `"Sync Store Images"` action) from filter-mismatch `<EmptyState>` (`"No images match your filters"` with `"Reset Filters"` CTA).
  - Wired `focusFileId` so History `"Retry"` jumps directly to the matching image file and clears cleanly via `onClearFocusFileId`.
- **Optimization History (`OptimizationHistoryTable.tsx`, `OptimizationDetailsModal.tsx`):**
  - Wrapped table markup in `.s-table-container`, adopted shared `<Pagination>` (`10` items per page), reused shared `<EmptyState>` and `<Button>`, and migrated `OptimizationDetailsModal` onto shared `<Modal>`.

---

## 7. Responsive Improvements

- Centered dashboard layout with `.app-container` (`width: 92%; max-width: 1560px`) for comfortable margins on `1440px–1920px+` screens while keeping narrow-viewport breathing room.
- Lowered responsive CSS grid card minimums (`320px/340px` -> `260px` in `AnalyticsDashboard.tsx`, `260px` in `BillingCard.tsx`, `240px` in `OptimizationPreviewModal.tsx`, `105px` counters in `BulkOptimizationModal.tsx`) and added flex wrapping on quota progress rows and modal footers so small viewports avoid horizontal overflow.
- Added `Escape` dismissal for the mobile drawer in `Sidebar.tsx` and mobile-safe floating selection bar styling in `ShopifyFilesGrid.tsx`.

---

## 8. Accessibility

- Standardized all dialogs (`Modal`, `ConfirmationDialog`, `HelpModal`, `DateRangeSelector`, `BulkOptimizationModal`, `OptimizationPreviewModal`, `EditAltTextModal`, `ImageSeoDetailsModal`, `OptimizationDetailsModal`) with `role="dialog"`, `aria-modal="true"`, unique `aria-labelledby`, and `Escape` dismissal (when `preventClose` is false).
- Converted custom interactive `<div>` elements in dashboard quick actions and optimization presets/formats to native `<button type="button">` elements with `aria-pressed`.
- Added `aria-current="page"` on active `Sidebar` navigation buttons and active `Pagination` page buttons, `aria-expanded` on the `Header` Status popover trigger, `role="progressbar"` attributes on `BillingCard` quota bar, `aria-label` attributes on file row checkboxes, SEO score triggers, and pagination controls, plus explicit `<label>` pairing on slider range and width inputs.
- Paired status colors with explicit text labels and icons across `StatusBadge`, `BillingCard`, and `OptimizationSettingsCard` so status is never conveyed by color alone.

---

## 9. Shopify Embedded App Compatibility

- Removed the leftover Shopify CLI template `"Additional page"` link (`<s-link href="/app/additional">`) from `<s-app-nav>` in `app/routes/app.tsx`, leaving `<s-link href="/app">Image Optimizer</s-link>`.
- Preserved `@shopify/app-bridge-react` session & OAuth headers, Polaris web component `<s-app-nav>`, existing loader/API routes (`/api/optimization/bulk`, `/api/optimize-preview`, `/api/optimize-file`, `/api/billing`, `/api/settings`, `/api/analytics`, `/api/update-alt-text`, `/api/sync-products`, `/api/permissions`), and Shopify billing confirmation flow (`returnUrl` validation and external top-frame redirect).
- Avoided adding extra client-heavy bundles or conflicting fixed browser navigation bars inside Shopify Admin.

---

## 10. Files Created

- [`app/components/ui/Pagination.tsx`](file:///d:/project/image-optimazer/app/components/ui/Pagination.tsx) — Shared accessible pagination bar with smart ellipsis compression.
- [`scripts/test-part41-ui-polish.ts`](file:///d:/project/image-optimazer/scripts/test-part41-ui-polish.ts) — Isolated SSR component & static codebase verification suite (no external DB access).
- [`docs/production/PART_41_UI_UX_POLISH_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_41_UI_UX_POLISH_REPORT.md) — Part 41 audit and verification report.

---

## 11. Files Modified

- [`app/styles/theme.css`](file:///d:/project/image-optimazer/app/styles/theme.css)
- [`app/components/ui/Button.tsx`](file:///d:/project/image-optimazer/app/components/ui/Button.tsx)
- [`app/components/ui/Modal.tsx`](file:///d:/project/image-optimazer/app/components/ui/Modal.tsx)
- [`app/components/ui/StatusBadge.tsx`](file:///d:/project/image-optimazer/app/components/ui/StatusBadge.tsx)
- [`app/components/ui/ProgressBar.tsx`](file:///d:/project/image-optimazer/app/components/ui/ProgressBar.tsx)
- [`app/components/ui/DateRangeSelector.tsx`](file:///d:/project/image-optimazer/app/components/ui/DateRangeSelector.tsx)
- [`app/routes/app.tsx`](file:///d:/project/image-optimazer/app/routes/app.tsx)
- [`app/routes/app._index.tsx`](file:///d:/project/image-optimazer/app/routes/app._index.tsx)
- [`app/components/layout/Header.tsx`](file:///d:/project/image-optimazer/app/components/layout/Header.tsx)
- [`app/components/layout/Sidebar.tsx`](file:///d:/project/image-optimazer/app/components/layout/Sidebar.tsx)
- [`app/components/BillingCard.tsx`](file:///d:/project/image-optimazer/app/components/BillingCard.tsx)
- [`app/components/OptimizationSettingsCard.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationSettingsCard.tsx)
- [`app/components/AnalyticsDashboard.tsx`](file:///d:/project/image-optimazer/app/components/AnalyticsDashboard.tsx)
- [`app/components/BulkOptimizationModal.tsx`](file:///d:/project/image-optimazer/app/components/BulkOptimizationModal.tsx)
- [`app/components/OptimizationPreviewModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationPreviewModal.tsx)
- [`app/components/ShopifyFilesGrid.tsx`](file:///d:/project/image-optimazer/app/components/ShopifyFilesGrid.tsx)
- [`app/components/OptimizationHistoryTable.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationHistoryTable.tsx)
- [`app/components/HelpModal.tsx`](file:///d:/project/image-optimazer/app/components/HelpModal.tsx)
- [`app/components/EditAltTextModal.tsx`](file:///d:/project/image-optimazer/app/components/EditAltTextModal.tsx)
- [`app/components/ImageSeoDetailsModal.tsx`](file:///d:/project/image-optimazer/app/components/ImageSeoDetailsModal.tsx)
- [`app/components/OptimizationDetailsModal.tsx`](file:///d:/project/image-optimazer/app/components/OptimizationDetailsModal.tsx)

---

## 12. Tests Performed

1. **TypeScript & Route Generation:** `npm run typecheck` (`react-router typegen && tsc --noEmit`).
2. **Linting:** `npm run lint` (`eslint --ignore-path .gitignore --cache --cache-location ./node_modules/.cache/eslint .`).
3. **Prisma Schema Validation:** `npx --no-install prisma validate` (no DB writes/migrations).
4. **Production App & Worker Builds:** `npm run build` (`react-router build && npm run build:worker`) and `npm run build:worker`.
5. **Part 41 UI/UX SSR & Invariant Suite:** `npx tsx scripts/test-part41-ui-polish.ts` (`13` tests covering `Button`, `StatusBadge`, `Pagination`, `Modal`/`ConfirmationDialog`, `Header`/`Sidebar`, `MetricCard`/`EmptyState`, `BillingCard`/`OptimizationSettingsCard`, `AnalyticsDashboard`, `BulkOptimizationModal` confirm phase, `OptimizationPreviewModal` slider + checkerboard + skipped guard, `ShopifyFilesGrid` pagination/table/status/empty states, `OptimizationHistoryTable` + secondary modals, and `theme.css`/`app.tsx`/`app._index.tsx` static checks).
6. **Backend Regression Suites (Isolated/Mocked):**
   - `npx tsx scripts/test-part40-shopify-reliability.ts`
   - `npx tsx scripts/test-part39-worker.ts`
   - `npx tsx scripts/test-part38-backend-remediation.ts`
   - `npx tsx scripts/test-optimizer.ts`

---

## 13. Test Results

| Command | Exit Code | Output / Count |
| --- | --- | --- |
| `npm run typecheck` | `0` | `0` errors |
| `npm run lint` | `0` | `0` errors, `0` warnings |
| `npx --no-install prisma validate` | `0` | Schema valid |
| `npm run build` | `0` | Client (`391` modules), SSR (`90` modules), Worker (`449.1kb`) |
| `npm run build:worker` | `0` | `build/worker/optimization.worker.mjs` (`449.1kb`) |
| `npx tsx scripts/test-part41-ui-polish.ts` | `0` | `ALL PART 41 UI POLISH CHECKS PASSED (13/13)` |
| `npx tsx scripts/test-part40-shopify-reliability.ts` | `0` | `ALL PART 40 RELIABILITY TESTS PASSED (9 test suites)` |
| `npx tsx scripts/test-part39-worker.ts` | `0` | `PART 39 SUMMARY: 37 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part38-backend-remediation.ts` | `0` | `PART 38 SUMMARY: 44 PASSED, 0 FAILED` |
| `npx tsx scripts/test-optimizer.ts` | `0` | `TEST SUMMARY: 43 PASSED, 0 FAILED` |

---

## 14. Remaining UI Issues

- `app/routes/app.additional.tsx` still exists in the routes folder for backwards URL safety (it is no longer shown in `<s-app-nav>`). Removing or redirecting it can be considered after verifying no external bookmarks reference `/app/additional`.
- Components continue using theme utility classes in `app/styles/theme.css` alongside co-located inline style objects (consistent with the existing codebase; migrating everything to CSS modules was deferred to avoid broad style churn).
- Notice on `OptimizationPreviewModal`: the `"Optimization Skipped (Original Kept)"` notice relies on backend responses containing `"larger"` in `error` (existing API contract).

---

## 15. Known Limitations

- **No Live Browser / Embedded Iframe Verification in CLI:** Visual layout, pointer drag interaction on the preview slider, keyboard focus-ring contrast in Chromium/Safari, and Shopify App Bridge iframe chrome were not visually tested inside a browser during Part 41.
- **Data Window Cap:** `app/routes/app._index.tsx` loads up to `500` Shopify files and `500` recent history records in its initial loader for fast SSR performance (aggregate KPIs reconcile database totals beyond 500 records via Prisma counts/aggregates, while per-file lookup in the UI browses the loaded set).
- **Database State Unchanged:** No Prisma migrations, staging SQL reconciliation, or Render deployment steps were executed in Part 41.

---

## 16. Production Readiness Impact

- **Merchant Safety:** Pre-flight bulk confirmation eliminates accidental bulk runs by surfacing exact selected files, target format, quality, and resize settings before queuing background jobs.
- **Clarity & Trust:** Clear differentiation between `"Not Optimized"`, `"Pending"`, `"Processing"`, `"Skipped"`, and `"Failed"` prevents merchants from misinterpreting unoptimized catalog media as stalled background jobs, and reconciled dashboard KPIs avoid undercounting stores with >500 records.
- **Scalability & Stability:** Client DOM load on large image libraries drops substantially via 24-per-page pagination and Table mode in `ShopifyFilesGrid`, without adding third-party CSS or runtime dependencies.

---

## 17. Owner Action Items

1. Review the UI/UX changes and verify desktop (`~1440px+`), tablet, and mobile layouts interactively inside your development/staging Shopify Admin store once database migrations and staging deployment (Parts 36–40 follow-up) are intentionally executed.
2. Visually test `BulkOptimizationModal` pre-flight review -> background queue progress -> `"Retry Failed"`, plus `OptimizationPreviewModal` `"Comparison Slider"` vs `"Side-by-Side"` on transparent PNG/WebP product assets.
3. Confirm whether `/app/additional` (`app/routes/app.additional.tsx`) should remain as a hidden fallback route or be deleted prior to Shopify App Store submission review.
4. Decide when to stage/commit the workspace changes from Parts 38–41 and proceed to deployment/staging verification.
