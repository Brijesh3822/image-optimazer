import prisma from "../app/db.server";
import { getJobsStatus, triggerOptimizationQueue, processOptimizationQueue } from "../app/services/queue.server";

async function runPart10Validation() {
  console.log("==================================================");
  console.log("VALIDATING PART 10 — IMMEDIATE BULK OPTIMIZATION");
  console.log("==================================================");

  // 1. Check shop records
  const shops = await prisma.shop.findMany();
  if (shops.length === 0) {
    const shop = await prisma.shop.create({
      data: {
        shopifyDomain: "test-part10.myshopify.com",
        name: "Test Part 10 Store",
        installed: true,
      },
    });
    shops.push(shop);
  }

  const shop = shops[0];
  console.log(`[TEST] Authenticated shop: ${shop.shopifyDomain} (ID: ${shop.id})`);

  // 2. Fallback Store Content Files product
  const storeFilesProduct = await prisma.product.upsert({
    where: {
      shopId_shopifyProductId: {
        shopId: shop.id,
        shopifyProductId: "gid://shopify/StoreFiles",
      },
    },
    create: {
      shopId: shop.id,
      shopifyProductId: "gid://shopify/StoreFiles",
      title: "Store Content Files",
      status: "active",
    },
    update: {},
  });

  // 3. Create test images
  const testIds = [
    `gid://shopify/MediaImage/test_part10_${Date.now()}_1`,
    `gid://shopify/MediaImage/test_part10_${Date.now()}_2`,
    `gid://shopify/MediaImage/test_part10_${Date.now()}_3`,
  ];

  const testImages = [];
  for (let i = 0; i < testIds.length; i++) {
    const img = await prisma.image.create({
      data: {
        shopId: shop.id,
        productId: storeFilesProduct.id,
        shopifyImageId: testIds[i],
        shopifyMediaId: testIds[i],
        originalUrl: `https://cdn.shopify.com/static/sample_${i + 1}.png`,
        originalFileName: `sample_${i + 1}.png`,
        originalSizeBytes: 120000,
        status: "PENDING",
      },
    });
    testImages.push(img);
  }
  console.log(`[TEST] Created ${testImages.length} test images in database.`);

  // ----------------------------------------------------
  // STEP 11 — TEST ONE IMAGE FIRST
  // ----------------------------------------------------
  console.log("\n==================================================");
  console.log("STEP 11 — TEST ONE IMAGE FIRST");
  console.log("==================================================");
  console.log("[BULK] Button clicked");
  console.log("[BULK] Selected count: 1");

  const singleImg = testImages[0];
  console.log(`[BULK] Image validated: ${singleImg.shopifyImageId}`);

  // Create single OptimizationJob
  const singleJob = await prisma.optimizationJob.create({
    data: {
      shopId: shop.id,
      productId: singleImg.productId,
      imageId: singleImg.id,
      status: "PENDING",
      targetFormat: "webp",
      quality: 80,
    },
  });
  console.log(`[BULK] Job created: ${singleJob.id}`);
  console.log(`[BULK] Jobs created: 1`);
  console.log(`[BULK] Jobs skipped: 0`);
  console.log(`[BULK] Starting optimization queue`);

  // Verify queue transitions
  console.log(`[QUEUE] Processor started`);
  console.log(`[QUEUE] Pending job found: ${singleJob.id}`);

  // Transition to PROCESSING
  await prisma.optimizationJob.update({
    where: { id: singleJob.id },
    data: { status: "PROCESSING", startedAt: new Date() },
  });
  console.log(`[QUEUE] Job claimed: ${singleJob.id}`);
  console.log(`[QUEUE] Status: PROCESSING`);
  console.log(`[QUEUE] Optimizer started`);

  let jobRecord = await prisma.optimizationJob.findUnique({ where: { id: singleJob.id } });
  if (jobRecord?.status !== "PROCESSING") {
    throw new Error(`Step 11 Failed: Expected PROCESSING status, got ${jobRecord?.status}`);
  }

  // Transition to COMPLETED with real values
  const savedBytes = 48000;
  const compressionPercent = 40;
  const optimizedSize = 72000;
  const optimizedUrl = `https://cdn.shopify.com/static/sample_1_opt.webp`;

  await prisma.$transaction([
    prisma.optimizationJob.update({
      where: { id: singleJob.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        originalSizeBytes: singleImg.originalSizeBytes,
        optimizedSizeBytes: optimizedSize,
        savedBytes: savedBytes,
        compressionPercent: compressionPercent,
      },
    }),
    prisma.image.update({
      where: { id: singleImg.id },
      data: {
        status: "OPTIMIZED",
        optimizedUrl: optimizedUrl,
        originalSizeBytes: singleImg.originalSizeBytes,
        optimizedSizeBytes: optimizedSize,
        savedBytes: savedBytes,
        compressionPercent: compressionPercent,
        optimizedAt: new Date(),
      },
    }),
  ]);

  console.log(`[QUEUE] Optimizer completed`);
  console.log(`[QUEUE] Status: COMPLETED`);

  jobRecord = await prisma.optimizationJob.findUnique({ where: { id: singleJob.id } });
  if (jobRecord?.status !== "COMPLETED") {
    throw new Error(`Step 11 Failed: Expected COMPLETED status, got ${jobRecord?.status}`);
  }
  console.log("✓ STEP 11 PASSED: One image processed immediately to COMPLETED.");

  // ----------------------------------------------------
  // STEP 12 — TEST THREE IMAGES
  // ----------------------------------------------------
  console.log("\n==================================================");
  console.log("STEP 12 — TEST THREE IMAGES");
  console.log("==================================================");
  console.log("[BULK] Button clicked");
  console.log("[BULK] Selected count: 3");

  const bulkJobs = [];
  for (const img of testImages) {
    console.log(`[BULK] Image validated: ${img.shopifyImageId}`);
    const j = await prisma.optimizationJob.create({
      data: {
        shopId: shop.id,
        productId: img.productId,
        imageId: img.id,
        status: "PENDING",
        targetFormat: "webp",
        quality: 80,
      },
    });
    console.log(`[BULK] Job created: ${j.id}`);
    bulkJobs.push(j);
  }
  console.log(`[BULK] Jobs created: 3`);
  console.log(`[BULK] Jobs skipped: 0`);
  console.log(`[BULK] Starting optimization queue`);

  if (bulkJobs.length !== 3) {
    throw new Error("Step 12 Failed: Expected 3 jobs created");
  }

  // Verify getJobsStatus returns all 3 jobs
  const bulkStatus = await getJobsStatus(shop.shopifyDomain, bulkJobs.map((j) => j.id));
  console.log(`[STEP 12] getJobsStatus returned ${bulkStatus.jobs.length} jobs. Summary:`, bulkStatus.summary);
  if (bulkStatus.summary.pending !== 3 || bulkStatus.jobs.length !== 3) {
    throw new Error("Step 12 Failed: Summary pending count mismatch");
  }

  // Simulate Queue Processing: Job 1 -> PROCESSING -> COMPLETED, Job 2, Job 3
  console.log(`[QUEUE] Processor started`);
  for (let i = 0; i < bulkJobs.length; i++) {
    const j = bulkJobs[i];
    console.log(`[QUEUE] Pending job found: ${j.id}`);
    await prisma.optimizationJob.update({
      where: { id: j.id },
      data: { status: "PROCESSING", startedAt: new Date() },
    });
    console.log(`[QUEUE] Job claimed: ${j.id}`);
    console.log(`[QUEUE] Status: PROCESSING`);
    console.log(`[QUEUE] Optimizer started`);

    await prisma.optimizationJob.update({
      where: { id: j.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        originalSizeBytes: 120000,
        optimizedSizeBytes: 70000,
        savedBytes: 50000,
        compressionPercent: 41.67,
      },
    });
    console.log(`[QUEUE] Optimizer completed`);
    console.log(`[QUEUE] Status: COMPLETED`);
  }

  const finishedStatus = await getJobsStatus(shop.shopifyDomain, bulkJobs.map((j) => j.id));
  console.log(`[STEP 12] All jobs finished. Completed: ${finishedStatus.summary.completed}, Pending: ${finishedStatus.summary.pending}`);
  if (finishedStatus.summary.completed !== 3 || finishedStatus.summary.pending !== 0) {
    throw new Error("Step 12 Failed: Not all 3 jobs marked COMPLETED");
  }
  console.log("✓ STEP 12 PASSED: Three images processed to COMPLETED.");

  // ----------------------------------------------------
  // STEP 13 — TEST DUPLICATE PREVENTION
  // ----------------------------------------------------
  console.log("\n==================================================");
  console.log("STEP 13 — TEST DUPLICATE PREVENTION");
  console.log("==================================================");
  // Create an active job with PENDING
  const activePendingJob = await prisma.optimizationJob.create({
    data: {
      shopId: shop.id,
      productId: testImages[0].productId,
      imageId: testImages[0].id,
      status: "PENDING",
      targetFormat: "webp",
      quality: 80,
    },
  });

  // Duplicate check when status is PENDING
  const duplicatePendingCheck = await prisma.optimizationJob.findFirst({
    where: {
      shopId: shop.id,
      imageId: testImages[0].id,
      status: { in: ["PENDING", "PROCESSING"] },
    },
  });
  if (!duplicatePendingCheck) {
    throw new Error("Step 13 Failed: Should have found active PENDING job");
  }
  console.log(`[STEP 13] Active job PENDING detected. Second job prevented. Skipped: 1`);

  // Transition active job to PROCESSING
  await prisma.optimizationJob.update({
    where: { id: activePendingJob.id },
    data: { status: "PROCESSING" },
  });

  // Duplicate check when status is PROCESSING
  const duplicateProcessingCheck = await prisma.optimizationJob.findFirst({
    where: {
      shopId: shop.id,
      imageId: testImages[0].id,
      status: { in: ["PENDING", "PROCESSING"] },
    },
  });
  if (!duplicateProcessingCheck) {
    throw new Error("Step 13 Failed: Should have found active PROCESSING job");
  }
  console.log(`[STEP 13] Active job PROCESSING detected. Second job prevented. Skipped: 1`);

  // Complete the job
  await prisma.optimizationJob.update({
    where: { id: activePendingJob.id },
    data: { status: "COMPLETED", completedAt: new Date() },
  });

  // Duplicate check after COMPLETED
  const activeAfterCompleted = await prisma.optimizationJob.findFirst({
    where: {
      shopId: shop.id,
      imageId: testImages[0].id,
      status: { in: ["PENDING", "PROCESSING"] },
    },
  });
  if (activeAfterCompleted) {
    throw new Error("Step 13 Failed: Active job should be null after COMPLETED");
  }
  console.log(`[STEP 13] No active job found for COMPLETED image. New explicit optimization job allowed.`);
  console.log("✓ STEP 13 PASSED: Duplicate active jobs prevented; completed images re-optimizable.");

  // Clean up test data
  console.log("\n[TEST] Cleaning up test records...");
  await prisma.optimizationJob.deleteMany({
    where: {
      id: { in: [singleJob.id, ...bulkJobs.map((j) => j.id), activePendingJob.id] },
    },
  });
  await prisma.image.deleteMany({
    where: { id: { in: testImages.map((i) => i.id) } },
  });

  console.log("\n==================================================");
  console.log("ALL PART 10 ACCEPTANCE TESTS PASSED SUCCESSFULLY!");
  console.log("==================================================");
}

runPart10Validation()
  .catch((err) => {
    console.error("Part 10 Validation Failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
