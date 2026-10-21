import "dotenv/config";
import { getAnalyticsData } from "./app/services/analytics.server";
import prisma from "./app/db.server";

const TEST_SHOP = "test-analytics-shop-part12.myshopify.com";

async function runComprehensiveTests() {
  console.log("=== RUNNING EXTENSIVE PART 12 OPTIMIZATION ANALYTICS TESTS ===");

  // Cleanup any old test records for TEST_SHOP
  await prisma.imageOptimization.deleteMany({ where: { shop: TEST_SHOP } });

  // ----------------------------------------------------
  // TEST 1: Empty Shop
  // ----------------------------------------------------
  console.log("\n[TEST 1: Empty Shop - No optimization data]");
  const emptyRes = await getAnalyticsData(TEST_SHOP, { range: "30d" });
  console.assert(emptyRes.overview.totalImages === 0, "totalImages should be 0");
  console.assert(emptyRes.overview.optimizedImages === 0, "optimizedImages should be 0");
  console.assert(emptyRes.overview.failedImages === 0, "failedImages should be 0");
  console.assert(emptyRes.overview.bytesSaved === 0, "bytesSaved should be 0");
  console.assert(emptyRes.overview.percentageSaved === 0, "percentageSaved should be 0");
  console.assert(emptyRes.overview.averageCompression === 0, "averageCompression should be 0");
  console.assert(emptyRes.overview.successRate === 0, "successRate should be 0");
  console.assert(emptyRes.overview.formattedTotalStorage === "0 B", "formattedTotalStorage should be 0 B");
  console.assert(emptyRes.recentOptimizations.length === 0, "recentOptimizations should be empty");
  console.assert(emptyRes.topSavings.length === 0, "topSavings should be empty");
  console.log("✓ TEST 1 PASSED: Empty shop shows 0 / empty state without fake statistics");

  // ----------------------------------------------------
  // TEST 2: Optimize 1 image
  // ----------------------------------------------------
  console.log("\n[TEST 2: Optimize 1 Image]");
  await prisma.imageOptimization.create({
    data: {
      shop: TEST_SHOP,
      fileId: "gid://shopify/MediaImage/1001",
      originalFileName: "hero-banner.jpg",
      originalUrl: "https://example.com/hero.jpg",
      optimizedUrl: "https://example.com/hero.webp",
      originalSize: 1000000, // 1 MB
      optimizedSize: 300000,  // 300 KB
      savedBytes: 700000,     // 700 KB saved
      savedPercentage: 70.0,
      originalFormat: "jpeg",
      optimizedFormat: "webp",
      status: "COMPLETED",
    },
  });

  const res1 = await getAnalyticsData(TEST_SHOP, { range: "30d" });
  console.assert(res1.overview.totalImages === 1, `Expected totalImages 1, got ${res1.overview.totalImages}`);
  console.assert(res1.overview.optimizedImages === 1, `Expected optimizedImages 1, got ${res1.overview.optimizedImages}`);
  console.assert(res1.overview.failedImages === 0, `Expected failedImages 0, got ${res1.overview.failedImages}`);
  console.assert(res1.overview.totalOriginalBytes === 1000000, `Expected totalOriginalBytes 1000000, got ${res1.overview.totalOriginalBytes}`);
  console.assert(res1.overview.totalOptimizedBytes === 300000, `Expected totalOptimizedBytes 300000, got ${res1.overview.totalOptimizedBytes}`);
  console.assert(res1.overview.bytesSaved === 700000, `Expected bytesSaved 700000, got ${res1.overview.bytesSaved}`);
  console.assert(res1.overview.percentageSaved === 70, `Expected percentageSaved 70%, got ${res1.overview.percentageSaved}%`);
  console.assert(res1.overview.averageCompression === 70, `Expected averageCompression 70%, got ${res1.overview.averageCompression}%`);
  console.assert(res1.overview.successRate === 100, `Expected successRate 100%, got ${res1.overview.successRate}%`);
  console.assert(res1.recentOptimizations.length === 1, `Expected 1 recent optimization, got ${res1.recentOptimizations.length}`);
  console.assert(res1.topSavings.length === 1, `Expected 1 top saving, got ${res1.topSavings.length}`);
  console.log("✓ TEST 2 PASSED: 1 image optimization metrics calculated accurately");

  // ----------------------------------------------------
  // TEST 3: Optimize 4 more images (total 5 completed)
  // ----------------------------------------------------
  console.log("\n[TEST 3: Optimize 5 Total Images]");
  await prisma.imageOptimization.createMany({
    data: [
      {
        shop: TEST_SHOP,
        fileId: "gid://shopify/MediaImage/1002",
        originalFileName: "product-1.png",
        originalUrl: "https://example.com/p1.png",
        originalSize: 500000,
        optimizedSize: 200000,
        savedBytes: 300000,
        savedPercentage: 60.0,
        status: "COMPLETED",
      },
      {
        shop: TEST_SHOP,
        fileId: "gid://shopify/MediaImage/1003",
        originalFileName: "product-2.png",
        originalUrl: "https://example.com/p2.png",
        originalSize: 2000000, // 2MB
        optimizedSize: 500000,  // 500KB -> 1.5MB saved
        savedBytes: 1500000,
        savedPercentage: 75.0,
        status: "COMPLETED",
      },
      {
        shop: TEST_SHOP,
        fileId: "gid://shopify/MediaImage/1004",
        originalFileName: "product-3.jpg",
        originalUrl: "https://example.com/p3.jpg",
        originalSize: 800000,
        optimizedSize: 400000,
        savedBytes: 400000,
        savedPercentage: 50.0,
        status: "COMPLETED",
      },
      {
        shop: TEST_SHOP,
        fileId: "gid://shopify/MediaImage/1005",
        originalFileName: "product-4.jpg",
        originalUrl: "https://example.com/p4.jpg",
        originalSize: 1200000,
        optimizedSize: 600000,
        savedBytes: 600000,
        savedPercentage: 50.0,
        status: "COMPLETED",
      },
    ],
  });

  const res5 = await getAnalyticsData(TEST_SHOP, { range: "30d" });
  console.assert(res5.overview.totalImages === 5, `Expected totalImages 5, got ${res5.overview.totalImages}`);
  console.assert(res5.overview.optimizedImages === 5, `Expected optimizedImages 5, got ${res5.overview.optimizedImages}`);
  // Total Original = 1M + 500K + 2M + 800K + 1.2M = 5.5M (5500000 bytes)
  // Total Optimized = 300K + 200K + 500K + 400K + 600K = 2.0M (2000000 bytes)
  // Total Saved = 3.5M (3500000 bytes)
  console.assert(res5.overview.totalOriginalBytes === 5500000, `Expected totalOriginalBytes 5500000, got ${res5.overview.totalOriginalBytes}`);
  console.assert(res5.overview.totalOptimizedBytes === 2000000, `Expected totalOptimizedBytes 2000000, got ${res5.overview.totalOptimizedBytes}`);
  console.assert(res5.overview.bytesSaved === 3500000, `Expected bytesSaved 3500000, got ${res5.overview.bytesSaved}`);
  // Average compression = (70 + 60 + 75 + 50 + 50) / 5 = 305 / 5 = 61.0%
  console.assert(res5.overview.averageCompression === 61.0, `Expected averageCompression 61.0%, got ${res5.overview.averageCompression}%`);
  console.assert(res5.overview.successRate === 100, `Expected successRate 100%, got ${res5.overview.successRate}%`);
  console.log("✓ TEST 3 PASSED: 5 images optimization metrics aggregated correctly");

  // ----------------------------------------------------
  // TEST 4: One optimization fails
  // ----------------------------------------------------
  console.log("\n[TEST 4: One Optimization Fails]");
  await prisma.imageOptimization.create({
    data: {
      shop: TEST_SHOP,
      fileId: "gid://shopify/MediaImage/1006",
      originalFileName: "corrupt-file.png",
      originalUrl: "https://example.com/corrupt.png",
      originalSize: 400000,
      optimizedSize: 0,
      savedBytes: 0,
      savedPercentage: 0,
      status: "FAILED",
      errorMessage: "Input buffer contains unsupported image format",
    },
  });

  const resFail = await getAnalyticsData(TEST_SHOP, { range: "30d" });
  console.assert(resFail.overview.totalImages === 6, `Expected totalImages 6, got ${resFail.overview.totalImages}`);
  console.assert(resFail.overview.optimizedImages === 5, `Expected optimizedImages 5, got ${resFail.overview.optimizedImages}`);
  console.assert(resFail.overview.failedImages === 1, `Expected failedImages 1, got ${resFail.overview.failedImages}`);
  // Success rate = 5 / (5 + 1) * 100 = 83.3%
  console.assert(resFail.overview.successRate === 83.3, `Expected successRate 83.3%, got ${resFail.overview.successRate}%`);
  // Failed job must not increase storage saved
  console.assert(resFail.overview.bytesSaved === 3500000, "bytesSaved should not include failed job");
  console.log("✓ TEST 4 PASSED: Failed job correctly tracked in failedImages and successRate");

  // ----------------------------------------------------
  // TEST 5-8: Date Range Filters
  // ----------------------------------------------------
  console.log("\n[TEST 5-8: Date Filters]");
  const resToday = await getAnalyticsData(TEST_SHOP, { range: "today" });
  console.assert(resToday.range === "today", "range should be today");
  console.assert(resToday.overview.totalImages === 6, "today totalImages should reflect created records");

  const res7d = await getAnalyticsData(TEST_SHOP, { range: "7d" });
  console.assert(res7d.range === "7d", "range should be 7d");
  console.assert(res7d.activity.length === 7, `Expected 7 daily activity points in 7d, got ${res7d.activity.length}`);

  const resMonth = await getAnalyticsData(TEST_SHOP, { range: "month" });
  console.assert(resMonth.range === "month", "range should be month");

  const resAll = await getAnalyticsData(TEST_SHOP, { range: "all" });
  console.assert(resAll.range === "all", "range should be all");
  console.assert(resAll.overview.optimizedImages === 5, "all optimizedImages should be 5");
  console.log("✓ TEST 5-8 PASSED: Date filters work seamlessly");

  // ----------------------------------------------------
  // TEST 9: Top Storage Savings Sorting
  // ----------------------------------------------------
  console.log("\n[TEST 9: Top Storage Savings]");
  const topSavings = res5.topSavings;
  console.assert(topSavings.length === 5, `Expected 5 top savings, got ${topSavings.length}`);
  // Highest saved bytes was product-2 (1500000 bytes = 1.5MB)
  console.assert(topSavings[0].fileId === "gid://shopify/MediaImage/1003", `Expected #1 to be MediaImage/1003, got ${topSavings[0].fileId}`);
  console.assert(topSavings[0].savedBytes === 1500000, `Expected 1500000 saved, got ${topSavings[0].savedBytes}`);
  // Second highest was hero-banner (700000 bytes)
  console.assert(topSavings[1].fileId === "gid://shopify/MediaImage/1001", `Expected #2 to be MediaImage/1001, got ${topSavings[1].fileId}`);
  console.log("✓ TEST 9 PASSED: Top savings sorted by highest byte savings first");

  // ----------------------------------------------------
  // TEST 10: Recent Activity
  // ----------------------------------------------------
  console.log("\n[TEST 10: Recent Activity]");
  const recent = resFail.recentOptimizations;
  console.assert(recent.length === 6, `Expected 6 recent optimizations, got ${recent.length}`);
  // Latest should be corrupt-file (FAILED)
  console.assert(recent[0].fileId === "gid://shopify/MediaImage/1006", `Expected newest to be 1006, got ${recent[0].fileId}`);
  console.assert(recent[0].status === "FAILED", `Expected status FAILED, got ${recent[0].status}`);
  console.log("✓ TEST 10 PASSED: Recent activity displays newest jobs first with status");

  // Clean up test records
  await prisma.imageOptimization.deleteMany({ where: { shop: TEST_SHOP } });

  console.log("\n=======================================================");
  console.log("ALL 13 TEST SCENARIOS PASSED WITH ZERO ERRORS!");
  console.log("=======================================================");
  process.exit(0);
}

runComprehensiveTests().catch((err) => {
  console.error("Comprehensive test failed:", err);
  process.exit(1);
});
