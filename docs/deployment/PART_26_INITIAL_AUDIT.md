# Part 26 — Repository and Deployment Safety Audit

## 1. Executive Summary

This safety audit verifies the repository state, deployment descriptors, environment variable handling, billing safeguards, database isolation posture, and configuration consistency for **Part 26: Owner-Guided Staging Provisioning, Live Deployment & Shopify End-to-End Verification** at `D:\project\image-optimazer`.

All findings below are based on direct inspection of repository files, Git status/diffs, Shopify CLI output, Render endpoint probes, and read-only Neon PostgreSQL queries executed during this audit.

---

## 2. Git Branch, Remote, Commit & Working Tree Audit

| Attribute | Verified State | Evidence |
| :--- | :--- | :--- |
| **Branch** | `develop` (tracking `origin/develop`) | `git branch -a` -> `* develop` |
| **Remote** | `https://github.com/Brijesh3822/image-optimazer.git` | `git remote -v` |
| **Latest Commit on `HEAD`** | `bc54ede` (`whole site test`) | `git log -n 5 --oneline` |
| **Local Uncommitted Changes** | `126` modified files (`43,617` insertions, `1,023` deletions) + untracked `render.yaml`, `shopify.app.staging.toml`, `docs/` | `git status --short`, `git diff --stat` |
| **Secret Tracking Check** | `.env` is ignored by `.gitignore` and is NOT staged or tracked | `.gitignore` lines 16–20; `git status --short` |

> [!CAUTION]
> **Critical Deployment Blocker Discovered (`origin/develop` vs Local Working Tree):**
> `git ls-tree --name-only origin/develop` confirms that `origin/develop` (`bc54ede`) does **NOT** yet contain `render.yaml`, `shopify.app.staging.toml`, `scripts/ensure-prisma-commonjs.cjs`, `app/routes/health.ts`, `app/routes/privacy.tsx`, `app/routes/terms.tsx`, `app/routes/support.tsx`, `app/services/billing.server.ts`, or `app/utils/security.server.ts`. Because Render Blueprints pull directly from GitHub `origin/develop`, the owner **must commit and push the verified codebase (excluding `.env` and `prisma/dev.sqlite`) to `origin/develop`** before provisioning the Render Blueprint.

---

## 3. Deployment Descriptors & Runtime Configuration Audit

