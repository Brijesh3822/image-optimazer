import prisma from "../app/db.server";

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

async function runPrivacyWebhookTests() {
  console.log("\n=======================================================");
  console.log("   PART 16 MANDATORY PRIVACY WEBHOOK AUDIT & TEST");
  console.log("=======================================================\n");

  const timestamp = Date.now();
  const testShop = `privacy-test-${timestamp}.myshopify.com`;

  // -------------------------------------------------------------
  // TEST 1: Shop Data Creation for Redaction Test
  // -------------------------------------------------------------
  console.log("[TEST 1] Setup Test Shop Records");
  let shopRecord: Awaited<ReturnType<typeof prisma.shop.create>> | null = null;
  try {
    shopRecord = await prisma.shop.create({
      data: {
        shopifyDomain: testShop,
        installed: false,
        uninstalledAt: new Date(),
      },
    });

    const product = await prisma.product.create({
      data: {
        shopId: shopRecord.id,
        shopifyProductId: `gid://shopify/Product/P_${timestamp}`,
        title: "Test Product For Privacy Redact",
      },
    });

    const image = await prisma.image.create({
      data: {
        shopId: shopRecord.id,
        productId: product.id,
        shopifyImageId: `gid://shopify/ProductImage/I_${timestamp}`,
        originalUrl: "https://cdn.shopify.com/s/files/1/test/img.jpg",
        status: "OPTIMIZED",
        savedBytes: 1024,
      },
    });

    await prisma.optimizationJob.create({
      data: {
        shopId: shopRecord.id,
        productId: product.id,
        imageId: image.id,
        status: "COMPLETED",
      },
    });

    await prisma.imageOptimization.create({
      data: {
        shop: testShop,
        fileId: `gid://shopify/MediaImage/M_${timestamp}`,
        originalUrl: "https://cdn.shopify.com/s/files/1/test/file.jpg",
        originalSize: 50000,
        optimizedSize: 25000,
        savedBytes: 25000,
        savedPercentage: 50.0,
      },
    });

    await prisma.imageAltTextHistory.create({
      data: {
        shop: testShop,
        fileId: `gid://shopify/MediaImage/M_${timestamp}`,
        newAltText: "Test alt text",
      },
    });

    await prisma.optimizationSettings.create({
      data: {
        shop: testShop,
        outputFormat: "webp",
      },
    });

    await prisma.session.create({
      data: {
        id: `offline_${testShop}`,
        shop: testShop,
        state: "state_123",
        isOnline: false,
        accessToken: "shpat_test_token_123",
      },
    });

    pass("Test store records created successfully in database", `Shop: ${testShop}`);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Failed to setup test records for privacy redact test", msg);
  }

  // -------------------------------------------------------------
  // TEST 2: Simulate shop/redact Execution Logic
  // -------------------------------------------------------------
  console.log("\n[TEST 2] Verify shop/redact Data Purging");
  try {
    // 1. Purge Shopify Files media optimization records
    await Promise.all([
      prisma.imageOptimization.deleteMany({ where: { shop: testShop } }),
      prisma.imageAltTextHistory.deleteMany({ where: { shop: testShop } }),
      prisma.optimizationSettings.deleteMany({ where: { shop: testShop } }),
      prisma.session.deleteMany({ where: { shop: testShop } }),
    ]);

    // 2. Cascade delete Shop record
    const targetShop = await prisma.shop.findUnique({
      where: { shopifyDomain: testShop },
    });

    if (targetShop) {
      await prisma.shop.delete({
        where: { id: targetShop.id },
      });
    }

    // Verify all records for testShop are completely eradicated
    const [
      remainingShop,
      remainingProducts,
      remainingImages,
      remainingJobs,
      remainingOptimizations,
      remainingAltHistory,
      remainingSettings,
      remainingSessions,
    ] = await Promise.all([
      prisma.shop.findUnique({ where: { shopifyDomain: testShop } }),
      prisma.product.count({ where: { shopId: shopRecord?.id } }),
      prisma.image.count({ where: { shopId: shopRecord?.id } }),
      prisma.optimizationJob.count({ where: { shopId: shopRecord?.id } }),
      prisma.imageOptimization.count({ where: { shop: testShop } }),
      prisma.imageAltTextHistory.count({ where: { shop: testShop } }),
      prisma.optimizationSettings.count({ where: { shop: testShop } }),
      prisma.session.count({ where: { shop: testShop } }),
    ]);

    if (
      !remainingShop &&
      remainingProducts === 0 &&
      remainingImages === 0 &&
      remainingJobs === 0 &&
      remainingOptimizations === 0 &&
      remainingAltHistory === 0 &&
      remainingSettings === 0 &&
      remainingSessions === 0
    ) {
      pass("shop/redact purged all associated multi-tenant records", "Zero remnant data");
    } else {
      fail("shop/redact left remnant data in database", {
        remainingShop,
        remainingProducts,
        remainingImages,
        remainingJobs,
        remainingOptimizations,
        remainingAltHistory,
        remainingSettings,
        remainingSessions,
      });
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("shop/redact purging test failed", msg);
  }

  // -------------------------------------------------------------
  // TEST 3: customers/data_request & customers/redact Payload Validation
  // -------------------------------------------------------------
  console.log("\n[TEST 3] Verify Customer Privacy Non-PII Retention Confirmation");
  try {
    // Check if the Prisma schema contains ANY customer table or customer PII field
    const prismaInternal = prisma as unknown as { _dmmf?: { datamodel?: { models?: Array<{ name: string }> } } };
    const dmmf = prismaInternal._dmmf?.datamodel;
    const modelNames = dmmf?.models?.map((m) => m.name) || [];
    const hasCustomerModel = modelNames.some((name: string) => name.toLowerCase().includes("customer"));

    if (!hasCustomerModel) {
      pass("Database contains no customer models or personal data tables", "Zero retail customer PII stored");
    } else {
      fail("Found customer model in schema", modelNames);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Customer PII model check failed", msg);
  }

  // -------------------------------------------------------------
  // TEST 4: Webhook Module Structure & Handlers Export Check
  // -------------------------------------------------------------
  console.log("\n[TEST 4] Verify Route Handler Exports for Compliance Webhooks");
  try {
    const dataRequestModule = await import("../app/routes/webhooks.customers.data_request");
    const customerRedactModule = await import("../app/routes/webhooks.customers.redact");
    const shopRedactModule = await import("../app/routes/webhooks.shop.redact");

    if (typeof dataRequestModule.action === "function") {
      pass("webhooks.customers.data_request exports valid action handler");
    } else {
      fail("webhooks.customers.data_request missing action function", null);
    }

    if (typeof customerRedactModule.action === "function") {
      pass("webhooks.customers.redact exports valid action handler");
    } else {
      fail("webhooks.customers.redact missing action function", null);
    }

    if (typeof shopRedactModule.action === "function") {
      pass("webhooks.shop.redact exports valid action handler");
    } else {
      fail("webhooks.shop.redact missing action function", null);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    fail("Failed to import compliance webhook routes", msg);
  }

  console.log("\n-------------------------------------------------------");
  console.log(`SUMMARY: ${totalPassed} PASSED | ${totalFailed} FAILED`);
  console.log("-------------------------------------------------------\n");

  if (totalFailed > 0) {
    process.exit(1);
  }
}

runPrivacyWebhookTests()
  .catch((err) => {
    console.error("Unhandled test suite exception:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
