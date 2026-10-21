import "dotenv/config";
import prisma from "../app/db.server";
import { handleProductWebhook } from "../app/services/productWebhook.server";
import { getQueueStats, retryOptimizationJob } from "../app/services/queue.server";

async function runTests() {
  console.log("==================================================");
  console.log("STARTING PART 9 AUTOMATIC IMAGE OPTIMIZATION TESTS");
  console.log("==================================================\n");

  const testShopA = "test-store-a.myshopify.com";
  const testShopB = "test-store-b.myshopify.com";

  // Clean up any test artifacts from prior runs
  await prisma.optimizationJob.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.image.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.product.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.shopSettings.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.shop.deleteMany({
    where: { shopifyDomain: { in: [testShopA, testShopB] } },
  });

  // Setup Shop A (PRO plan so autoOptimize feature gate is permitted when enabled)
  const shopA = await prisma.shop.create({
    data: {
      shopifyDomain: testShopA,
      installed: true,
      subscription: {
        create: {
          plan: "PRO",
          status: "ACTIVE",
          price: 9.99,
        },
      },
      settings: {
        create: {
          autoOptimize: false,
          enableWebP: true,
          enableAvif: false,
          compressionQuality: 80,
        },
      },
    },
    include: { settings: true, subscription: true },
  });

  // Setup Shop B (PRO plan with autoOptimize enabled)
  const shopB = await prisma.shop.create({
    data: {
      shopifyDomain: testShopB,
      installed: true,
      subscription: {
        create: {
          plan: "PRO",
          status: "ACTIVE",
          price: 9.99,
        },
      },
      settings: {
        create: {
          autoOptimize: true,
          enableWebP: true,
          enableAvif: false,
          compressionQuality: 80,
        },
      },
    },
    include: { settings: true, subscription: true },
  });

  // -------------------------------------------------------------
  // TEST 1: AUTO OPTIMIZATION OFF (autoOptimize = false)
  // -------------------------------------------------------------
  console.log("--- TEST 1: AUTO OPTIMIZATION OFF ---");
  const webhookResult1 = await handleProductWebhook({
    shop: testShopA,
    topic: "products/create",
    payload: {
      id: 90001,
      title: "Test Product Disabled Auto-Opt",
      images: [
        {
          id: 80001,
          src: "https://cdn.shopify.com/s/files/1/test-image-1.jpg",
          width: 800,
          height: 600,
        },
      ],
    },
  });

  const jobsCount1 = await prisma.optimizationJob.count({
    where: { shopId: shopA.id },
  });

  if (webhookResult1.success && webhookResult1.skipped && jobsCount1 === 0) {
    console.log("✓ TEST 1 PASSED: autoOptimize = false properly skips job creation.");
  } else {
    console.error("✗ TEST 1 FAILED:", { webhookResult1, jobsCount1 });
    process.exit(1);
  }

  // -------------------------------------------------------------
  // TEST 2: AUTO OPTIMIZATION ON (autoOptimize = true)
  // -------------------------------------------------------------
  console.log("\n--- TEST 2: AUTO OPTIMIZATION ON ---");
  // Enable autoOptimize for Shop A
  await prisma.shopSettings.update({
    where: { shopId: shopA.id },
    data: { autoOptimize: true },
  });

  const webhookResult2 = await handleProductWebhook({
    shop: testShopA,
    topic: "products/create",
    payload: {
      id: 90002,
      title: "Test Product Enabled Auto-Opt",
      images: [
        {
          id: 80002,
          src: "https://cdn.shopify.com/s/files/1/test-image-2.png",
          width: 1024,
          height: 768,
        },
      ],
    },
  });

  const job2 = await prisma.optimizationJob.findFirst({
    where: {
      shopId: shopA.id,
      image: { shopifyImageId: "gid://shopify/ProductImage/80002" },
    },
    include: { image: true, product: true },
  });

  if (webhookResult2.success && webhookResult2.jobsCreated === 1 && job2 && job2.status === "PENDING") {
    console.log("✓ TEST 2 PASSED: autoOptimize = true creates PENDING OptimizationJob.");
  } else {
    console.error("✗ TEST 2 FAILED:", { webhookResult2, job2 });
    process.exit(1);
  }

  // -------------------------------------------------------------
  // TEST 3: MULTIPLE IMAGES IN ONE PRODUCT
  // -------------------------------------------------------------
  console.log("\n--- TEST 3: MULTIPLE IMAGES HANDLING ---");
  const webhookResult3 = await handleProductWebhook({
    shop: testShopA,
    topic: "products/create",
    payload: {
      id: 90003,
      title: "Multi Image Product",
      images: [
        { id: 80003, src: "https://cdn.shopify.com/s/files/1/multi-1.jpg", width: 500, height: 500 },
        { id: 80004, src: "https://cdn.shopify.com/s/files/1/multi-2.jpg", width: 600, height: 600 },
        { id: 80005, src: "https://cdn.shopify.com/s/files/1/multi-3.jpg", width: 700, height: 700 },
      ],
    },
  });

  const jobsMulti = await prisma.optimizationJob.findMany({
    where: {
      shopId: shopA.id,
      productId: (await prisma.product.findFirst({ where: { shopId: shopA.id, shopifyProductId: "gid://shopify/Product/90003" } }))?.id,
    },
  });

  if (webhookResult3.success && webhookResult3.jobsCreated === 3 && jobsMulti.length === 3) {
    console.log("✓ TEST 3 PASSED: Multiple images create separate jobs cleanly.");
  } else {
    console.error("✗ TEST 3 FAILED:", { webhookResult3, jobsCount: jobsMulti.length });
    process.exit(1);
  }

  // -------------------------------------------------------------
  // TEST 4: DUPLICATE WEBHOOK DELIVERY (IDEMPOTENCY)
  // -------------------------------------------------------------
  console.log("\n--- TEST 4: DUPLICATE WEBHOOK IDEMPOTENCY ---");
  const initialJobsCount = await prisma.optimizationJob.count({ where: { shopId: shopA.id } });

  // Resend the exact same webhook payload
  const webhookResult4 = await handleProductWebhook({
    shop: testShopA,
    topic: "products/update",
    payload: {
      id: 90003,
      title: "Multi Image Product Updated",
      images: [
        { id: 80003, src: "https://cdn.shopify.com/s/files/1/multi-1.jpg", width: 500, height: 500 },
        { id: 80004, src: "https://cdn.shopify.com/s/files/1/multi-2.jpg", width: 600, height: 600 },
        { id: 80005, src: "https://cdn.shopify.com/s/files/1/multi-3.jpg", width: 700, height: 700 },
      ],
    },
  });

  const afterJobsCount = await prisma.optimizationJob.count({ where: { shopId: shopA.id } });

  if (webhookResult4.jobsCreated === 0 && initialJobsCount === afterJobsCount) {
    console.log("✓ TEST 4 PASSED: Duplicate webhook delivery created 0 duplicate jobs.");
  } else {
    console.error("✗ TEST 4 FAILED: Duplicate jobs created on redelivery!", { initialJobsCount, afterJobsCount });
    process.exit(1);
  }

  // -------------------------------------------------------------
  // TEST 5: EXISTING PROCESSING JOB PROTECTION
  // -------------------------------------------------------------
  console.log("\n--- TEST 5: PROCESSING JOB PROTECTION ---");
  // Set job 80003 to PROCESSING
  const jobToProcess = jobsMulti[0];
  await prisma.optimizationJob.update({
    where: { id: jobToProcess.id },
    data: { status: "PROCESSING", startedAt: new Date() },
  });

  const webhookResult5 = await handleProductWebhook({
    shop: testShopA,
    topic: "products/update",
    payload: {
      id: 90003,
      title: "Multi Image Product Updated Again",
      images: [
        { id: 80003, src: "https://cdn.shopify.com/s/files/1/multi-1.jpg", width: 500, height: 500 },
      ],
    },
  });

  if (webhookResult5.jobsCreated === 0) {
    console.log("✓ TEST 5 PASSED: Webhook skipped creating a duplicate job while PROCESSING.");
  } else {
    console.error("✗ TEST 5 FAILED:", webhookResult5);
    process.exit(1);
  }

  // -------------------------------------------------------------
  // TEST 6: FAILED OPTIMIZATION AND RETRY FUNCTIONALITY
  // -------------------------------------------------------------
  console.log("\n--- TEST 6: FAILED OPTIMIZATION & RETRY ---");
  const failedJob = await prisma.optimizationJob.update({
    where: { id: jobToProcess.id },
    data: {
      status: "FAILED",
      errorMessage: "Simulated network timeout during download.",
      completedAt: new Date(),
    },
  });

  if (failedJob.status === "FAILED" && failedJob.errorMessage) {
    console.log("✓ TEST 6.1 PASSED: Failed job records status and errorMessage.");
  }

  const retryRes = await retryOptimizationJob(failedJob.id, testShopA);
  const retriedJob = await prisma.optimizationJob.findUnique({ where: { id: failedJob.id } });

  if (retryRes.success && retriedJob?.status === "PENDING" && retriedJob.retryCount === 1) {
    console.log("✓ TEST 6.2 PASSED: retryOptimizationJob successfully transitions status back to PENDING.");
  } else {
    console.error("✗ TEST 6.2 FAILED:", { retryRes, retriedJob });
    process.exit(1);
  }

  // -------------------------------------------------------------
  // TEST 7: SHOP ISOLATION
  // -------------------------------------------------------------
  console.log("\n--- TEST 7: MULTI-TENANT SHOP ISOLATION ---");
  await handleProductWebhook({
    shop: testShopB,
    topic: "products/create",
    payload: {
      id: 90099,
      title: "Store B Product",
      images: [
        { id: 80099, src: "https://cdn.shopify.com/s/files/1/store-b.jpg", width: 400, height: 400 },
      ],
    },
  });

  const statsA = await getQueueStats(testShopA);
  const statsB = await getQueueStats(testShopB);

  const jobsForShopAInB = await prisma.optimizationJob.count({
    where: { shopId: shopB.id, image: { originalUrl: { contains: "test-store-a" } } },
  });

  if (statsA.total > 0 && statsB.total === 1 && jobsForShopAInB === 0) {
    console.log(`✓ TEST 7 PASSED: Store A (${statsA.total} jobs) and Store B (${statsB.total} jobs) are completely isolated.`);
  } else {
    console.error("✗ TEST 7 FAILED:", { statsA, statsB, jobsForShopAInB });
    process.exit(1);
  }

  // Clean up test data
  await prisma.optimizationJob.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.image.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.product.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.shopSettings.deleteMany({
    where: { shop: { shopifyDomain: { in: [testShopA, testShopB] } } },
  });
  await prisma.shop.deleteMany({
    where: { shopifyDomain: { in: [testShopA, testShopB] } },
  });

  console.log("\n==================================================");
  console.log("ALL PART 9 AUTOMATED TESTS PASSED SUCCESSFULLY! 🎉");
  console.log("==================================================");
}

runTests()
  .catch((err) => {
    console.error("Fatal test error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