### 3.1 Render Blueprint ([`render.yaml`](file:///D:/project/image-optimazer/render.yaml))
- **Service:** `shopify-image-optimizer-staging` (`type: web`, `runtime: node`, `plan: starter`, `region: ohio`, `branch: develop`)
- **Build Command:** `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build`
- **Start Command:** `npm run setup && npm run start` (runs `prisma generate && node scripts/ensure-prisma-commonjs.cjs && prisma migrate deploy && react-router-serve ./build/server/index.js`)
- **Health Check:** `healthCheckPath: /health`
- **Hardcoded Safe Staging Flags:** `NODE_ENV=production`, `PORT="3000"`, `SHOPIFY_BILLING_TEST="true"`, `ALLOW_TEST_LOOPBACK="false"`, `SCOPES=read_products,write_products,read_files,write_files`
- **Unsynced Private Variables (`sync: false`):** `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `DATABASE_URL`, `DIRECT_URL`

### 3.2 Multi-Stage Container ([`Dockerfile`](file:///D:/project/image-optimazer/Dockerfile))
- Uses `node:22-bookworm-slim` in both `builder` and `runner` stages with `openssl` and `ca-certificates`.
- Runs `npm ci`, `npx prisma generate && node scripts/ensure-prisma-commonjs.cjs`, `npm run build`, `npm prune --omit=dev`, exposes `3000`, and starts via `CMD ["npm", "run", "docker-start"]`.
- Note: `render.yaml` specifies `runtime: node` (Render native Node runtime), while `Dockerfile` supports container parity.

### 3.3 Prisma Configuration ([`prisma/schema.prisma`](file:///D:/project/image-optimazer/prisma/schema.prisma))
- **Provider:** `postgresql` (also confirmed in [`prisma/migrations/migration_lock.toml`](file:///D:/project/image-optimazer/prisma/migrations/migration_lock.toml))
- **Dual Datasource URLs:** `url = env("DATABASE_URL")` and `directUrl = env("DIRECT_URL")`
- **Migrations:** 2 migrations present (`20260811154931_init`, `20260814162455_add_shopify_session_user_id`)
- **Generated Client Output:** `../app/generated/prisma`, patched to CommonJS via [`scripts/ensure-prisma-commonjs.cjs`](file:///D:/project/image-optimazer/scripts/ensure-prisma-commonjs.cjs) and imported via `createRequire` in [`app/db.server.ts`](file:///D:/project/image-optimazer/app/db.server.ts).

### 3.4 Shopify Staging Configuration ([`shopify.app.staging.toml`](file:///D:/project/image-optimazer/shopify.app.staging.toml))
- **Configured Scopes:** `read_products,write_products,read_files,write_files`
- **API Version:** `2026-07` (matches `ApiVersion.July26` in [`app/shopify.server.ts`](file:///D:/project/image-optimazer/app/shopify.server.ts#L35))
- **Embedded:** `true`
- **Auth Redirect:** `https://<YOUR_STAGING_DOMAIN>/auth/callback`
- **Webhooks Declared:** 3 GDPR endpoints (`/webhooks/customers/data_request`, `/webhooks/customers/redact`, `/webhooks/shop/redact`) + 4 operational topics (`app/uninstalled`, `app/scopes_update`, `products/create`, `products/update`).
- **Placeholder Status:** `client_id = "<YOUR_STAGING_CLIENT_ID>"` and `application_url = "https://<YOUR_STAGING_DOMAIN>"` are placeholders. Running `shopify app info --config staging` currently fails with HTTP 404 (`"Cannot find a valid organization: no app was found for the provided apiKey"`).

---

## 4. Environment Variable Validation & Safety Audit

Inspection of all `process.env` references across `app/` and local `.env` state (values masked):

| Variable | Local `.env` Present | Shell Env Present | Code Usage / Fallback Behavior | Safety Assessment |
| :--- | :---: | :---: | :--- | :--- |
| `DATABASE_URL` | Yes (`-pooler`) | No | `prisma/schema.prisma` (no fallback) | **Safe** (fails if unset) |
| `DIRECT_URL` | Yes (direct) | No | `prisma/schema.prisma` (no fallback) | **Safe** (fails if unset) |
| `SHOPIFY_API_KEY` | No | No | `app/shopify.server.ts` falls back to `"dummy_api_key_for_testing"`; routes fall back to `""` | **Warning:** No fail-fast check in production |
| `SHOPIFY_API_SECRET` | No | No | `app/shopify.server.ts` falls back to `"dummy_api_secret_for_testing"` | **Warning:** No fail-fast check in production |
| `SHOPIFY_APP_URL` | No | No | `app/shopify.server.ts` falls back to `"https://example.com"` | **Warning:** No fail-fast check in production |
| `SCOPES` | No | No | `app/shopify.server.ts` merges with hardcoded `requiredScopes` | **Safe** |
| `NODE_ENV` | No | No | `db.server.ts`, `billing.server.ts` | Set to `production` in `render.yaml` |
| `SHOPIFY_BILLING_TEST` | No | No | `billing.server.ts:268-269` | **Safe** (fail-closed test mode) |
| `ALLOW_TEST_LOOPBACK` | No | No | `security.server.ts:125` (`=== "true"`) | **Safe** (fail-closed SSRF guard) |
| `PORT` | No | No | `vite.config.ts`, `react-router-serve` | Set to `"3000"` in `render.yaml` |

---

## 5. Billing Test-Mode & Production Isolation Verification

