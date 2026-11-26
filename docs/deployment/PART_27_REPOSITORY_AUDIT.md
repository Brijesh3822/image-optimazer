# Part 27 — Repository Safety Audit & Phase 2 Configuration Review

## 1. Git Branch, Commit & Working Tree Baseline

| Attribute | Verified Value |
| :--- | :--- |
| **Repository** | `Brijesh3822/image-optimazer` (`https://github.com/Brijesh3822/image-optimazer.git`) |
| **Active Branch** | `develop` |
| **Local `HEAD` Commit** | `bc54ede975e96c9a069930c08347749ed0168e3d` (`whole site test`) |
| **`origin/develop` Commit** | `bc54ede975e96c9a069930c08347749ed0168e3d` |
| **`origin/main` Commit** | `a1ae4928eb551b07f6e08c826450cbe5342087ae` (`Initial commit`) |
| **Working Tree Pre-Part 27** | `57` modified files, `0` deleted files, `52` untracked files (`render.yaml`, `shopify.app.staging.toml`, `50` files in `docs/`) |
| **Correction to Prior Report Note** | Previous report notes cited `126` files changed, which was the diff stat of commit `bc54ede`; actual working tree modified count was `57` files (`58` after adding regression tests in `scripts/test-optimizer.ts`). |

---

## 2. File Categorization

### 2.1 Required Application Changes (Safe to Commit)
- **Routes & Loaders:** `app/routes/app._index.tsx`, `app/routes/health.ts`, `app/routes/privacy.tsx`, `app/routes/support.tsx`, `app/routes/terms.tsx`, `app/routes/api.alt-text.ts`, `app/routes/api.analytics.ts`, `app/routes/api.billing.ts`, `app/routes/api.diagnostics.ts`, `app/routes/api.optimization.bulk.ts`, `app/routes/api.optimize-file.ts`, `app/routes/api.optimize-image.ts`, `app/routes/api.permissions.ts`, `app/routes/api.settings.ts`, `app/routes/api.sync-products.ts`, `app/routes/api.update-alt-text.ts`
- **Webhook Routes:** `app/routes/webhooks.customers.data_request.tsx`, `app/routes/webhooks.customers.redact.tsx`, `app/routes/webhooks.products.create.tsx`, `app/routes/webhooks.products.update.tsx`, `app/routes/webhooks.shop.redact.tsx`
- **Server Services & Utilities:** `app/shopify.server.ts`, `app/services/analytics.server.ts`, `app/services/billing.server.ts`, `app/services/imageOptimizer.server.ts`, `app/services/productWebhook.server.ts`, `app/services/queue.server.ts`, `app/services/settings.server.ts`, `app/services/shopifyFileOptimizer.server.ts`, `app/utils/legalConfig.server.ts`
- **UI Components & Types:** `app/components/AnalyticsDashboard.tsx`, `BillingCard.tsx`, `BulkOptimizationModal.tsx`, `EditAltTextModal.tsx`, `HelpModal.tsx`, `ImageSeoDetailsModal.tsx`, `OptimizationDetailsModal.tsx`, `OptimizationHistoryTable.tsx`, `OptimizationPreviewModal.tsx`, `OptimizationSettingsCard.tsx`, `ShopifyFilesGrid.tsx`, `layout/Header.tsx`, `layout/Sidebar.tsx`, `ui/DateRangeSelector.tsx`, `ui/Modal.tsx`, `ui/SelectDropdown.tsx`, `app/styles/theme.css`, `app/globals.d.ts`, `env.d.ts`

### 2.2 Deployment & Build Configuration (Safe to Commit)
- `render.yaml`
- `Dockerfile`
- `shopify.app.staging.toml`
- `.env.example`
- `.gitignore`
- `.eslintignore`, `.eslintrc.cjs`

### 2.3 Documentation (Safe to Commit)
- `docs/PART_25_COMPLETION_REPORT.md`, `docs/PART_26_COMPLETION_REPORT.md`
- `docs/app-store/PART_22_*.md` (6 files)
- `docs/deployment/PART_20_*.md`, `PART_21_*.md`, `PART_23_*.md`, `PART_24_*.md`, `PART_25_*.md`, `PART_26_*.md`, `PART_27_*.md`
- `docs/qa/PART_19_*.md`, `PART_20_*.md`, `PART_21_*.md`, `PART_23_*.md`, `PART_24_*.md`, `PART_25_*.md`, `PART_26_*.md`

### 2.4 Tests (Safe to Commit)
- `scripts/test-optimizer.ts`
- `scripts/test-part10-bulk-optimization.ts`
- `scripts/test-part14-security-hardening.ts`
- `scripts/test-privacy-webhooks.ts`
- `test_billing.ts`

### 2.5 Temporary / Generated Files (Must Remain Excluded / Untracked)
- `.react-router/` (ignored by `.gitignore`)
- `build/` (ignored by `.gitignore`)
- `.cache/` (ignored by `.gitignore`)
- **Tracked Generated Artifact Note:** `git ls-files app/generated` shows 26 files under `app/generated/prisma/` (including `query_engine-windows.dll.node`) were already committed in `bc54ede` before `/app/generated/prisma/` was added to `.gitignore`. They were left untouched per the safety rule against unexpected deletions; `render.yaml` (`buildCommand` and `npm run setup`) and `Dockerfile` both regenerate Prisma Client for Linux during build/startup.

### 2.6 Local-Only Files (Never Stage or Commit)
- `.env` (contains local Neon baseline credentials; ignored by `.gitignore`)
- `prisma/dev.sqlite` (local SQLite artifact; ignored by `.gitignore`)
- `.shopify/` (CLI local dev state & `project.json`; ignored by `.gitignore`)
- `node_modules/` (ignored by `.gitignore`)

