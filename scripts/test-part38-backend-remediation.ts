// Safety guard: ensure zero connections to external/baseline PostgreSQL databases
process.env.DATABASE_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.DIRECT_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.ALLOW_TEST_LOOPBACK = "true";

import http from "node:http";
import sharp from "sharp";

interface MockSubscription {
  id: string;
  shopId: string;
  plan: "FREE" | "PRO" | "GROWTH";
  status: string;
  price: number;
  shopifySubscriptionId: string | null;
  currentPeriodEnd: Date | null;
  activatedAt: Date | null;
}

interface MockJobRow {
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED";
  savedBytes: number | null;
  errorMessage: string | null;
  image?: {
    shopifyImageId: string;
    shopifyMediaId: string | null;
  };
}

function createMockBillingDb(config: {
  plan?: "FREE" | "PRO" | "GROWTH";
  status?: string;
  completedOptRows?: Array<{ fileId: string }>;
  jobRows?: MockJobRow[];
}) {
  const shopId = "shop_test_1";
  const subscription: MockSubscription = {
    id: "sub_test_1",
    shopId,
    plan: config.plan ?? "FREE",
    status: config.status ?? "ACTIVE",
    price: config.plan === "GROWTH" ? 29.99 : config.plan === "PRO" ? 9.99 : 0,
    shopifySubscriptionId: null,
    currentPeriodEnd: null,
    activatedAt: new Date(Date.now() - 86400_000),
  };

  const shopSettingsUpdates: Array<{ where: unknown; data: Record<string, unknown> }> = [];

  const mockDb = {
    shop: {
      upsert: async () => ({
        id: shopId,
        shopifyDomain: "test-store.myshopify.com",
        installed: true,
        subscription,
      }),
    },
    subscription: {
      create: async ({ data }: { data: Partial<MockSubscription> }) => ({
        ...subscription,
        ...data,
      }),
    },
    imageOptimization: {
      findMany: async () => config.completedOptRows ?? [],
    },
    optimizationJob: {
      findMany: async () => config.jobRows ?? [],
    },
    shopSettings: {
      updateMany: async (args: { where: Record<string, unknown>; data: Record<string, unknown> }) => {
        shopSettingsUpdates.push(args);
        return { count: 1 };
      },
    },
  } as unknown as import("../app/services/billing.server").PrismaBillingClient;

  return { mockDb, shopId, shopSettingsUpdates };
}

