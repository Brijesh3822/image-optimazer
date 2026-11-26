# Part 27 — Owner-Guided Render Staging Deployment

## 1. Current Status

**Status:** **`BLOCKED — OWNER ACTION REQUIRED`**

- **Render CLI / API Key:** Not available in this environment (`render` absent, no `RENDER_API_KEY`).
- **Live Probe (`https://shopify-image-optimizer-staging.onrender.com/health`):** Returns **HTTP 404 Not Found** (service not yet created in Render Dashboard).

---

## 2. Blueprint Configuration Summary (`render.yaml`)

- **Service Name:** `shopify-image-optimizer-staging`
- **Repository:** `Brijesh3822/image-optimazer`
- **Branch:** `develop`
- **Runtime / Region:** `node` / `ohio` (`us-east-2`)
- **Build Command:** `npm ci && npx prisma generate && node scripts/ensure-prisma-commonjs.cjs && npm run build`
- **Start Command:** `npm run setup && npm run start`
- **Health Check Path:** `/health`
- **Locked Staging Variables:** `NODE_ENV=production`, `PORT="3000"`, `SHOPIFY_BILLING_TEST="true"`, `ALLOW_TEST_LOOPBACK="false"`, `SCOPES=read_products,write_products,read_files,write_files`

---

## 3. Exact Owner Provisioning Instructions

1. Ensure the Part 27 commit is present on `origin/develop` (see [PART_27_COMMIT_PUSH_REPORT.md](file:///D:/project/image-optimazer/docs/deployment/PART_27_COMMIT_PUSH_REPORT.md)).
2. Open [https://dashboard.render.com](https://dashboard.render.com) and log in.
3. Click **New +** > **Blueprint**, connect GitHub repository **`Brijesh3822/image-optimazer`**, and select branch **`develop`**.
4. Confirm Render loads `render.yaml` (`shopify-image-optimizer-staging`).
5. Set the `sync: false` staging-only environment variables (never production credentials):
   - `DATABASE_URL`: Neon `staging` pooled URL (`-pooler`) from Phase 5.
   - `DIRECT_URL`: Neon `staging` direct URL (no `-pooler`) from Phase 5.
   - `SHOPIFY_API_KEY`: Staging app Client ID from Phase 7.
   - `SHOPIFY_API_SECRET`: Staging app Client Secret from Phase 7.
   - `SHOPIFY_APP_URL`: Permanent Render HTTPS URL (e.g., `https://shopify-image-optimizer-staging.onrender.com`).
   - *(Optional legal contact vars for `/privacy`, `/terms`, `/support`: `APP_LEGAL_ENTITY`, `APP_SUPPORT_EMAIL`, `APP_BUSINESS_ADDRESS`, `APP_GOVERNING_LAW`.)*
6. Click **Apply** and wait for build, `prisma migrate deploy`, and `react-router-serve` startup to show **Live**.
7. Verify public endpoints:
   - `GET https://<render-staging-domain>/health` -> HTTP `200`, `{"status":"healthy",...,"services":{"database":{"status":"connected",...}}}`
   - `GET https://<render-staging-domain>/privacy` -> HTTP `200`
   - `GET https://<render-staging-domain>/terms` -> HTTP `200`
   - `GET https://<render-staging-domain>/support` -> HTTP `200`

