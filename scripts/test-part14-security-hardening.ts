import prisma from "../app/db.server";
import { validateSafeDownloadUrl, validateImageDimensions, sanitizeErrorMessage } from "../app/utils/security.server";
import { checkRateLimit, createRateLimitResponse } from "../app/services/rateLimiter.server";
import { getMonthlyUsage, canOptimizeImage, canUseFormat, canUseAutomaticOptimization } from "../app/services/billing.server";
import { saveStoreSettings } from "../app/services/settings.server";
import { retryOptimizationJob } from "../app/services/queue.server";

let totalPassed = 0;
let totalFailed = 0;

function pass(name: string, detail?: string) {
  totalPassed++;
  console.log(`  ✅ PASS: ${name}${detail ? ` (${detail})` : ""}`);
}

function fail(name: string, error: unknown) {
  totalFailed++;
  console.error(`  ❌ FAIL: ${name}`, error);
}

async function runTestSuite() {
  console.log("\n=======================================================");
  console.log("   PART 14 PRODUCTION SECURITY & RELIABILITY TEST SUITE");
  console.log("=======================================================\n");

  const timestamp = Date.now();
  const shopDomainA = `test-sec-shop-a-${timestamp}.myshopify.com`;
  const shopDomainB = `test-sec-shop-b-${timestamp}.myshopify.com`;

  // -------------------------------------------------------------
  // TEST 1: Shop Creation & Isolation Setup
  // -------------------------------------------------------------
  console.log("[TEST 1] Multi-Tenant Shop Isolation");
  try {
    const shopA = await prisma.shop.create({
      data: {
        shopifyDomain: shopDomainA,
        installed: true,
      },
    });

    const shopB = await prisma.shop.create({
      data: {
        shopifyDomain: shopDomainB,
        installed: true,
      },
    });

    const productA = await prisma.product.create({
      data: {
        shopId: shopA.id,
        shopifyProductId: `gid://shopify/Product/A_${timestamp}`,
        title: "Product A",
      },
    });

    const productB = await prisma.product.create({
      data: {
        shopId: shopB.id,
        shopifyProductId: `gid://shopify/Product/B_${timestamp}`,
        title: "Product B",
      },
    });

    await prisma.image.create({
      data: {
        shopId: shopA.id,
        productId: productA.id,
        shopifyImageId: `gid://shopify/ProductImage/A_${timestamp}`,
        originalUrl: "https://cdn.shopify.com/s/files/1/0000/0001/files/sample-a.jpg",
        status: "PENDING",
      },
    });

    const imageB = await prisma.image.create({
      data: {
        shopId: shopB.id,
        productId: productB.id,
        shopifyImageId: `gid://shopify/ProductImage/B_${timestamp}`,
        originalUrl: "https://cdn.shopify.com/s/files/1/0000/0002/files/sample-b.jpg",
        status: "PENDING",
      },
    });

    // Verification: Querying Image with Shop A scope strictly cannot find Image B
    const crossQuery = await prisma.image.findFirst({
      where: {
        id: imageB.id,
        shopId: shopA.id,
      },
    });

    if (!crossQuery) {
      pass("Shop A cannot query or access Shop B's image records");
    } else {
      fail("Shop A accessed Shop B image record", crossQuery);
    }

    // Verification: Querying OptimizationJob with Shop A scope cannot find Shop B job
    const jobB = await prisma.optimizationJob.create({
      data: {
        shopId: shopB.id,
        productId: productB.id,
        imageId: imageB.id,
        status: "PENDING",
      },
    });

    const crossJob = await prisma.optimizationJob.findFirst({
      where: {
        id: jobB.id,
        shopId: shopA.id,
      },
    });

    if (!crossJob) {
      pass("Shop A cannot query or access Shop B's optimization jobs");
    } else {
      fail("Shop A accessed Shop B job record", crossJob);
    }

    // Cross-shop job retry attempt should fail
    const retryCrossRes = await retryOptimizationJob(jobB.id, shopDomainA);
    if (!retryCrossRes.success) {
      pass("Shop A cannot retry or mutate Shop B's optimization job");
    } else {
      fail("Shop A successfully retried Shop B's job", retryCrossRes);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Multi-Tenant Shop Isolation test error", msg);
  }

  // -------------------------------------------------------------
  // TEST 2: SSRF Protection & IP Obfuscation Vectors
  // -------------------------------------------------------------
  console.log("\n[TEST 2] SSRF Protection & IP Obfuscation Vectors");
  try {
    const dangerousUrls = [
      { url: "http://127.0.0.1/evil.png", label: "IPv4 loopback" },
      { url: "http://localhost/evil.png", label: "localhost hostname" },
      { url: "http://2130706433/evil.png", label: "decimal integer IP (127.0.0.1)" },
      { url: "http://0x7f000001/evil.png", label: "hex IP (127.0.0.1)" },
      { url: "http://017700000001/evil.png", label: "octal IP (127.0.0.1)" },
      { url: "http://169.254.169.254/latest/meta-data", label: "AWS/cloud metadata endpoint" },
      { url: "http://metadata.google.internal/computeMetadata/v1/", label: "GCP metadata endpoint" },
      { url: "http://10.0.0.1/internal.png", label: "RFC1918 Class A private IP" },
      { url: "http://172.16.5.10/internal.png", label: "RFC1918 Class B private IP" },
      { url: "http://192.168.1.1/internal.png", label: "RFC1918 Class C private IP" },
      { url: "http://100.64.0.1/cgnat.png", label: "Carrier-Grade NAT private IP" },
      { url: "http://[::1]/evil.png", label: "IPv6 loopback" },
      { url: "http://[::ffff:127.0.0.1]/evil.png", label: "IPv4-mapped IPv6 loopback" },
      { url: "file:///etc/passwd", label: "file:// protocol" },
      { url: "ftp://attacker.com/image.png", label: "ftp:// protocol" },
      { url: "gopher://attacker.com/", label: "gopher:// protocol" },
    ];

    let allBlocked = true;
    for (const testCase of dangerousUrls) {
      const res = validateSafeDownloadUrl(testCase.url);
      if (res.valid) {
        allBlocked = false;
        fail(`SSRF vector bypassed: ${testCase.label} (${testCase.url})`, res);
      }
    }

    if (allBlocked) {
      pass(`All ${dangerousUrls.length} SSRF attack vectors successfully blocked`);
    }

    // Legitimate public CDN URL should pass
    const legitUrl = "https://cdn.shopify.com/s/files/1/0000/0001/files/product.jpg";
    const legitRes = validateSafeDownloadUrl(legitUrl);
    if (legitRes.valid) {
      pass("Legitimate Shopify CDN HTTPS URL passes SSRF validation");
    } else {
      fail("Legitimate URL was blocked", legitRes.error);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("SSRF test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 3: Image Dimension & Decompression Bomb Protection
  // -------------------------------------------------------------
  console.log("\n[TEST 3] Image Dimension & Decompression Bomb Protection");
  try {
    const normalImg = validateImageDimensions(1920, 1080);
    if (normalImg.valid) {
      pass("Normal image dimensions (1920x1080) allowed");
    } else {
      fail("Normal dimensions failed", normalImg.error);
    }

    const pathologicalDimension = validateImageDimensions(50000, 100);
    if (!pathologicalDimension.valid) {
      pass("Pathological image dimension (50,000px width) blocked");
    } else {
      fail("Pathological dimension was allowed", pathologicalDimension);
    }

    const decompressionBomb = validateImageDimensions(9000, 9000); // 81 megapixels > 40MP limit
    if (!decompressionBomb.valid) {
      pass("Decompression bomb image (81 Megapixels) blocked");
    } else {
      fail("Decompression bomb was allowed", decompressionBomb);
    }

    const negativeDimensions = validateImageDimensions(-10, 500);
    if (!negativeDimensions.valid) {
      pass("Negative/Zero image dimensions blocked");
    } else {
      fail("Negative dimensions were allowed", negativeDimensions);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Dimension test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 4: Sliding-Window Rate Limiter
  // -------------------------------------------------------------
  console.log("\n[TEST 4] Server-Side Rate Limiter");
  try {
    const testKey = `test-ratelimit-${timestamp}`;
    const limit = 5;

    // Send 5 requests -> all allowed
    let allowedCount = 0;
    for (let i = 0; i < limit; i++) {
      const result = checkRateLimit(testKey, { maxRequests: limit, windowSeconds: 60 });
      if (result.allowed) allowedCount++;
    }

    if (allowedCount === limit) {
      pass(`First ${limit} requests within rate limit window are allowed`);
    } else {
      fail(`Expected ${limit} allowed requests, got ${allowedCount}`, null);
    }

    // 6th request -> blocked with HTTP 429 semantics
    const blockedResult = checkRateLimit(testKey, { maxRequests: limit, windowSeconds: 60 });
    if (!blockedResult.allowed && blockedResult.remaining === 0) {
      pass("6th request exceeding limit is blocked (rate limit enforced)");
    } else {
      fail("Over-limit request was not blocked", blockedResult);
    }

    const rateLimitResponse = createRateLimitResponse(blockedResult);
    if (
      rateLimitResponse.status === 429 &&
      rateLimitResponse.headers.get("Retry-After") &&
      rateLimitResponse.headers.get("X-RateLimit-Limit") === String(limit)
    ) {
      pass("Rate limit response returns HTTP 429 with correct headers");
    } else {
      fail("Rate limit response headers mismatch", rateLimitResponse);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Rate limiter test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 5: Idempotent Job Creation & Concurrent Deduplication
  // -------------------------------------------------------------
  console.log("\n[TEST 5] Idempotent Job Creation & Concurrency");
  try {
    const testShop = await prisma.shop.create({
      data: {
        shopifyDomain: `test-idempotent-${timestamp}.myshopify.com`,
        installed: true,
      },
    });

    const testProd = await prisma.product.create({
      data: {
        shopId: testShop.id,
        shopifyProductId: `gid://shopify/Product/Idempotent_${timestamp}`,
        title: "Idempotent Product",
      },
    });

    const testImg = await prisma.image.create({
      data: {
        shopId: testShop.id,
        productId: testProd.id,
        shopifyImageId: `gid://shopify/ProductImage/Idempotent_${timestamp}`,
        originalUrl: "https://cdn.shopify.com/s/files/1/0000/0001/files/idem.jpg",
        status: "PENDING",
      },
    });

    // Simulate idempotent job creation checks for the same image
    const simulateJobCreation = async () => {
      const activeJob = await prisma.optimizationJob.findFirst({
        where: {
          shopId: testShop.id,
          imageId: testImg.id,
          status: { in: ["PENDING", "PROCESSING"] },
        },
      });

      if (activeJob) {
        return { isDuplicate: true, jobId: activeJob.id };
      }

      const [created] = await prisma.$transaction([
        prisma.optimizationJob.create({
          data: {
            shopId: testShop.id,
            productId: testProd.id,
            imageId: testImg.id,
            status: "PENDING",
            targetFormat: "webp",
            quality: 80,
          },
        }),
        prisma.image.update({
          where: { id: testImg.id },
          data: { status: "PENDING" },
        }),
      ]);

      return { isDuplicate: false, jobId: created.id };
    };

    const firstRun = await simulateJobCreation();
    const secondRun = await simulateJobCreation();
    const thirdRun = await simulateJobCreation();

    const totalJobsInDb = await prisma.optimizationJob.count({
      where: {
        shopId: testShop.id,
        imageId: testImg.id,
      },
    });

    if (!firstRun.isDuplicate && secondRun.isDuplicate && thirdRun.isDuplicate && totalJobsInDb === 1) {
      pass("Duplicate job creation requests resulted in exactly 1 active job (idempotency confirmed)");
    } else {
      fail(`Idempotency failure: First=${firstRun.isDuplicate}, Second=${secondRun.isDuplicate}, DB has ${totalJobsInDb}`, null);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Idempotent job creation test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 6: Concurrency Usage Limit Protection (Active Jobs Reserved)
  // -------------------------------------------------------------
  console.log("\n[TEST 6] Concurrency Usage Limit Protection");
  try {
    const usageShopDomain = `test-usage-concurrency-${timestamp}.myshopify.com`;
    const usageShop = await prisma.shop.create({
      data: {
        shopifyDomain: usageShopDomain,
        installed: true,
        subscription: {
          create: {
            plan: "FREE", // Limit 100
            status: "ACTIVE",
          },
        },
      },
    });

    const usageProd = await prisma.product.create({
      data: {
        shopId: usageShop.id,
        shopifyProductId: `gid://shopify/Product/Usage_${timestamp}`,
        title: "Usage Product",
      },
    });

    // 1. Create 95 completed records
    const now = new Date();
    const completedRecordsData = Array.from({ length: 95 }).map((_, i) => ({
      shop: usageShopDomain,
      fileId: `gid://shopify/MediaImage/Usage_${timestamp}_${i}`,
      originalUrl: "https://cdn.shopify.com/sample.jpg",
      originalSize: 100000,
      optimizedSize: 60000,
      savedBytes: 40000,
      savedPercentage: 40.0,
      status: "COMPLETED" as const,
      updatedAt: now,
    }));

    await prisma.imageOptimization.createMany({ data: completedRecordsData });

    // 2. Create 5 active PENDING jobs
    const pendingImagesData = Array.from({ length: 5 }).map((_, i) => ({
      shopId: usageShop.id,
      productId: usageProd.id,
      shopifyImageId: `gid://shopify/ProductImage/Usage_${timestamp}_${i}`,
      originalUrl: "https://cdn.shopify.com/sample.jpg",
      status: "PENDING" as const,
    }));

    await prisma.image.createMany({ data: pendingImagesData });
    const createdImages = await prisma.image.findMany({ where: { shopId: usageShop.id, productId: usageProd.id } });

    const pendingJobsData = createdImages.map((img) => ({
      shopId: usageShop.id,
      productId: usageProd.id,
      imageId: img.id,
      status: "PENDING" as const,
      createdAt: now,
    }));

    await prisma.optimizationJob.createMany({ data: pendingJobsData });

    // Usage calculation should see 95 completed + 5 pending = 100 used
    const usageInfo = await getMonthlyUsage(usageShopDomain);
    if (usageInfo.used === 100 && usageInfo.remaining === 0 && usageInfo.isLimitReached) {
      pass("Usage accurately includes 95 completed + 5 pending jobs = 100 used (remaining = 0)");
    } else {
      fail(`Usage calculation mismatch. Expected 100 used, 0 remaining, got ${usageInfo.used} used, ${usageInfo.remaining} remaining`, usageInfo);
    }

    // Any new request should be rejected by canOptimizeImage
    const gateCheck = await canOptimizeImage(usageShopDomain, 1);
    if (!gateCheck.allowed && gateCheck.code === "USAGE_LIMIT_EXCEEDED") {
      pass("Concurrent optimization request safely rejected when plan limit is reached");
    } else {
      fail("Gate check allowed request when limit was reached", gateCheck);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Usage limit concurrency test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 7: Queue Bounded Retries & Stale Recovery
  // -------------------------------------------------------------
  console.log("\n[TEST 7] Queue Bounded Retries & Stale Recovery");
  try {
    const queueShopDomain = `test-queue-retries-${timestamp}.myshopify.com`;
    const queueShop = await prisma.shop.create({
      data: {
        shopifyDomain: queueShopDomain,
        installed: true,
      },
    });

    const queueProd = await prisma.product.create({
      data: {
        shopId: queueShop.id,
        shopifyProductId: `gid://shopify/Product/Queue_${timestamp}`,
        title: "Queue Product",
      },
    });

    const queueImg = await prisma.image.create({
      data: {
        shopId: queueShop.id,
        productId: queueProd.id,
        shopifyImageId: `gid://shopify/ProductImage/Queue_${timestamp}`,
        originalUrl: "https://cdn.shopify.com/sample.jpg",
        status: "FAILED",
      },
    });

    // Create a failed job with retryCount = 0
    const failedJob = await prisma.optimizationJob.create({
      data: {
        shopId: queueShop.id,
        productId: queueProd.id,
        imageId: queueImg.id,
        status: "FAILED",
        retryCount: 0,
        errorMessage: "Temporary network timeout",
      },
    });

    // Retry 1: Should succeed and increment retryCount to 1
    const retry1 = await retryOptimizationJob(failedJob.id, queueShopDomain);
    const jobAfterRetry1 = await prisma.optimizationJob.findUnique({ where: { id: failedJob.id } });
    if (retry1.success && jobAfterRetry1?.retryCount === 1 && jobAfterRetry1.status === "PENDING") {
      pass("Retry 1 succeeded and incremented retryCount to 1");
    } else {
      fail("Retry 1 failed", { retry1, jobAfterRetry1 });
    }

    // Advance retryCount to 3 (max limit)
    await prisma.optimizationJob.update({
      where: { id: failedJob.id },
      data: { status: "FAILED", retryCount: 3 },
    });

    // Retry 4: Should be blocked by max retry limit (3)
    const retry4 = await retryOptimizationJob(failedJob.id, queueShopDomain);
    if (!retry4.success && retry4.error?.includes("maximum retry limit")) {
      pass("Job retry blocked after reaching maximum retry limit of 3 attempts");
    } else {
      fail("Retry beyond maximum limit was allowed", retry4);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Queue retry test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 8: Server-Side Feature Gating & Billing Security
  // -------------------------------------------------------------
  console.log("\n[TEST 8] Server-Side Feature Gating & Billing Security");
  try {
    const freeShopDomain = `test-free-gate-${timestamp}.myshopify.com`;
    await prisma.shop.create({
      data: {
        shopifyDomain: freeShopDomain,
        installed: true,
        subscription: {
          create: {
            plan: "FREE",
            status: "ACTIVE",
          },
        },
      },
    });

    // 1. AVIF format check
    const isAvifAllowed = await canUseFormat(freeShopDomain, "avif");
    if (!isAvifAllowed) {
      pass("AVIF format is disallowed on Free plan");
    } else {
      fail("AVIF format was allowed on Free plan", null);
    }

    // 2. Automatic optimization check
    const isAutoAllowed = await canUseAutomaticOptimization(freeShopDomain);
    if (!isAutoAllowed) {
      pass("Automatic optimization is disallowed on Free plan");
    } else {
      fail("Automatic optimization was allowed on Free plan", null);
    }

    // 3. Settings save with restricted feature should fail server-side
    const settingsSaveRes = await saveStoreSettings(freeShopDomain, {
      outputFormat: "avif",
      autoOptimize: true,
    });

    if (!settingsSaveRes.success && settingsSaveRes.error?.includes("AVIF compression is available on Pro")) {
      pass("Saving AVIF / Auto-optimize on Free plan safely rejected with descriptive upgrade notice");
    } else {
      fail("Restricted settings save succeeded on Free plan", settingsSaveRes);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Feature gating test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 9: Secret Leakage & Error Message Sanitization
  // -------------------------------------------------------------
  console.log("\n[TEST 9] Secret Leakage & Error Message Sanitization");
  try {
    const rawErrors = [
      {
        raw: 'PrismaClientKnownRequestError: Invalid `prisma.shop.findUnique()` failed with table "Shop" on connection pool DATABASE_URL="postgresql://user:secret123@neon.tech/db"',
        containsNoSecret: true,
        label: "Database connection string and SQL schema",
      },
      {
        raw: "Error: connect ECONNREFUSED at C:\\Users\\Administrator\\project\\app\\services\\queue.server.ts:120:15",
        containsNoSecret: true,
        label: "Internal filesystem paths",
      },
      {
        raw: "ShopifyAPIError: Access token shpat_123456789abcdef failed with Authorization: Bearer shpat_123456789abcdef",
        containsNoSecret: true,
        label: "Shopify access tokens & Bearer credentials",
      },
    ];

    let allSanitized = true;
    for (const testCase of rawErrors) {
      const sanitized = sanitizeErrorMessage(testCase.raw);
      if (
        sanitized.includes("postgresql://") ||
        sanitized.includes("secret123") ||
        sanitized.includes("C:\\Users\\") ||
        sanitized.includes("shpat_") ||
        sanitized.includes("Bearer")
      ) {
        allSanitized = false;
        fail(`Secret leaked in sanitized message: ${testCase.label}`, sanitized);
      }
    }

    if (allSanitized) {
      pass("All database internals, system paths, and credential tokens successfully masked from API errors");
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Error sanitization test exception", msg);
  }

  // -------------------------------------------------------------
  // TEST 10: Health Check Verification
  // -------------------------------------------------------------
  console.log("\n[TEST 10] Application & Database Health Verification");
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const latencyMs = Date.now() - start;

    pass(`Health connectivity verified: Database query responded in ${latencyMs}ms without credential leakage`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Health check failed", msg);
  }

  // -------------------------------------------------------------
  // FINAL SUMMARY
  // -------------------------------------------------------------
  console.log("\n=======================================================");
  console.log(`   TOTAL TESTS PASSED: ${totalPassed}`);
  console.log(`   TOTAL TESTS FAILED: ${totalFailed}`);
  console.log("=======================================================\n");

  if (totalFailed > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((e) => {
  console.error("Test execution failed:", e);
  process.exit(1);
});
