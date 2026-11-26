# Part 26 — Final Staging Launch Gate

## 1. Final Staging Gate Decision

# **BLOCKED — OWNER ACTION REQUIRED**

Per Part 26 gate rules, `STAGING VERIFIED` is permitted **only** when all 10 live cloud and Shopify Admin prerequisites are verified with real live evidence. All local automated verification gates (`typecheck`, `lint`, `prisma validate`, `prisma migrate status`, `154/154` regression tests, and `npm run build`) **passed** on **2026-11-26**, while external provisioning and interactive Shopify Admin tests remain **blocked pending owner authentication and Git push**.

---

## 2. Mandatory 10-Point Staging Gate Matrix

| # | Gate Criterion | Required Live Evidence | Evaluated Reality | Status |
| :-: | :--- | :--- | :--- | :---: |
| 1 | **Neon `staging` branch confirmed** | Dedicated `staging` branch in Neon Console (`!== ep-super-term-axa4tszu`), pooled + direct URLs, staging migrations verified | No `neonctl`/`NEON_API_KEY`; `.env` still targets baseline `ep-super-term-axa4tszu` (`br-odd-bread-axnyo3gs`). | **BLOCKED — OWNER ACTION REQUIRED** |
| 2 | **Permanent Render deployment live** | Render Blueprint web service live over HTTPS; `/health`, `/privacy`, `/terms`, `/support` return HTTP 200 | `https://shopify-image-optimizer-staging.onrender.com/health` returns **HTTP 404**; `render.yaml` & 126 local changes not yet pushed to `origin/develop`. | **BLOCKED — OWNER ACTION REQUIRED** |
| 3 | **Shopify Partner configuration saved** | Permanent Render App URL, `/auth/callback`, embedded `true`, 4 scopes, 3 GDPR + 4 event webhooks saved; staging Client ID/Secret in Render | `shopify.app.staging.toml` still has `<YOUR_STAGING_CLIENT_ID>` / `<YOUR_STAGING_DOMAIN>` (`shopify app info --config staging` returns 404). Partner Dashboard 2FA required. | **BLOCKED — OWNER ACTION REQUIRED** |
| 4 | **OAuth installation succeeds** | Live staging app install & OAuth consent on `image-optimazer.myshopify.com`, offline session stored in `staging` DB | Blocked on Gates 1–3 (`auth.$.tsx` & `PrismaSessionStorage` verified locally). | **NOT RUN** |
| 5 | **Embedded app loads in Shopify Admin** | Staging app opens inside Shopify Admin iframe with App Bridge 4 & Polaris UI, clean console & server logs | Blocked on Gates 1–4 (client bundle compiled cleanly). | **NOT RUN** |
| 6 | **Real product synchronization succeeds** | Sync dev store products into `staging` DB with valid Shopify CDN URLs | Blocked on Gates 1–5 (`api.sync-products.ts` inspected; baseline DB has prior dev sync). | **NOT RUN** |
| 7 | **Real image optimization succeeds** | Optimize 1 real product image on staging, verify original preservation guard, file size savings, history & dashboard metrics | Blocked on Gates 1–6. Underlying Sharp engine & preservation guard passed **38/38** (`test-optimizer.ts`). | **PASS — AUTOMATED ONLY** *(Live: **NOT RUN**)* |
| 8 | **Bulk optimization succeeds** | Bulk optimize >= 3 real images in staging, verify job status, retries, and zero duplicate jobs | Blocked on Gates 1–6. Queue bulk flow & idempotency passed **7/7** (`test-part10`) & **22/22** (`test-part14`). | **PASS — AUTOMATED ONLY** *(Live: **NOT RUN**)* |
| 9 | **Test billing verified** | Verify Free limit (100), generate test subscription URL, owner approves Shopify test charge, unlock paid features, verify cancellation | Blocked on Gates 1–5 for live owner approval. Test-mode guard (`isTest=true`) & 61/61 billing tests passed. | **PASS — AUTOMATED ONLY** *(Live: **BLOCKED — OWNER ACTION REQUIRED**)* |
| 10 | **Webhook & GDPR behavior verified** | Live `products/create`, `products/update`, `app/uninstalled`, `customers/data_request`, `customers/redact`, `shop/redact` delivery + HMAC & cleanup | Blocked on Gates 1–4 for live Shopify delivery. Automated privacy & auto-opt suites passed (**6/6** + **7/7**). | **PASS — AUTOMATED ONLY** *(Live: **NOT RUN**)* |

---

## 3. Local Build, Regression & Security Gate Summary

| Check | Result | Status |
| :--- | :--- | :---: |
| `npm run typecheck` | 0 errors | **PASS — AUTOMATED ONLY** |
| `npm run lint` | 0 errors, 0 warnings | **PASS — AUTOMATED ONLY** |
| `npx --no-install prisma validate` | Schema valid | **PASS — AUTOMATED ONLY** |
| `npx --no-install prisma migrate status` | 2 migrations up to date | **PASS — AUTOMATED ONLY** |
| `npm test` | 154 / 154 passed across 7 suites | **PASS — AUTOMATED ONLY** |
| `npm run build` | Client (387 modules) + SSR (`731.94 kB`) compiled | **PASS — AUTOMATED ONLY** |
| Security & Isolation Audit | SSRF (16 vectors), multi-tenant isolation, billing `isTest=true`, GDPR cleanup verified | **PASS — AUTOMATED ONLY** |

---

## 4. Ordered Action Plan to Achieve `STAGING VERIFIED`

1. **Git Sync (Prerequisite):** Review `git status`, exclude `.env` and `prisma/dev.sqlite`, commit the verified codebase (`render.yaml`, `Dockerfile`, `shopify.app.staging.toml`, `app/`, `scripts/`), and push to `origin/develop`.
2. **Neon Staging Branch:** In [https://console.neon.tech](https://console.neon.tech) (project `quiet-math-77307046`), branch `staging` from `main` (`br-odd-bread-axnyo3gs`) and copy the new pooled `DATABASE_URL` and direct `DIRECT_URL`.
3. **Render Blueprint Service:** In [https://dashboard.render.com](https://dashboard.render.com), deploy Blueprint from `Brijesh3822/image-optimazer` (`develop`), set staging Neon URLs + `NODE_ENV=production` + `SHOPIFY_BILLING_TEST=true` + `ALLOW_TEST_LOOPBACK=false`, and note the permanent Render HTTPS URL.
4. **Shopify Partner Dashboard:** Create/open the staging app in organization `229838318`, configure App URL, `/auth/callback`, Embedded mode, 4 scopes, 3 GDPR webhooks, and 4 event webhooks, deploy config, and inject staging Client ID & Client Secret + `SHOPIFY_APP_URL` into Render.
5. **Live E2E Verification:** Verify `/health`, `/privacy`, `/terms`, `/support` return HTTP 200, install on `image-optimazer.myshopify.com`, run Phases 5–8 live tests (including owner test-charge approval), and re-evaluate the Staging Launch Gate.

