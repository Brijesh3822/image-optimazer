# Part 44 — Staging Infrastructure Setup & Deployment Gate Report

**Project:** Shopify Image Optimizer (`D:\project\image-optimazer`)  
**Branch:** `develop` (HEAD: `55e4913`)  
**Scope:** Staging infrastructure verification, Render/Worker/Shopify/Neon readiness audit, safe configuration remediation, migration reconciliation assessment, and deployment gate decision (no live deployments, DB writes, or secret exposure).

---

## 1. Executive Summary

Part 44 inspected the full staging infrastructure stack (`render.yaml`, `Dockerfile`, `package.json`, `shopify.app.staging.toml`, `shopify.app.toml`, `.env.example`, `prisma/schema.prisma`, `prisma/migrations/`, SQL migration drafts, `app/shopify.server.ts`, `app/routes/health.ts`, `app/workers/optimization.worker.ts`, and Parts 20–43 reports) and applied four safe, staging-hardening updates plus two verification scripts.

Staging architecture isolation is well structured across Render (`shopify-image-optimizer-staging` + `shopify-image-optimizer-worker-staging`), explicit billing/SSRF safeguards (`SHOPIFY_BILLING_TEST="true"`, `ALLOW_TEST_LOOPBACK="false"`), and Node 22 runtime builds (`npm run build` and `npm run build:worker` exit `0`). However, deploying live staging right now would fail because:
1. Checked-in `prisma/migrations/` only cover 6 of 10 current models, while Parts 38, 39, and 42 SQL additions remain unapplied review drafts — and [prisma/schema.prisma](file:///d:/project/image-optimazer/prisma/schema.prisma) itself does not yet declare the Part 39 worker lease columns required at worker boot or the Part 42 `BillingEvent` / pending subscription columns.
2. Live read-only inspection of Neon staging branch `ep-shy-leaf-axbe5lhf` (`br-bitter-cake-axgse5lt` / `image optimazer`) remains unverified (`PART_36` stopped due to missing/invalid local `STAGING_DATABASE_URL` / `STAGING_DIRECT_URL`), leaving exact table state (`0`, `6`, or `10`) unconfirmed.
3. [shopify.app.staging.toml](file:///d:/project/image-optimazer/shopify.app.staging.toml) still requires owner-supplied staging Partner `client_id` and permanent Render HTTPS domain (`<YOUR_STAGING_CLIENT_ID>`, `<YOUR_STAGING_DOMAIN>`).that is build that

---

## 2. Final Verdict

**Deployment Gate Verdict: `BLOCKED`** *(Prisma Migration Reconciliation Classification: **`BLOCKED — DATABASE OWNER VERIFICATION REQUIRED`**)*

While application builds, Render Blueprint topology, health checks, worker startup validation, and staging webhook mappings are prepared locally, staging deployment cannot safely proceed until the owner provides staging Neon DB verification, approves reconciled migrations, supplies Render/Shopify staging credentials/domain, and commits populated `shopify.app.staging.toml` values.

---

## 3. Git Repository State

- **Git Branch:** `develop`
- **Local HEAD:** `55e4913` (`docs(deploy): add Part 27 commit and final reports`)
- **Remote Baseline History Documented (`PART_31`):** `origin/develop` matched `55e4913888aa31fd98909c77a985d0b428ecbd2b` (`develop` contains additional uncommitted working-tree changes across Parts 28–44 that have not yet been committed or pushed to GitHub).
- **Working Tree (`git status --short`):** Expected modified/untracked files across Parts 28–44. Protected exclusions remain untouched:
  - `.env` — untouched
  - `prisma/schema.prisma` & `prisma/migrations/` — untouched
  - `shopify.app.toml` — untouched
- **Part 44 Modified Files:** [`.env.example`](file:///d:/project/image-optimazer/.env.example), [`app/routes/health.ts`](file:///d:/project/image-optimazer/app/routes/health.ts), [`app/workers/optimization.worker.ts`](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts), [`shopify.app.staging.toml`](file:///d:/project/image-optimazer/shopify.app.staging.toml).
- **Part 44 Added Files:** [`scripts/verify-staging-config.ts`](file:///d:/project/image-optimazer/scripts/verify-staging-config.ts), [`scripts/test-part44-staging-gate.ts`](file:///d:/project/image-optimazer/scripts/test-part44-staging-gate.ts), [`docs/production/PART_44_STAGING_INFRASTRUCTURE_READINESS_REPORT.md`](file:///d:/project/image-optimazer/docs/production/PART_44_STAGING_INFRASTRUCTURE_READINESS_REPORT.md).

---

## 4. Existing Render Configuration Review

Reviewed [render.yaml](file:///d:/project/image-optimazer/render.yaml), [Dockerfile](file:///d:/project/image-optimazer/Dockerfile), and [package.json](file:///d:/project/image-optimazer/package.json):

### Intended Isolated Staging Architecture

```text
Shopify Development Store
          |
          v
Shopify Staging App (shopify.app.staging.toml)
          |
          v
Render Staging Web Service (shopify-image-optimizer-staging, branch: develop)
          |
          +-----------------------------------+
          |                                   |
          v                                   v
Neon Staging Database               Render Background Worker
(ep-shy-leaf-axbe5lhf,              (shopify-image-optimizer-worker-staging,
 br-bitter-cake-axgse5lt)            branch: develop)
```

- **Isolation Guarantees:**
  - Dedicated Render Blueprint services scoped to `branch: develop` and `region: ohio` (`plan: starter`).
  - Secret injection uses `sync: false` for `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `DATABASE_URL`, and `DIRECT_URL` so credentials never reside in Git.
  - Both web and worker hard-set `NODE_ENV: production`, `SHOPIFY_BILLING_TEST: "true"`, and `ALLOW_TEST_LOOPBACK: "false"`.
  - [Dockerfile](file:///d:/project/image-optimazer/Dockerfile) (`node:22-bookworm-slim`, `npm ci`, `npx prisma generate && node scripts/ensure-prisma-commonjs.cjs`, `npm run build`, `npm prune --omit=dev`, `CMD ["npm", "run", "docker-start"]`) compiles cleanly on Node `v22.13.0` matching `package.json` `engines.node` (`>=20.19 <22 || >=22.12`).

---

## 5. Web Service Readiness (`shopify-image-optimizer-staging`)

- **Service Type & Name:** `type: web`, `shopify-image-optimizer-staging` (`branch: develop`).
- **Build Command:** `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build` — compiles client (`393` modules), SSR server (`build/server/index.js`), and worker bundle (`build/worker/optimization.worker.mjs`).
- **Start Command:** `npm run setup && npm run start` -> runs `prisma generate && node scripts/ensure-prisma-commonjs.cjs && prisma migrate deploy`, then `react-router-serve ./build/server/index.js` on `PORT=3000`.
- **Health Check:** `healthCheckPath: /health` ([app/routes/health.ts](file:///d:/project/image-optimazer/app/routes/health.ts)) executes `SELECT 1` without exposing table structures or credentials. Hardened in Part 44 to sanitize logged failure messages (`sanitizeErrorMessage`) and apply `Cache-Control: no-cache, no-store, must-revalidate` + `X-Content-Type-Options: nosniff` on both `200` and `503` responses.
- **Persistent Storage Assumption:** Zero local filesystem persistence assumptions; uploaded assets stream transiently in memory (`sharp`) directly back to Shopify CDN via `stagedUploadsCreate` / `fileUpdate`.
- **Blocking Dependency on Deploy:** `npm run setup` executes `prisma migrate deploy`, which will leave staging missing tables/columns until migrations are reconciled first.

---

## 6. Worker Service Readiness (`shopify-image-optimizer-worker-staging`)

- **Service Type & Name:** `type: worker`, `shopify-image-optimizer-worker-staging` (`branch: develop`).
- **Build & Start Commands:** Builds via `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build`; starts cleanly via `npm run worker:start` (`node ./build/worker/optimization.worker.mjs`) — deliberately avoiding `prisma migrate deploy` or `react-router-serve` so web and worker never race migrations.
- **Worker Runtime Config (`render.yaml` & [optimization.worker.ts](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts)):**
  - `WORKER_CONCURRENCY="2"` (fits `starter` 512MB RAM alongside Sharp 15/30/50MB tier caps)
  - `WORKER_POLL_INTERVAL_MS="2000"`, `WORKER_LEASE_DURATION_MS="60000"`, `WORKER_HEARTBEAT_INTERVAL_MS="15000"`, `WORKER_RECOVERY_INTERVAL_MS="15000"`, `WORKER_MAX_RETRIES="3"`, `WORKER_RETRY_BASE_DELAY_MS="5000"`, `WORKER_RETRY_MAX_DELAY_MS="300000"`, `WORKER_SHUTDOWN_GRACE_MS="25000"` (`<=` Render's `SIGTERM` window; `WORKER_ORPHAN_TIMEOUT_MS` defaults safely to `180000`, `WORKER_HEALTH_PORT` defaults safely to `0` for Render `type: worker`).
- **Startup Protection Added in Part 44:** Added `validateWorkerProductionEnv()` to [optimization.worker.ts](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts) so missing/placeholder `DATABASE_URL`, `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, or non-HTTPS `SHOPIFY_APP_URL` fail fast at worker boot with structured JSON logging (`worker_fatal_error`) instead of failing mid-job during dynamic import of `shopify.server.ts`.
- **Blocking Dependency on Deploy:** `OptimizationWorkerRunner.verifyStartupPreflight()` refuses to poll if `OptimizationJob` lacks the 7 Part 39 lease columns (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`).

---

## 7. Neon Staging Isolation Review

- **Staging Target Identity (per Parts 32, 35, 36):**
  - Project: `quiet-math-77307046`
  - Branch: `staging` (`br-bitter-cake-axgse5lt`)
  - Direct Host: `ep-shy-leaf-axbe5lhf` (`directUrl = env("DIRECT_URL")`)
  - Pooled Host: `ep-shy-leaf-axbe5lhf-pooler` (`url = env("DATABASE_URL")`)
  - Database: `/image%20optimazer` (`image optimazer`)
- **Protected Baseline Target (NEVER touch):** `ep-super-term-axa4tszu` (`main` / `neondb`).
- **Local Isolation Verification & Caveats:**
  - `STAGING_DATABASE_URL` and `STAGING_DIRECT_URL` were checked by `scripts/verify-staging-config.ts` and are **not** available in the current shell process (`BLOCKED` in Part 36 due to invalid 1-char user env entries).
  - Local `.env` remains untouched and still targets baseline `ep-super-term-axa4tszu`. Note that [shopify.server.ts](file:///d:/project/image-optimazer/app/shopify.server.ts#L5-L6) runs `dotenv.config({ path: ..., override: true })` against `.env` locally (on Render `.env` is absent because `.gitignore` excludes it).
  - Security Reminder from `PART_32` / `PART_34`: Rotate Neon `neondb_owner` password in Neon Console before finalizing Render env vars if credentials were previously pasted in chat logs.

---

## 8. Prisma Migration Reconciliation Status

**Classification: `BLOCKED — DATABASE OWNER VERIFICATION REQUIRED`**

Comparison across [`prisma/migrations/`](file:///d:/project/image-optimazer/prisma/migrations), [`prisma/schema.prisma`](file:///d:/project/image-optimazer/prisma/schema.prisma), [`PART_38_RECONCILIATION_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql), [`PART_39_WORKER_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_39_WORKER_MIGRATION_DRAFT.sql), and [`PART_42_BILLING_MIGRATION_DRAFT.sql`](file:///d:/project/image-optimazer/docs/production/PART_42_BILLING_MIGRATION_DRAFT.sql):

1. **Existing Tables in Checked-In `prisma/migrations/` (6):** `Session`, `Shop`, `Product`, `Image`, `OptimizationJob`, `ShopSettings` (plus `Session.userId` `BIGINT` added in `20260814162455_add_shopify_session_user_id`).
2. **Missing Tables:**
   - Missing from `prisma/migrations/` (present in `prisma/schema.prisma` & `PART_38` draft): `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription` (4 tables).
   - Missing from BOTH `prisma/migrations/` AND `prisma/schema.prisma` (present in `PART_42` draft): `BillingEvent` (1 table).
3. **Missing Columns:**
   - `OptimizationJob` (`PART_39` draft; **absent in both `prisma/migrations/` and `prisma/schema.prisma`**, required at runtime by `workerQueue.server.ts`): `workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`.
   - `Subscription` (`PART_42` draft; **absent in both `prisma/migrations/` and `prisma/schema.prisma`**): `pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, `lastSyncedAt`.
4. **Missing Enums from `prisma/migrations/` (3):** `OptimizationRecordStatus`, `PlanTier`, `SubscriptionStatus` (defined in `prisma/schema.prisma` & `PART_38` draft).
5. **Missing Indexes from `prisma/migrations/`:**
   - `PART_38` (vs `prisma/schema.prisma`): 6 composite indexes on existing tables (`Image_shopId_status_idx`, `Image_shopId_createdAt_idx`, `OptimizationJob_shopId_status_idx`, `OptimizationJob_shopId_imageId_idx` [also absent in baseline `ep-super-term-axa4tszu`], `OptimizationJob_shopId_createdAt_idx`, `OptimizationJob_shopId_completedAt_idx`), plus 19 PK/unique/indexes across `ImageOptimization`, `OptimizationSettings`, `ImageAltTextHistory`, `Subscription`.
   - `PART_39`: 3 worker queue indexes (`OptimizationJob_status_nextRunAt_createdAt_idx`, `OptimizationJob_status_leaseExpiresAt_idx`, `OptimizationJob_workerId_status_idx`).
   - `PART_42`: 3 indexes on `BillingEvent` (`BillingEvent_webhookDeliveryId_key`, `BillingEvent_shopId_createdAt_idx`, `BillingEvent_shopifySubscriptionId_idx`).
6. **Missing Foreign Keys:** `Subscription_shopId_fkey` (`PART_38`, `ON DELETE CASCADE`) and `BillingEvent_shopId_fkey` (`PART_42`, `ON DELETE CASCADE`).
7. **Potential Duplicate Objects:** Depending on whether Neon `staging` (`/image%20optimazer`) was freshly created empty (`0` tables), migrated partially (`6` tables), or cloned from a `db push` parent (`10` tables), unguarded `CREATE TYPE`/`CREATE TABLE`/`CREATE INDEX`/`ADD CONSTRAINT` statements would hit duplicate-object errors. All 3 SQL drafts currently use `IF NOT EXISTS` and `DO $$ EXCEPTION WHEN duplicate_object THEN NULL; END $$;`.
8. **Conflicting Definitions / Schema-Drift Assessment:**
   - **Critical Finding:** `prisma/schema.prisma` was kept unchanged in Parts 38–42 to avoid breaking unmigrated DB validation. Consequently, **`prisma/schema.prisma` is out of sync with `PART_39` and `PART_42` drafts**! Promoting `PART_39` and `PART_42` into `prisma/migrations/` without simultaneously adding those columns/models to `prisma/schema.prisma` will create immediate Prisma schema drift on `prisma migrate dev` / `prisma migrate diff`.
   - Second risk (`PART_34`): `CREATE TABLE IF NOT EXISTS` in `PART_38` skips column verification if an out-of-band table already existed with drifted columns; adding `information_schema` parity assertions (as designed in `PART_34`) is safer once live staging inspection confirms `0`, `6`, or `10` tables.
9. **Migration Order Dependencies:**
   1. `20260811154931_init` + `20260814162455_add_shopify_session_user_id` (base 6 tables)
   2. `PART_38_RECONCILIATION_MIGRATION_DRAFT.sql` (depends on `Shop`, `Image`, `OptimizationJob`; creates `PlanTier` & `Subscription`)
   3. `PART_39_WORKER_MIGRATION_DRAFT.sql` (alters `OptimizationJob`; required before worker preflight)
   4. `PART_42_BILLING_MIGRATION_DRAFT.sql` (depends on `Subscription` & `PlanTier` from `PART_38` and `Shop`)
10. **Rollback Limitations:** PostgreSQL DDL migrations via `prisma migrate deploy` are forward-only (`down.sql` does not execute automatically on failure). Safe rollback requires creating a pre-migration Neon branch snapshot on `br-bitter-cake-axgse5lt` before running `prisma migrate deploy`.

**Safe Conversion Verdict:** Can the drafts become versioned Prisma migrations once staging DB state is verified? **Yes — ONLY after**:
- Read-only inspection of `ep-shy-leaf-axbe5lhf` / `image optimazer` confirms exact table/enum/column state,
- Updating `prisma/schema.prisma` cleanly with Part 39 (`OptimizationJob` lease columns/indexes) + Part 42 (`Subscription` fields & `BillingEvent` model) alongside Prisma Client regeneration, and
- Verifying non-destructive idempotency guards against all scenarios (`0`, `6`, or `10` tables).

---

## 9. Shopify Staging App Configuration Status

Inspected [shopify.app.staging.toml](file:///d:/project/image-optimazer/shopify.app.staging.toml) vs [shopify.app.toml](file:///d:/project/image-optimazer/shopify.app.toml) and [shopify.server.ts](file:///d:/project/image-optimazer/app/shopify.server.ts):

| Setting | Current Staging Value | Status / Notes |
|---|---|---|
| Staging Shopify App ID (`shopify app info`) | Unprovisioned (`404` no app found for provided key per `PART_31`) | **BLOCKED (Owner Action)** — create/link Staging App under Partner Org `229838318` (separate from Dev `client_id` `15b7408d38d3502b5e843ffe05fffebe` in `shopify.app.toml`). |
| `client_id` | `"<YOUR_STAGING_CLIENT_ID>"` | **BLOCKED (Owner Placeholder)** — must match staging Partner app & Render `SHOPIFY_API_KEY`. |
| `name` | `"Image Optimizer (Staging)"` | Valid staging identifier. |
| `application_url` | `"https://<YOUR_STAGING_DOMAIN>"` | **BLOCKED (Owner Placeholder)** — must match Render permanent `https://...onrender.com` URL (`SHOPIFY_APP_URL`). |
| `embedded` | `true` | Valid (`AppProvider embedded` in `app.tsx`). |
| `scopes` | `"read_products,write_products,read_files,write_files"` | Matches `shopify.server.ts` & `render.yaml`. |
| `use_legacy_install_flow` | `false` | Matches `shopify.app.toml` / Shopify managed install best practice. |
| `webhooks.api_version` | `"2026-07"` | Matches `ApiVersion.July26` in `shopify.server.ts`. |
| `auth.redirect_urls` | `["https://<YOUR_STAGING_DOMAIN>/auth/callback"]` | **BLOCKED (Owner Placeholder)** — matches `authPathPrefix: "/auth"` (`auth.$.tsx`). |
| App Proxy (`[app_proxy]`) | Not configured (`None`) | Valid — app operates exclusively in embedded Admin + webhooks without storefront App Proxy routes. |
| `build.automatically_update_urls_on_dev` | `false` | Valid for permanent staging deployment. |
| Template Artifacts | `[product.metafields.app.demo_info]`, `[metaobjects.app.example]` | Leftover template definitions (retained rather than removed blindly to avoid `shopify app deploy` deletion prompts if pre-existing). |
| Billing Test Mode & Dev Store | Configured via Render env `SHOPIFY_BILLING_TEST="true"` & dev store install | Never set `SHOPIFY_BILLING_TEST="false"` in staging; requires Partner dev store install (`image-optimazer.myshopify.com`). |

*(Note: Dev app config [shopify.app.toml](file:///d:/project/image-optimazer/shopify.app.toml) also omits `app_subscriptions/update`; left untouched per staging-only change scope.)*

---

## 10. Webhook Registration Requirements

All **8** webhook route files in `app/routes/` verify Shopify HMAC signatures (`authenticate.webhook(request)`, returning HTTP `401` on invalid signature) and now map 1:1 in [shopify.app.staging.toml](file:///d:/project/image-optimazer/shopify.app.staging.toml):

| Topic / GDPR Compliance | Staging Route Path | Route Implementation File | TOML Status After Part 44 |
|---|---|---|---|
| `customers/data_request` | `/webhooks/customers/data_request` | `webhooks.customers.data_request.tsx` | Configured (`privacy_compliance`) |
| `customers/redact` | `/webhooks/customers/redact` | `webhooks.customers.redact.tsx` | Configured (`privacy_compliance`) |
| `shop/redact` | `/webhooks/shop/redact` | `webhooks.shop.redact.tsx` | Configured (`privacy_compliance`) |
| `app/uninstalled` | `/webhooks/app/uninstalled` | `webhooks.app.uninstalled.tsx` | Configured (`subscriptions`) |
| `app/scopes_update` | `/webhooks/app/scopes_update` | `webhooks.app.scopes_update.tsx` | Configured (`subscriptions`) |
| `products/create` | `/webhooks/products/create` | `webhooks.products.create.tsx` | Configured (`subscriptions`) |
| `products/update` | `/webhooks/products/update` | `webhooks.products.update.tsx` | Configured (`subscriptions`) |
| **`app_subscriptions/update`** | **`/webhooks/app_subscriptions/update`** | **`webhooks.app_subscriptions.update.tsx`** | **Added to `shopify.app.staging.toml` in Part 44** *(live CLI deploy still pending)* |

---

## 11. Environment Variable Checklist

Derived by scanning all `process.env.*` and `env.*` reads across `app/` and `scripts/` (zero secret values inspected or displayed):

| Variable | Classification | Consuming Code | Safe Staging Value |
|---|---|---|---|
| `NODE_ENV` | Required Web / Worker | `shopify.server.ts`, `db.server.ts`, `billing.server.ts`, `optimization.worker.ts` | `production` |
| `PORT` | Required Web | `react-router-serve`, `Dockerfile` | `3000` (or host-injected port) |
| `SHOPIFY_APP_URL` | Required Web / Worker / Shopify | `shopify.server.ts`, `billing.server.ts`, `optimization.worker.ts` | Owner supplied (`https://<staging-domain>`) |
| `SHOPIFY_API_KEY` | Required Web / Worker / Shopify | `shopify.server.ts`, `app.tsx`, `app._index.tsx`, API routes, `optimization.worker.ts` | Owner supplied (Staging Client ID) |
| `SHOPIFY_API_SECRET` | **SECRET** Required Web / Worker / Shopify | `shopify.server.ts` (OAuth + Webhook HMAC), `optimization.worker.ts` | Owner supplied (Render secret manager only) |
| `SCOPES` | Required Web / Worker / Shopify | `shopify.server.ts` | `read_products,write_products,read_files,write_files` |
| `DATABASE_URL` | **SECRET** Required Web / Worker / DB | `prisma/schema.prisma`, `db.server.ts`, `optimization.worker.ts` | Owner supplied (Neon `staging` `-pooler` `/image%20optimazer`) |
| `DIRECT_URL` | **SECRET** Required Migrations / DB | `prisma/schema.prisma` (`prisma migrate deploy` in Web `setup`; declared in `render.yaml`) | Owner supplied (Neon `staging` direct `/image%20optimazer`) |
| `SHOPIFY_BILLING_TEST` | **CRITICAL SAFEGUARD** Required Billing (Web / Worker) | `billing.server.ts` | **`true`** *(Dangerous if `"false"` in staging — triggers real charges)* |
| `ALLOW_TEST_LOOPBACK` | **DANGEROUS IF MISCONFIGURED** Required Web / Worker | `security.server.ts` | **`false`** *(Only `"true"` inside isolated test scripts — weakens SSRF if `"true"` in staging)* |
| `WORKER_CONCURRENCY` | Worker Runtime | `optimization.worker.ts` | `2` (`1..10`) |
| `WORKER_POLL_INTERVAL_MS` | Worker Runtime | `optimization.worker.ts` | `2000` |
| `WORKER_LEASE_DURATION_MS` | Worker Runtime | `optimization.worker.ts` | `60000` |
| `WORKER_HEARTBEAT_INTERVAL_MS` | Worker Runtime | `optimization.worker.ts` | `15000` |
| `WORKER_RECOVERY_INTERVAL_MS` | Worker Runtime | `optimization.worker.ts` | `15000` |
| `WORKER_MAX_RETRIES` | Worker Runtime | `optimization.worker.ts` | `3` |
| `WORKER_RETRY_BASE_DELAY_MS` | Worker Runtime | `optimization.worker.ts` | `5000` |
| `WORKER_RETRY_MAX_DELAY_MS` | Worker Runtime | `optimization.worker.ts` | `300000` |
| `WORKER_ORPHAN_TIMEOUT_MS` | Optional Worker Runtime | `optimization.worker.ts` | `180000` (default) |
| `WORKER_SHUTDOWN_GRACE_MS` | Worker Runtime | `optimization.worker.ts` | `25000` |
| `WORKER_ID` | Optional Worker Runtime | `optimization.worker.ts` | Omit (auto-generated hostname/PID/UUID) |
| `WORKER_HEALTH_PORT` | Optional Worker Runtime | `optimization.worker.ts`, `workerRunner.server.ts` | `0` (disabled on Render `type: worker`) |
| `SHOP_CUSTOM_DOMAIN` | Optional Shopify | `shopify.server.ts` | Omit unless single custom domain needed |
| `APP_LEGAL_ENTITY` / `APP_SUPPORT_EMAIL` / `APP_BUSINESS_ADDRESS` / `APP_GOVERNING_LAW` | Optional Legal UI | `legalConfig.server.ts` (`/privacy`, `/terms`, `/support`) | Optional staging metadata |
| `STAGING_DATABASE_URL` / `STAGING_DIRECT_URL` | Local Inspection Only | `scripts/verify-staging-config.ts` | Temporary local PowerShell inspection only (never Render) |

---

## 12. Required Owner Actions

1. **Inspect Neon Staging Branch Safely (Read-Only):** Configure valid local User-scope `STAGING_DATABASE_URL` (pooled, `-pooler`) and `STAGING_DIRECT_URL` (direct) pointing strictly to `ep-shy-leaf-axbe5lhf` (`br-bitter-cake-axgse5lt`, `/image%20optimazer`), rotate the previously shared `neondb_owner` password in Neon Console if not yet rotated, and execute read-only table/enum/index inspection.
2. **Approve & Finalize Prisma Schema + Reconciled Migrations:**
   - Reconcile [prisma/schema.prisma](file:///d:/project/image-optimazer/prisma/schema.prisma) with Part 39 worker lease fields (`workerId`, `leaseToken`, `leaseExpiresAt`, `heartbeatAt`, `nextRunAt`, `maxRetries`, `lastErrorAt`) and Part 42 billing additions (`pendingPlan`, `pendingShopifySubscriptionId`, `shopifyEventUpdatedAt`, `lastSyncedAt`, `BillingEvent`), regenerate Prisma Client (`npx prisma generate`),
   - Take a pre-migration snapshot on Neon branch `br-bitter-cake-axgse5lt`, promote reviewed idempotent migrations into `prisma/migrations/`, and verify `prisma migrate deploy` exclusively on `ep-shy-leaf-axbe5lhf`.
3. **Commit & Push `develop` to GitHub:** Review and commit Parts 28–44 workspace changes cleanly and push `develop` to `origin/develop` so Render pulls the latest code and `render.yaml`.
4. **Provision Render Staging Blueprint (`render.yaml`):** Connect `Brijesh3822/image-optimazer` branch `develop` in Render Dashboard, verify both `shopify-image-optimizer-staging` and `shopify-image-optimizer-worker-staging`, and populate the 5 `sync: false` staging values (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, staging `DATABASE_URL`, staging `DIRECT_URL`).
5. **Configure & Deploy Shopify Staging App:** Update `client_id`, `application_url`, and `redirect_urls` in [shopify.app.staging.toml](file:///d:/project/image-optimazer/shopify.app.staging.toml), deploy app config/webhooks via `shopify app deploy --config staging` (registering all 8 webhooks including `/webhooks/app_subscriptions/update`), and install on the development store (`image-optimazer.myshopify.com`).

---

## 13. Changes Made (Part 44)

| File | Type | Change Description |
|---|---|---|
| [shopify.app.staging.toml](file:///d:/project/image-optimazer/shopify.app.staging.toml) | Modified | Added `[[webhooks.subscriptions]]` entry for `topics = [ "app_subscriptions/update" ]`, `uri = "/webhooks/app_subscriptions/update"` matching existing route handler. |
| [app/routes/health.ts](file:///d:/project/image-optimazer/app/routes/health.ts) | Modified | Added `sanitizeErrorMessage()` log scrubbing on DB check failures and uniform `Cache-Control: no-cache, no-store, must-revalidate` + `X-Content-Type-Options: nosniff` headers on `200` and `503` responses. |
| [app/workers/optimization.worker.ts](file:///d:/project/image-optimazer/app/workers/optimization.worker.ts) | Modified | Added `validateWorkerProductionEnv()` fail-fast validation for `DATABASE_URL`, `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, and HTTPS `SHOPIFY_APP_URL` inside `main()`'s `try/catch` and added `isMainModule` guard so helpers can be safely imported in tests. |
| [.env.example](file:///d:/project/image-optimazer/.env.example) | Modified | Added documented defaults for all `WORKER_*` background worker variables. |
| [scripts/verify-staging-config.ts](file:///d:/project/image-optimazer/scripts/verify-staging-config.ts) | Created | Read-only, secret-safe staging readiness checker verifying `package.json`, `render.yaml`, `Dockerfile`, `shopify.app.staging.toml` webhook parity/placeholders, migration drift state, and `STAGING_DATABASE_URL` / `STAGING_DIRECT_URL` host isolation without leaking values. |
| [scripts/test-part44-staging-gate.ts](file:///d:/project/image-optimazer/scripts/test-part44-staging-gate.ts) | Created | Automated isolated verification for `validateWorkerProductionEnv`, `loadWorkerConfigFromEnv`, `/health` header & log-redaction guarantees, `shopify.app.staging.toml`, and `.env.example`. |

---

## 14. Tests Executed

Ran cleanly after all Part 44 source/config/script edits (zero live DB writes, zero baseline connections, legacy DB-mutating `npm test` intentionally skipped):

1. `npm run typecheck`
2. `npm run lint`
3. `npx --no-install prisma validate`
4. `npx tsx scripts/verify-staging-config.ts`
5. `npx tsx scripts/test-part44-staging-gate.ts`
6. `npm run build` *(executes `react-router build && npm run build:worker`)*
7. `npx tsx scripts/test-part39-worker.ts`
8. `npx tsx scripts/test-part43-release-regression.ts`
9. `git status --short`

---

## 15. Actual Test Results

| Command | Exit Code | Actual Observed Output |
|---|---|---|
| `npm run typecheck` | `0` | `react-router typegen && tsc --noEmit` — 0 errors |
| `npm run lint` | `0` | ESLint completed cleanly — 0 errors, 0 warnings |
| `npx --no-install prisma validate` | `0` | `The schema at prisma\schema.prisma is valid 🚀` |
| `npx tsx scripts/verify-staging-config.ts` | `0` | `Summary: 4 passed, 3 owner/deployment blocker(s)` (`shopify.app.staging.toml` placeholders, `prisma-migrations` drift, missing shell `STAGING_DATABASE_URL`/`STAGING_DIRECT_URL`) |
| `npx tsx scripts/test-part44-staging-gate.ts` | `0` | `ALL PART 44 STAGING GATE TESTS PASSED (3/3)` |
| `npm run build` | `0` | Client (`393` modules, `9.17s`), SSR (`92` modules -> `build/server/index.js 839.12 kB`, `2.29s`), Worker (`build\worker\optimization.worker.mjs 455.5kb`, `184ms`) |
| `npx tsx scripts/test-part39-worker.ts` | `0` | `PART 39 SUMMARY: 37 PASSED, 0 FAILED` |
| `npx tsx scripts/test-part43-release-regression.ts` | `0` | `ALL PART 43 RELEASE REGRESSION CHECKS PASSED (4/4)` |

---

## 16. Deployment Blockers

| ID | Blocker | Severity | Owner Dependency |
|---|---|---|---|
| **B1** | Neon staging database (`ep-shy-leaf-axbe5lhf` / `image optimazer`) table/migration state unverified (`STAGING_DATABASE_URL` / `STAGING_DIRECT_URL` unavailable cleanly in environment). | Critical | Neon Console + local User env var setup |
| **B2** | Prisma migrations (`PART_38`, `PART_39`, `PART_42`) not yet reconciled with `prisma/schema.prisma` and committed to `prisma/migrations/`; web `npm run setup` & worker preflight would fail on unmigrated staging DB. | Critical | Owner read-only inspection & migration approval |
| **B3** | `shopify.app.staging.toml` placeholders (`<YOUR_STAGING_CLIENT_ID>`, `<YOUR_STAGING_DOMAIN>`) and live Shopify Partner `app_subscriptions/update` deployment pending. | Critical | Shopify Partner Dashboard + permanent Render URL |
| **B4** | Render services (`shopify-image-optimizer-staging` and `shopify-image-optimizer-worker-staging`) not yet provisioned; uncommitted `develop` changes must be committed/pushed first. | Critical | Git push + Render Dashboard Blueprint deploy |

---

## 17. Security Risks

1. **SSRF & Loopback Safety:** Mitigated if `ALLOW_TEST_LOOPBACK="false"` stays locked in Render env vars ([render.yaml](file:///d:/project/image-optimazer/render.yaml)); misconfiguring to `"true"` in staging/prod exposes SSRF vectors.
2. **Test Billing Safety:** Mitigated by `SHOPIFY_BILLING_TEST="true"` in Render Blueprint for both web and worker; misconfiguring `"false"` risks real charges on non-test stores.
3. **Previously Shared Neon Credential Reminder:** Rotate the Neon `neondb_owner` password in Neon Console before finalizing Render env configuration.
4. **Local `.env` Override Hazard:** [shopify.server.ts](file:///d:/project/image-optimazer/app/shopify.server.ts#L5-L6) loads `.env` with `override: true`; never rely on process env overrides locally while `.env` points to baseline `ep-super-term-axa4tszu` (safe on Render where `.env` is absent).
5. **Worker Production Fail-Fast Added:** Closing silent pre-job boot allowed worker instances missing `SHOPIFY_API_*`/`DATABASE_URL` to crash only after claiming jobs.

---

## 18. Staging Deployment Checklist

### Application
- [x] TypeScript passes (`npm run typecheck`)
- [x] Lint passes (`npm run lint`)
- [x] Prisma schema validates (`npx --no-install prisma validate`)
- [x] Web build passes (`npm run build`)
- [x] Worker build passes (`npm run build:worker` via `npm run build`)

### Database
- [ ] Neon staging branch (`ep-shy-leaf-axbe5lhf` / `image optimazer`) confirmed read-only
- [x] Protected baseline isolation (`ep-super-term-axa4tszu`) confirmed locally (zero connections made)
- [ ] Prisma schema reconciled (`PART_39` + `PART_42` synced into `prisma/schema.prisma`)
- [ ] Migration history reconciled (`PART_38` / `PART_39` / `PART_42` cleanly added to `prisma/migrations/`)
- [ ] Migration review approved by owner
- [ ] Migration plan approved by owner
- [ ] Staging database pre-migration branch/snapshot backup confirmed in Neon Console

### Render
- [x] Web service configuration ready (`shopify-image-optimizer-staging` in `render.yaml`)
- [x] Worker service configuration ready (`shopify-image-optimizer-worker-staging` in `render.yaml` & worker startup validation)
- [x] Environment variables documented (`.env.example` & Section 11)
- [x] Health-check route confirmed (`/health` sanitized & hardened)
- [x] Worker startup command confirmed (`npm run worker:start`)
- [ ] Logs verified live on Render without exposing secrets

### Shopify
- [ ] Staging app credentials supplied by owner (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`)
- [ ] Staging application URL configured (`https://<YOUR_STAGING_DOMAIN>`)
- [ ] OAuth callbacks configured (`https://<YOUR_STAGING_DOMAIN>/auth/callback`)
- [x] Scopes reviewed (`read_products,write_products,read_files,write_files`)
- [ ] Development store installation confirmed (`image-optimazer.myshopify.com`)
- [x] Webhooks reviewed (`shopify.app.staging.toml` now includes all 8 routes + GDPR)
- [ ] Subscription webhook live registration deployed (`shopify app deploy --config staging`)
- [x] Billing test mode verified in configuration (`SHOPIFY_BILLING_TEST="true"`)

### Safety
- [x] No production credentials committed or used
- [x] No production database targeted
- [x] No protected baseline connection executed during Part 44
- [x] No production billing activated
- [x] No production webhook endpoints configured

---

## 19. Deployment Gate Decision

**Gate Decision: `BLOCKED`** *(Configuration & Blueprint artifacts are prepared cleanly locally, but live deployment cannot execute safely until Owner Blockers B1–B4 — read-only Neon staging verification, Prisma schema/migration reconciliation, Partner staging app IDs/URLs, and Git/Render Blueprint setup — are completed).*

---

## 20. Recommended Next Step

Wait for owner review of this Part 44 report, then proceed in order before starting Part 45:
1. Run read-only staging inspection on Neon branch `ep-shy-leaf-axbe5lhf` (`image optimazer`) using clean User/Process `STAGING_DATABASE_URL` + `STAGING_DIRECT_URL`.
2. Reconcile [prisma/schema.prisma](file:///d:/project/image-optimazer/prisma/schema.prisma) and commit approved versioned migrations (`PART_38`, `PART_39`, `PART_42`) after snapping Neon `staging`.
3. Commit and push `develop`, provision Render Blueprint web + worker services, update & deploy [shopify.app.staging.toml](file:///d:/project/image-optimazer/shopify.app.staging.toml), and execute live smoke verification.