### 5.1 Billing Test-Mode Logic ([`app/services/billing.server.ts`](file:///D:/project/image-optimazer/app/services/billing.server.ts#L267-L269))
```ts
const isTest =
  process.env.NODE_ENV !== "production" ||
  process.env.SHOPIFY_BILLING_TEST !== "false";
```
- **Evaluation:** `isTest` evaluates to `true` unless **both** `NODE_ENV === "production"` AND `SHOPIFY_BILLING_TEST === "false"`.
- In Render staging (`NODE_ENV="production"` and `SHOPIFY_BILLING_TEST="true"`), `isTest` strictly evaluates to `true`, preventing real Shopify subscription charges.

### 5.2 Database & Credential Isolation Posture
- Local `.env` connects to Neon project `quiet-math-77307046`, branch `br-odd-bread-axnyo3gs`, endpoint `ep-super-term-axa4tszu` (`c-4.us-east-2.aws.neon.tech`).
- Read-only database inspection confirmed this endpoint already stores `image-optimazer.myshopify.com` (`5` products, `31` images, `2,166` optimization jobs, active offline session) plus historical synthetic `test-*` shop records from earlier automated test runs (`3,160` total `ImageOptimization` records).
- Local `.env` contains **no** production Shopify API credentials (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`), and `render.yaml` marks all sensitive credentials `sync: false`, preventing accidental reuse unless manually pasted by the owner.

---

## 6. Configuration Inconsistencies Identified

1. **Unpushed Repository Changes (Critical for Render):** `render.yaml`, `shopify.app.staging.toml`, `scripts/ensure-prisma-commonjs.cjs`, and 126 modified files exist only locally and are absent from `origin/develop` (`bc54ede`).
2. **Staging TOML Placeholders:** [`shopify.app.staging.toml`](file:///D:/project/image-optimazer/shopify.app.staging.toml) still contains `<YOUR_STAGING_CLIENT_ID>` and `<YOUR_STAGING_DOMAIN>`.
3. **Silent Dummy Fallbacks in [`app/shopify.server.ts`](file:///D:/project/image-optimazer/app/shopify.server.ts#L33-L37):** Missing `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, or `SHOPIFY_APP_URL` in production silently fall back to dummy/example strings instead of failing fast at startup.
4. **Placeholder Legal Contact Strings:** [`app/routes/privacy.tsx`](file:///D:/project/image-optimazer/app/routes/privacy.tsx), [`app/routes/terms.tsx`](file:///D:/project/image-optimazer/app/routes/terms.tsx), and [`app/routes/support.tsx`](file:///D:/project/image-optimazer/app/routes/support.tsx) still render `[OWNER MUST PROVIDE ...]` placeholders; [`app/routes/_index/route.tsx`](file:///D:/project/image-optimazer/app/routes/_index/route.tsx) still renders template placeholder copy (`"A short heading about [your app]"`).
5. **Minor Error Sanitization & MIME Gaps:** [`app/routes/api.sync-products.ts`](file:///D:/project/image-optimazer/app/routes/api.sync-products.ts#L562) and [`app/routes/api.optimization.bulk.ts`](file:///D:/project/image-optimazer/app/routes/api.optimization.bulk.ts#L495) return `rawError` directly on 500 errors rather than `sanitizeErrorMessage(...)`; [`app/services/shopifyFileOptimizer.server.ts`](file:///D:/project/image-optimazer/app/services/shopifyFileOptimizer.server.ts#L126-L131) lacks an explicit `image/avif` MIME branch in `performShopifyStagedUpload`; [`app/utils/securityHeaders.server.ts`](file:///D:/project/image-optimazer/app/utils/securityHeaders.server.ts) is currently unused (`addDocumentResponseHeaders` handles headers in `entry.server.tsx`).
6. **Test Scope Side Effect:** [`scripts/test-part10-bulk-optimization.ts`](file:///D:/project/image-optimazer/scripts/test-part10-bulk-optimization.ts#L15) calls `prisma.shop.findFirst()` rather than creating an isolated shop domain, reinforcing why `npm test` and staging must target a dedicated `staging` Neon branch rather than the baseline branch.
7. **Scope Ordering Difference:** `.env.example` lists `read_files,write_files,read_products,write_products` while `render.yaml` and TOML configs list `read_products,write_products,read_files,write_files` (normalized via `Set` in `shopify.server.ts`, functionally equivalent).

