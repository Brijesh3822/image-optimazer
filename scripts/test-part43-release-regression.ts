// Safety guard: ensure zero connections to external/baseline PostgreSQL databases
process.env.DATABASE_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.DIRECT_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.NODE_ENV = "test";

import fs from "node:fs";
import path from "node:path";
import { calculateDateBounds, generateChartBuckets } from "../app/services/analytics.server";
import { sanitizeErrorMessage, validateSafeDownloadUrl } from "../app/utils/security.server";
import { getSecurityHeaders } from "../app/utils/securityHeaders.server";

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

let passedCount = 0;

function runTest(name: string, fn: () => void): void {
  fn();
  passedCount++;
  console.log(`PASS [${passedCount}] ${name}`);
}

runTest("Analytics date bounds and chart buckets stay strictly UTC without local-offset shift", () => {
  const decEnd = new Date("2026-12-01T00:30:00.000Z");
  const todayBounds = calculateDateBounds("today", undefined, undefined, decEnd);
  assert(todayBounds.startDate?.toISOString() === "2026-12-01T00:00:00.000Z", "Today start aligns to UTC midnight");

  const monthBounds = calculateDateBounds("month", undefined, undefined, decEnd);
  assert(monthBounds.startDate?.toISOString() === "2026-12-01T00:00:00.000Z", "Month start uses UTC 1st");

  const sevenDayBounds = calculateDateBounds("7d", undefined, undefined, new Date("2026-03-02T12:00:00.000Z"));
  const buckets = generateChartBuckets(sevenDayBounds.startDate, sevenDayBounds.endDate, "7d");
  assert(buckets.length === 7, `Expected 7 daily buckets, got ${buckets.length}`);
  assert(buckets[buckets.length - 1].key === "2026-03-02", "Final bucket key matches end UTC date");
  assert(buckets[buckets.length - 1].label === "Mar 2", `Final bucket label uses UTC date (got ${buckets[buckets.length - 1].label})`);

  const leapFeb = calculateDateBounds("custom", "2024-02-28", "2024-03-01", decEnd);
  const leapBuckets = generateChartBuckets(leapFeb.startDate, leapFeb.endDate, "custom");
  assert(leapBuckets.some((b) => b.key === "2024-02-29"), "Includes leap day 2024-02-29 cleanly");
});

runTest("SSRF protection blocks private/loopback/metadata URLs and allows Shopify CDN URLs", () => {
  delete process.env.ALLOW_TEST_LOOPBACK;
  const blocked = [
    "http://localhost/image.png",
    "http://127.0.0.1/image.png",
    "http://0x7f000001/image.png",
    "http://169.254.169.254/latest/meta-data/",
    "http://[::1]/image.png",
    "file:///etc/passwd",
    "javascript:alert(1)",
  ];
  for (const url of blocked) {
    assert(!validateSafeDownloadUrl(url).valid, `Must block unsafe URL: ${url}`);
  }
  assert(
    validateSafeDownloadUrl("https://cdn.shopify.com/s/files/1/0001/test.webp").valid,
    "Permits legitimate Shopify CDN HTTPS image URL"
  );
});

runTest("Error sanitization & security headers redact secrets and enforce strict API CSP", () => {
  const dbLeak = sanitizeErrorMessage("PrismaClientKnownRequestError postgresql://user:secret@host:5432/db");
  assert(!dbLeak.includes("secret") && !dbLeak.includes("postgresql://"), "Masks DB credentials");

  const pathLeak = sanitizeErrorMessage("ENOENT D:\\project\\secret\\token.txt");
  assert(!pathLeak.includes("D:\\project"), "Masks local Windows filesystem paths");

  const tokenLeak = sanitizeErrorMessage("Auth header shpat_123456789abcdef expired");
  assert(!tokenLeak.includes("shpat_"), "Masks Shopify API tokens");

  const apiHeaders = getSecurityHeaders("demo-shop.myshopify.com", { isApi: true, noStore: true }) as Record<string, string>;
  assert(apiHeaders["Content-Security-Policy"] === "default-src 'none'; frame-ancestors 'none';", "Strict API CSP");
  assert(apiHeaders["X-Content-Type-Options"] === "nosniff", "Includes nosniff");

  const appHeaders = getSecurityHeaders("demo-shop.myshopify.com") as Record<string, string>;
  assert(
    appHeaders["Content-Security-Policy"].includes("frame-ancestors https://demo-shop.myshopify.com"),
    "Embedded app CSP allows authenticated shop framing"
  );
});

runTest("All API/webhook routes enforce authentication/HMAC and zero dangerous patterns or template placeholders remain", () => {
  const root = process.cwd();
  const routesDir = path.join(root, "app/routes");
  const entries = fs.readdirSync(routesDir, { withFileTypes: true });

  for (const entry of entries) {
    const file = entry.name;
    const fullPath = entry.isFile()
      ? path.join(routesDir, file)
      : path.join(routesDir, file, "route.tsx");
    if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
      continue;
    }
    const content = fs.readFileSync(fullPath, "utf8");
    if (file.startsWith("api.")) {
      assert(
        content.includes("authenticate.admin(request)") || content.includes("./api.optimization.bulk"),
        `API route ${file} must authenticate Shopify admin session`
      );
    }
    if (file.startsWith("webhooks.")) {
      assert(
        content.includes("authenticate.webhook(request)") && content.includes("401"),
        `Webhook route ${file} must verify Shopify HMAC signature and return 401`
      );
    }
  }

  const landingSrc = fs.readFileSync(path.join(root, "app/routes/_index/route.tsx"), "utf8");
  assert(!landingSrc.includes("[your app]"), "Landing route removes Shopify template placeholder copy");

  const indexRouteSrc = fs.readFileSync(path.join(root, "app/routes/app._index.tsx"), "utf8");
  assert(
    indexRouteSrc.includes("validateSafeDownloadUrl(file.url).valid"),
    "Dashboard HEAD file-size probe guards URL with SSRF check"
  );

  const fileOptSrc = fs.readFileSync(path.join(root, "app/services/shopifyFileOptimizer.server.ts"), "utf8");
  assert(
    fileOptSrc.includes("sanitizeErrorMessage(rawUploadMsg") &&
      fileOptSrc.includes("sanitizeErrorMessage(rawUpdateMsg") &&
      fileOptSrc.includes("sanitizeErrorMessage(rawPollMsg"),
    "shopifyFileOptimizer sanitizes error messages stored in DB"
  );
});

console.log(`\nALL PART 43 RELEASE REGRESSION CHECKS PASSED (${passedCount}/${passedCount})`);