---

## 3. Secret & `.gitignore` Safety Scan

- **`.gitignore` Verification:** Explicitly ignores `.env`, `.env.*`, `.env.local`, `.env.*.local` (preserving `!.env.example`), `/prisma/dev.sqlite`, `.shopify/*`, `/build`, `.react-router/`, and `/app/generated/prisma/`.
- **`git ls-files` Audit:** Only `.env.example` matched sensitive-pattern filenames; zero `.env`, `.sqlite`, `.pem`, or `.key` files are tracked.
- **Content Secret Scan:** Searched `app/`, `scripts/`, `docs/`, and `extensions/` for `shpat_`, `shpca_`, `shpss_`, `npg_`, `@ep-super-term`, and non-placeholder `postgresql://` URIs. Only intentional unit-test dummy strings (`shpat_test_token_123`, `shpat_123456789abcdef`) and redacted documentation examples (`postgresql://<user>:<password>@ep-staging-...`) appeared. Zero real secrets exist in tracked or proposed files.

---

## 4. Phase 2 — Deployment Configuration Review & Fixes Applied

Every Phase 2 configuration check was audited and the following confirmed deployment/security defects were fixed without altering existing product behavior:

1. **Production Credential Fallback Guard ([`app/shopify.server.ts`](file:///D:/project/image-optimazer/app/shopify.server.ts)):**
   - **Finding:** `shopifyApp(...)` silently fell back to `"dummy_api_key_for_testing"`, `"dummy_api_secret_for_testing"`, and `"https://example.com"` even when `NODE_ENV === "production"`.
   - **Fix:** Added a fail-fast production startup check (`isProduction && !isBuildStep`) requiring non-empty, non-placeholder `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, and `https://` `SHOPIFY_APP_URL`. Local non-production tests and `react-router build` remain unaffected.
2. **Consistent Image MIME Type Handling ([`app/services/imageOptimizer.server.ts`](file:///D:/project/image-optimazer/app/services/imageOptimizer.server.ts), [`app/services/shopifyFileOptimizer.server.ts`](file:///D:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts), [`app/routes/api.optimize-image.ts`](file:///D:/project/image-optimazer/app/routes/api.optimize-image.ts)):**
   - **Finding:** `performShopifyStagedUpload` lacked `"avif"` -> `"image/avif"` and fell back to `"image/jpeg"`; `downloadImage` `Accept` header and unsupported content-type error omitted `AVIF`.
   - **Fix:** Extracted shared `getImageMimeType(format)` helper supporting `webp`, `png`, `avif`, and `jpeg`/`jpg`, updated both callers to reuse it, updated `downloadImage` `Accept` / error text to include `AVIF`, and added 5 unit assertions in [`scripts/test-optimizer.ts`](file:///D:/project/image-optimazer/scripts/test-optimizer.ts).
3. **API & Loader Error Sanitization ([`app/routes/api.sync-products.ts`](file:///D:/project/image-optimazer/app/routes/api.sync-products.ts), [`app/routes/api.optimization.bulk.ts`](file:///D:/project/image-optimazer/app/routes/api.optimization.bulk.ts), [`app/routes/api.optimize-file.ts`](file:///D:/project/image-optimazer/app/routes/api.optimize-file.ts), [`app/routes/api.billing.ts`](file:///D:/project/image-optimazer/app/routes/api.billing.ts), [`app/routes/api.alt-text.ts`](file:///D:/project/image-optimazer/app/routes/api.alt-text.ts), [`app/routes/api.update-alt-text.ts`](file:///D:/project/image-optimazer/app/routes/api.update-alt-text.ts), [`app/routes/app._index.tsx`](file:///D:/project/image-optimazer/app/routes/app._index.tsx)):**
   - **Fix:** Wrapped unsanitized `rawError` / `result.error` / GraphQL error strings in `sanitizeErrorMessage(...)` and standardized 401 auth catch responses to a static message so internal stack/DB/token text cannot reach responses.
4. **Legal Routes Placeholder Cleanup ([`app/utils/legalConfig.server.ts`](file:///D:/project/image-optimazer/app/utils/legalConfig.server.ts), [`app/routes/privacy.tsx`](file:///D:/project/image-optimazer/app/routes/privacy.tsx), [`app/routes/terms.tsx`](file:///D:/project/image-optimazer/app/routes/terms.tsx), [`app/routes/support.tsx`](file:///D:/project/image-optimazer/app/routes/support.tsx), [`.env.example`](file:///D:/project/image-optimazer/.env.example)):**
   - **Finding:** `/privacy`, `/terms`, and `/support` rendered bracketed developer TODO strings (`[OWNER MUST PROVIDE ...]`) plus unverified `"TLS 1.3"` and `"Within 24 business hours"` claims.
   - **Fix:** Added `getLegalContactConfig()` reading optional `APP_LEGAL_ENTITY`, `APP_SUPPORT_EMAIL`, `APP_BUSINESS_ADDRESS`, and `APP_GOVERNING_LAW` env vars, removing all `[OWNER MUST ...]` placeholders and unapproved SLA/TLS claims while avoiding any fabricated company or email values.
5. **Unchanged Verified Controls:**
   - `render.yaml` retains `NODE_ENV=production`, `SHOPIFY_BILLING_TEST="true"`, `ALLOW_TEST_LOOPBACK="false"`, `SCOPES=read_products,write_products,read_files,write_files`, and `sync: false` on all 5 secrets/URLs.
   - `app/services/billing.server.ts:267-269` retains fail-closed `isTest` protection.
   - `app/routes/health.ts` returns HTTP 200 `{ status: "healthy", ... }` without disclosing DB hostnames or credentials.