async function runTests() {
  const billing = await import("../app/services/billing.server");
  const webhookSvc = await import("../app/utils/webhookEcho.server");
  const queueSvc = await import("../app/utils/validation.server");
  const validation = queueSvc;
  const securityHeaders = await import("../app/utils/securityHeaders.server");
  const rateLimiter = await import("../app/services/rateLimiter.server");
  const settingsSvc = await import("../app/services/settings.server");
  const imageOptimizer = await import("../app/services/imageOptimizer.server");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, name: string, detail?: string) {
    if (condition) {
      console.log(`PASS: ${name}`);
      passed++;
    } else {
      console.error(`FAIL: ${name}${detail ? ` (${detail})` : ""}`);
      failed++;
    }
  }

  console.log("=========================================================");
  console.log("PART 38 — BACKEND REMEDIATION VERIFICATION (MOCKED/UNIT)");
  console.log("=========================================================\n");

  // -----------------------------------------------------------------
  // 1. Billing Quota, Re-Optimization Accounting & Feature Gating
  // -----------------------------------------------------------------
  console.log("--- 1. Billing Quota & Plan Gate Tests ---");
  {
    // 1a. Active PENDING + PROCESSING + charged COMPLETED count toward Free 100 limit; SKIPPED jobs do not
    const jobRows: MockJobRow[] = [
      ...Array.from({ length: 95 }, (_, i) => ({
        status: "COMPLETED" as const,
        savedBytes: 1200,
        errorMessage: null,
        image: {
          shopifyImageId: `gid://shopify/ProductImage/${i + 1}`,
          shopifyMediaId: `gid://shopify/MediaImage/${i + 1}`,
        },
      })),
      // 3 active jobs reserving remaining slots
      { status: "PENDING" as const, savedBytes: null, errorMessage: null },
      { status: "PROCESSING" as const, savedBytes: null, errorMessage: null },
      { status: "PENDING" as const, savedBytes: null, errorMessage: null },
      // 2 skipped jobs (must NOT consume credits)
      {
        status: "COMPLETED" as const,
        savedBytes: 0,
        errorMessage: "Optimized file was not smaller than original (skipped).",
      },
      {
        status: "COMPLETED" as const,
        savedBytes: 0,
        errorMessage: "Animated WEBP skipped (skipped)",
      },
    ];
    // Plus 2 legacy ImageOptimization records NOT backed by coveredFileIds -> 95 + 3 + 2 = 100/100
    const completedOptRows = [
      { fileId: "gid://shopify/MediaImage/1" }, // covered by job 0, must NOT double-count
      { fileId: "gid://shopify/MediaImage/legacy-a" },
      { fileId: "gid://shopify/MediaImage/legacy-b" },
    ];

    const { mockDb } = createMockBillingDb({ plan: "FREE", completedOptRows, jobRows });
    const usage = await billing.getMonthlyUsage("test-store.myshopify.com", mockDb);

    assert(usage.used === 100, `Expected used=100, got ${usage.used}`);
    assert(usage.limit === 100, `Expected limit=100 on FREE, got ${usage.limit}`);
    assert(usage.remaining === 0, `Expected remaining=0, got ${usage.remaining}`);
    assert(usage.isLimitReached === true, "isLimitReached is true at 100/100");

    const gate = await billing.canOptimizeImage("test-store.myshopify.com", 1, mockDb);
    assert(gate.allowed === false, "canOptimizeImage denies when quota exhausted");
  }

  {
    // 1b. Re-optimizing same image creates distinct OptimizationJob executions -> counts both (blocks free re-opt loop)
    const jobRows: MockJobRow[] = [
      {
        status: "COMPLETED",
        savedBytes: 1000,
        errorMessage: null,
        image: { shopifyImageId: "gid://shopify/MediaImage/99", shopifyMediaId: "gid://shopify/MediaImage/99" },
      },
      {
        status: "COMPLETED",
        savedBytes: 800,
        errorMessage: null,
        image: { shopifyImageId: "gid://shopify/MediaImage/99", shopifyMediaId: "gid://shopify/MediaImage/99" },
      },
    ];
    const completedOptRows = [{ fileId: "gid://shopify/MediaImage/99" }];
    const { mockDb } = createMockBillingDb({ plan: "FREE", completedOptRows, jobRows });
    const usage = await billing.getMonthlyUsage("test-store.myshopify.com", mockDb);
    assert(usage.used === 2, `Re-optimization counts both charged jobs (expected 2, got ${usage.used})`);
  }

  {
    // 1c. Feature gates on FREE vs PRO vs GROWTH + worker revalidation
    const freeDb = createMockBillingDb({ plan: "FREE" }).mockDb;
    const proDb = createMockBillingDb({ plan: "PRO" }).mockDb;
    const growthDb = createMockBillingDb({ plan: "GROWTH" }).mockDb;

    assert(!(await billing.canUseFormat("test-store.myshopify.com", "avif", freeDb)), "FREE blocks AVIF");
    assert(await billing.canUseFormat("test-store.myshopify.com", "avif", proDb), "PRO allows AVIF");
    assert(await billing.canUseFormat("test-store.myshopify.com", "avif", growthDb), "GROWTH allows AVIF");
    assert(!(await billing.canUseAutomaticOptimization("test-store.myshopify.com", freeDb)), "FREE blocks autoOptimize");
    assert(await billing.canUseAutomaticOptimization("test-store.myshopify.com", proDb), "PRO allows autoOptimize");

    const workerAvifOnFree = await billing.revalidateWorkerJobPermissions("test-store.myshopify.com", "avif", freeDb);
    assert(!workerAvifOnFree.allowed, "Worker revalidation blocks queued AVIF job after downgrade to FREE");

    // 1d. disablePaidPlanSettings resets autoOptimize/enableAvif and restores enableWebP
    const { mockDb, shopId, shopSettingsUpdates } = createMockBillingDb({ plan: "PRO" });
    await billing.disablePaidPlanSettings(shopId, mockDb);
    assert(
      shopSettingsUpdates.length === 2 &&
        shopSettingsUpdates[0].data.autoOptimize === false &&
        shopSettingsUpdates[0].data.enableAvif === false &&
        shopSettingsUpdates[1].data.enableWebP === true,
      "disablePaidPlanSettings clears paid settings and guarantees WebP fallback"
    );
  }

  // -----------------------------------------------------------------
  // 2. Billing Return URL Validation
  // -----------------------------------------------------------------
  console.log("\n--- 2. Billing Return URL Validation ---");
  {
    const ext = billing.resolveSafeBillingReturnUrl(
      "https://evil.example/phish",
      "demo-shop.myshopify.com",
      "PRO",
      "https://app.example.com"
    );
    assert(ext.valid === false, "Rejects external open-redirect returnUrl");

    const jsProto = billing.resolveSafeBillingReturnUrl(
      "javascript:alert(1)",
      "demo-shop.myshopify.com",
      "PRO",
      "https://app.example.com"
    );
    assert(jsProto.valid === false, "Rejects javascript: URL in returnUrl");

    const sameOrigin = billing.resolveSafeBillingReturnUrl(
      "https://app.example.com/app?billing=confirmed&plan=PRO",
      "demo-shop.myshopify.com",
      "PRO",
      "https://app.example.com"
    );
    assert(sameOrigin.valid === true, "Accepts configured appUrl returnUrl");

    const shopAdmin = billing.resolveSafeBillingReturnUrl(
      "https://admin.shopify.com/store/demo/apps/optimizer",
      "demo-shop.myshopify.com",
      "GROWTH",
      "https://app.example.com"
    );
    assert(shopAdmin.valid === true, "Accepts admin.shopify.com returnUrl");
  }

  // -----------------------------------------------------------------
  // 3. Webhook Echo Suppression & Canonical File ID Resolution
  // -----------------------------------------------------------------
  console.log("\n--- 3. Webhook Echo & Canonical ID Tests ---");
  {
    const echoUrlMatch = webhookSvc.shouldSkipWebhookImageUpdate(
      {
        status: "OPTIMIZED",
        originalUrl: "https://cdn.shopify.com/s/files/1/hero.png?v=100",
        optimizedUrl: "https://cdn.shopify.com/s/files/1/hero.webp?v=200",
        optimizedFileName: "hero.webp",
        shopifyMediaId: "gid://shopify/MediaImage/55",
      },
      "https://cdn.shopify.com/s/files/1/hero.webp?v=999&width=800",
      "gid://shopify/MediaImage/55"
    );
    assert(echoUrlMatch.skip === true && echoUrlMatch.reason === "matches_optimized_url", "Skips URL matching optimizedUrl regardless of query version");

    const echoBaseMatch = webhookSvc.shouldSkipWebhookImageUpdate(
      {
        status: "OPTIMIZED",
        originalUrl: "https://cdn.shopify.com/s/files/1/hero.png",
        optimizedUrl: "https://cdn.shopify.com/s/files/1/hero.webp",
        optimizedFileName: "hero.webp",
        shopifyMediaId: "gid://shopify/MediaImage/55",
      },
      "https://cdn.shopify.com/s/files/2/new-path/HERO.webp?v=101",
      null
    );
    assert(echoBaseMatch.skip === true && echoBaseMatch.reason === "matches_optimized_filename", "Skips re-hosted asset matching optimizedFileName");

    const freshUpload = webhookSvc.shouldSkipWebhookImageUpdate(
      {
        status: "PENDING",
        originalUrl: "https://cdn.shopify.com/s/files/1/old.png",
        optimizedUrl: null,
        optimizedFileName: null,
        shopifyMediaId: "gid://shopify/MediaImage/55",
      },
      "https://cdn.shopify.com/s/files/1/new-upload.png",
      "gid://shopify/MediaImage/56"
    );
    assert(freshUpload.skip === false, "Allows newly added non-optimized image through webhook");

    const canonicalMedia = queueSvc.resolveCanonicalImageOptimizationFileId({
      shopifyImageId: "gid://shopify/ProductImage/111",
      shopifyMediaId: "gid://shopify/MediaImage/999",
    });
    assert(canonicalMedia === "gid://shopify/MediaImage/999", "Prefers MediaImage GID for canonical ImageOptimization.fileId");

    const canonicalFallback = queueSvc.resolveCanonicalImageOptimizationFileId({
      shopifyImageId: "gid://shopify/ProductImage/111",
      shopifyMediaId: null,
    });
    assert(canonicalFallback === "gid://shopify/ProductImage/111", "Falls back to shopifyImageId when MediaImage absent");
  }

  // -----------------------------------------------------------------
  // 4. Optimization Parameter Validation & Settings Checks
  // -----------------------------------------------------------------
  console.log("\n--- 4. Validation & Settings Alignment ---");
  {
    const badFmt = validation.parseAndValidateOptimizationParams({ format: "bmp", quality: 80 });
    assert(!badFmt.valid, "Rejects unsupported output format 'bmp'");

    const nanQuality = validation.parseAndValidateOptimizationParams({ format: "webp", quality: "abc" });
    assert(!nanQuality.valid, "Rejects NaN quality 'abc'");

    const infQuality = validation.parseAndValidateOptimizationParams({ format: "webp", quality: "Infinity" });
    assert(!infQuality.valid, "Rejects Infinity quality");

    const clampedQuality = validation.parseAndValidateOptimizationParams({ format: "webp", quality: 105 });
    assert(clampedQuality.valid && clampedQuality.quality === 100, "Clamps quality > 100 safely to 100");

    const negWidth = validation.parseAndValidateOptimizationParams({ format: "webp", width: -50 });
    assert(!negWidth.valid, "Rejects negative width");

    const validOrig = validation.parseAndValidateOptimizationParams(
      { format: "ORIGINAL", quality: "85", width: 5000 },
      { maxAllowedWidth: 2048 }
    );
    assert(
      validOrig.valid &&
        validOrig.format === "original" &&
        validOrig.quality === 85 &&
        validOrig.width === 2048,
      "Preserves 'original' format and clamps width to plan limit 2048"
    );

    const resizeSettings = settingsSvc.validateSettings({
      outputFormat: "original",
      quality: 82,
      preserveDimensions: false,
      maxWidth: 1600,
    });
    assert(
      resizeSettings.outputFormat === "original" &&
        resizeSettings.preserveDimensions === false &&
        resizeSettings.maxWidth === 1600,
      "validateSettings retains original format and maxWidth when preserveDimensions=false"
    );
  }

  // -----------------------------------------------------------------
  // 5. Security Headers & Rate Limiting
  // -----------------------------------------------------------------
  console.log("\n--- 5. Security Headers & Rate Limiter ---");
  {
    const docHeaders = securityHeaders.getSecurityHeaders("demo-store.myshopify.com", { isApi: false }) as Record<string, string>;
    assert(!docHeaders["Content-Security-Policy"].includes("unsafe-eval"), "CSP excludes 'unsafe-eval'");
    assert(
      docHeaders["Content-Security-Policy"].includes("frame-ancestors https://demo-store.myshopify.com"),
      "CSP allows valid shopDomain frame-ancestors"
    );

    const injectedHeaders = securityHeaders.getSecurityHeaders("bad.com\r\nX-Evil: 1", { isApi: false }) as Record<string, string>;
    assert(
      !injectedHeaders["Content-Security-Policy"].includes("bad.com"),
      "Rejects invalid/injected shopDomain from CSP frame-ancestors"
    );

    const apiRes = securityHeaders.secureJsonResponse({ ok: true }, { status: 200 }, "demo-store.myshopify.com");
    assert(
      apiRes.headers.get("Content-Security-Policy") === "default-src 'none'; frame-ancestors 'none';",
      "API JSON responses receive strict default-src 'none' CSP"
    );
    assert(
      apiRes.headers.get("X-Content-Type-Options") === "nosniff" &&
        Boolean(apiRes.headers.get("Cache-Control")?.includes("no-store")),
      "API JSON responses receive nosniff and no-store"
    );

    const rlRes = rateLimiter.createRateLimitResponse({
      allowed: false,
      limit: 60,
      remaining: 0,
      resetSeconds: 30,
      retryAfterSeconds: 30,
    });
    assert(rlRes.status === 429 && rlRes.headers.get("X-Content-Type-Options") === "nosniff", "429 response includes security headers");
  }

  // -----------------------------------------------------------------
  // 6. Hardened Image Optimizer (SVG, Streaming Bounds, EXIF, Animation, Original Format)
  // -----------------------------------------------------------------
  console.log("\n--- 6. Hardened Sharp & Streaming Downloader Tests ---");
  {
    const highEntropyRaw = Buffer.alloc(300 * 200 * 3);
    for (let i = 0; i < highEntropyRaw.length; i++) {
      highEntropyRaw[i] = (i * 29 + (i % 251) * 13) % 256;
    }
    const pngOrig = await sharp(highEntropyRaw, { raw: { width: 300, height: 200, channels: 3 } })
      .png({ compressionLevel: 1 })
      .toBuffer();

    // 6a. Native "original" format keeps PNG
    const origRes = await imageOptimizer.optimizeBuffer(pngOrig, "hero.png", {
      format: "original",
      quality: 80,
    });
    assert(
      origRes.success && origRes.optimizedFormat === "png" && origRes.optimizedFileName === "hero.png",
      "Native 'original' format keeps PNG format and filename without converting to WebP"
    );

    // 6b. SVG buffer sniff rejection
    const svgRes = await imageOptimizer.optimizeBuffer(
      Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
      "xss.svg"
    );
    assert(!svgRes.success && svgRes.reason === "unsupported_svg", "Rejects inline SVG buffer payload");

    // 6c. EXIF orientation 6 (90 deg rotation) swaps visual dimensions accurately
    const orientedJpeg = await sharp({
      create: { width: 120, height: 60, channels: 3, background: { r: 200, g: 80, b: 40 } },
    })
      .withMetadata({ orientation: 6 })
      .jpeg({ quality: 100 })
      .toBuffer();
    const exifRes = await imageOptimizer.optimizeBuffer(orientedJpeg, "portrait.jpg", {
      format: "webp",
      quality: 75,
    });
    assert(
      exifRes.success && exifRes.optimizedWidth === 60 && exifRes.optimizedHeight === 120,
      `EXIF .rotate() preserves rotated visual dimensions (got ${exifRes.success ? `${exifRes.optimizedWidth}x${exifRes.optimizedHeight}` : "failed"})`
    );

    // 6d. Animated multi-page WebP rejection
    const gif2Frames = Buffer.from([
      0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x02, 0x00, 0x02, 0x00, 0x80, 0x00, 0x00,
      0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0x21, 0xff, 0x0b, 0x4e, 0x45, 0x54, 0x53,
      0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30, 0x03, 0x01, 0x00, 0x00, 0x00,
      0x21, 0xf9, 0x04, 0x04, 0x0a, 0x00, 0x00, 0x00,
      0x2c, 0x00, 0x00, 0x00, 0x00, 0x02, 0x00, 0x02, 0x00, 0x00, 0x02, 0x02, 0x44, 0x01, 0x00,
      0x21, 0xf9, 0x04, 0x04, 0x0a, 0x00, 0x00, 0x00,
      0x2c, 0x00, 0x00, 0x00, 0x00, 0x02, 0x00, 0x02, 0x00, 0x00, 0x02, 0x02, 0x4c, 0x01, 0x00,
      0x3b,
    ]);
    const animatedWebp = await sharp(gif2Frames, { animated: true }).webp().toBuffer();
    const animRes = await imageOptimizer.optimizeBuffer(animatedWebp, "anim.webp", {
      format: "webp",
      quality: 80,
    });
    assert(
      !animRes.success && animRes.reason === "animated_image",
      "Skips multi-frame animated WebP rather than dropping animation frames"
    );

    // 6e. Invalid quality/width safety inside optimizeBuffer
    const badQualityBuf = await imageOptimizer.optimizeBuffer(pngOrig, "hero.png", { quality: Number.NaN });
    assert(!badQualityBuf.success, "optimizeBuffer rejects NaN quality safely");

    const badWidthBuf = await imageOptimizer.optimizeBuffer(pngOrig, "hero.png", { width: -10 });
    assert(!badWidthBuf.success, "optimizeBuffer rejects negative width safely");

    // 6f. Streaming size limit & Content-Length / SVG MIME HTTP rejection via local server
    const server = http.createServer((req, res) => {
      if (req.url === "/huge-chunked.png") {
        // Chunked response with NO Content-Length header exceeding tiny limit (10KB)
        res.writeHead(200, { "Content-Type": "image/png" });
        const chunk = Buffer.alloc(4096, 65);
        for (let i = 0; i < 6; i++) {
          res.write(chunk);
        }
        res.end();
      } else if (req.url === "/declared-large.png") {
        res.writeHead(200, { "Content-Type": "image/png", "Content-Length": String(25 * 1024 * 1024) });
        res.end();
      } else if (req.url === "/vector.svg") {
        res.writeHead(200, { "Content-Type": "image/svg+xml" });
        res.end("<svg></svg>");
      } else {
        res.writeHead(404);
        res.end("Not found");
      }
    });

    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;

    try {
      const chunkedRes = await imageOptimizer.optimizeImage({
        imageUrl: `http://127.0.0.1:${port}/huge-chunked.png`,
        fileName: "huge-chunked.png",
        options: { maxFileSizeBytes: 8192 },
      });
      assert(
        !chunkedRes.success && chunkedRes.error.includes("exceeds maximum limit"),
        `Streaming reader aborts oversized chunked response without Content-Length (${!chunkedRes.success ? chunkedRes.error : ""})`
      );

      const headerRes = await imageOptimizer.optimizeImage({
        imageUrl: `http://127.0.0.1:${port}/declared-large.png`,
        fileName: "declared-large.png",
        options: { maxFileSizeBytes: 20 * 1024 * 1024 },
      });
      assert(
        !headerRes.success && headerRes.error.includes("exceeds maximum limit"),
        "Upfront Content-Length rejects oversized response before reading body"
      );

      const svgHttpRes = await imageOptimizer.optimizeImage({
        imageUrl: `http://127.0.0.1:${port}/vector.svg`,
        fileName: "vector.svg",
      });
      assert(
        !svgHttpRes.success && svgHttpRes.error.includes("Unsupported content-type"),
        "Rejects image/svg+xml HTTP response content-type"
      );
    } finally {
      server.close();
    }
  }

  console.log("\n=========================================================");
  console.log(`PART 38 SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("=========================================================");
  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Fatal test error:", err);
  process.exit(1);
});
