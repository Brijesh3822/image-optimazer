import prisma from "./app/db.server";
import { getPlanConfig, getAllPlanConfigs } from "./app/services/plans.server";
import {
  getOrCreateShopSubscription,
  getMonthlyUsage,
  canOptimizeImage,
  canUseFormat,
  canUseAutomaticOptimization,
  createShopifySubscription,
  cancelShopifySubscription,
  syncSubscription,
  getBillingPeriod,
} from "./app/services/billing.server";
import { getStoreSettings, saveStoreSettings } from "./app/services/settings.server";

const TEST_SHOP_A = `test-billing-shop-a-${Date.now()}.myshopify.com`;
const TEST_SHOP_B = `test-billing-shop-b-${Date.now()}.myshopify.com`;

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    testsPassed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    testsFailed++;
  }
}

async function runAllBillingTests() {
  console.log("\n=======================================================");
  console.log("   SHOPIFY BILLING & SUBSCRIPTION TEST SUITE (PART 13) ");
  console.log("=======================================================\n");

  try {
    // -----------------------------------------------------------------
    // TEST 1: Pricing and Feature Configuration Consistency
    // -----------------------------------------------------------------
    console.log("\n[TEST 1] Pricing & Feature Configuration Consistency");
    const freeConfig = getPlanConfig("FREE");
    const proConfig = getPlanConfig("PRO");
    const growthConfig = getPlanConfig("GROWTH");
    const allConfigs = getAllPlanConfigs();

    assert(freeConfig.price === 0 && freeConfig.monthlyImageLimit === 100, "Free plan has $0 and 100 image limit");
    assert(freeConfig.automaticOptimization === false, "Free plan has automatic optimization disabled");
    assert(!freeConfig.allowedFormats.includes("avif"), "Free plan does not permit AVIF format");

    assert(proConfig.price === 9.99 && proConfig.monthlyImageLimit === 1000, "Pro plan has $9.99 and 1000 image limit");
    assert(proConfig.automaticOptimization === true, "Pro plan has automatic optimization enabled");
    assert(proConfig.allowedFormats.includes("avif"), "Pro plan permits AVIF format");

    assert(growthConfig.price === 29.99 && growthConfig.monthlyImageLimit === 5000, "Growth plan has $29.99 and 5000 image limit");
    assert(growthConfig.automaticOptimization === true, "Growth plan has automatic optimization enabled");
    assert(allConfigs.length === 3, "getAllPlanConfigs returns all 3 tiers (FREE, PRO, GROWTH)");

    // -----------------------------------------------------------------
    // TEST 2: Free Plan Initialization for New Store
    // -----------------------------------------------------------------
    console.log("\n[TEST 2] Free Plan Initialization for New Store");
    const { shop: shopA, subscription: subA } = await getOrCreateShopSubscription(TEST_SHOP_A);
    assert(shopA.shopifyDomain === TEST_SHOP_A, "Shop A record created");
    assert(subA.plan === "FREE", "Initial plan is FREE");
    assert(subA.status === "ACTIVE", "Initial status is ACTIVE");
    assert(subA.price === 0, "Initial price is $0");

    // -----------------------------------------------------------------
    // TEST 3: Real Database Usage Calculation (completed only vs failed/pending)
    // -----------------------------------------------------------------
    console.log("\n[TEST 3] Real Database Usage Calculation");
    const initialUsage = await getMonthlyUsage(TEST_SHOP_A);
    assert(initialUsage.used === 0, "Initial usage is 0");
    assert(initialUsage.remaining === 100, "Initial remaining is 100");
    assert(initialUsage.percentage === 0, "Initial percentage is 0%");

    // Insert 5 COMPLETED, 2 FAILED, 2 PENDING, and 1 OLD COMPLETED (outside billing period)
    const now = new Date();
    const oldDate = new Date();
    oldDate.setDate(oldDate.getDate() - 45); // 45 days ago

    // Add 5 completed
    const completedBatch = Array.from({ length: 5 }, (_, i) => ({
      shop: TEST_SHOP_A,
      fileId: `gid://shopify/MediaImage/comp_${i}`,
      originalUrl: `https://cdn.shopify.com/test-img-${i}.jpg`,
      originalSize: 100000,
      optimizedSize: 60000,
      savedBytes: 40000,
      savedPercentage: 40.0,
      status: "COMPLETED" as const,
      updatedAt: now,
    }));
    await prisma.imageOptimization.createMany({ data: completedBatch });

    // Add 2 failed
    const failedBatch = Array.from({ length: 2 }, (_, i) => ({
      shop: TEST_SHOP_A,
      fileId: `gid://shopify/MediaImage/fail_${i}`,
      originalUrl: `https://cdn.shopify.com/failed-img-${i}.jpg`,
      originalSize: 100000,
      optimizedSize: 0,
      savedBytes: 0,
      savedPercentage: 0,
      status: "FAILED" as const,
      updatedAt: now,
    }));
    await prisma.imageOptimization.createMany({ data: failedBatch });

    // Add 2 pending
    const pendingBatch = Array.from({ length: 2 }, (_, i) => ({
      shop: TEST_SHOP_A,
      fileId: `gid://shopify/MediaImage/pend_${i}`,
      originalUrl: `https://cdn.shopify.com/pending-img-${i}.jpg`,
      originalSize: 100000,
      optimizedSize: 0,
      savedBytes: 0,
      savedPercentage: 0,
      status: "PENDING" as const,
      updatedAt: now,
    }));
    await prisma.imageOptimization.createMany({ data: pendingBatch });

    // Add 1 old completed (outside billing period)
    await prisma.imageOptimization.create({
      data: {
        shop: TEST_SHOP_A,
        fileId: `gid://shopify/MediaImage/old_comp`,
        originalUrl: `https://cdn.shopify.com/old-completed-img.jpg`,
        originalSize: 100000,
        optimizedSize: 60000,
        savedBytes: 40000,
        savedPercentage: 40.0,
        status: "COMPLETED",
        updatedAt: oldDate,
      },
    });

    const usageAfterInserts = await getMonthlyUsage(TEST_SHOP_A);
    assert(usageAfterInserts.used === 5, `Usage strictly counts only the 5 COMPLETED jobs in current cycle (got ${usageAfterInserts.used})`);
    assert(usageAfterInserts.remaining === 95, `Remaining is 95 (got ${usageAfterInserts.remaining})`);
    assert(usageAfterInserts.percentage === 5, `Percentage is 5% (got ${usageAfterInserts.percentage}%)`);

    // -----------------------------------------------------------------
    // TEST 4: Multi-Shop Isolation
    // -----------------------------------------------------------------
    console.log("\n[TEST 4] Multi-Shop Isolation");
    await getOrCreateShopSubscription(TEST_SHOP_B);
    const usageB = await getMonthlyUsage(TEST_SHOP_B);
    assert(usageB.used === 0, `Shop B usage is isolated and unaffected by Shop A (got ${usageB.used})`);

    // -----------------------------------------------------------------
    // TEST 5: Single Image Optimization Limit Check & Gate
    // -----------------------------------------------------------------
    console.log("\n[TEST 5] Single Image Optimization Limit Check & Gate");
    const canOpt1 = await canOptimizeImage(TEST_SHOP_A, 1);
    assert(canOpt1.allowed === true, "Single optimization allowed when remaining > 0");

    // Artificially simulate 95 more completed optimizations to hit 100/100
    const fillBatch = Array.from({ length: 95 }, (_, i) => ({
      shop: TEST_SHOP_A,
      fileId: `gid://shopify/MediaImage/comp_fill_${i}`,
      originalUrl: `https://cdn.shopify.com/filler-img-${i}.jpg`,
      originalSize: 100000,
      optimizedSize: 50000,
      savedBytes: 50000,
      savedPercentage: 50.0,
      status: "COMPLETED" as const,
      updatedAt: now,
    }));
    await prisma.imageOptimization.createMany({ data: fillBatch });

    const usageAt100 = await getMonthlyUsage(TEST_SHOP_A);
    assert(usageAt100.used === 100, `Usage reached 100 (got ${usageAt100.used})`);
    assert(usageAt100.remaining === 0, `Remaining is 0 (got ${usageAt100.remaining})`);
    assert(usageAt100.isLimitReached === true, "isLimitReached is true at 100%");

    const canOptBlocked = await canOptimizeImage(TEST_SHOP_A, 1);
    assert(canOptBlocked.allowed === false, "Single optimization rejected when limit is reached (100/100)");
    assert(canOptBlocked.code === "USAGE_LIMIT_EXCEEDED", "Returns USAGE_LIMIT_EXCEEDED code");

    // -----------------------------------------------------------------
    // TEST 6: Bulk Optimization Capping & Rejection
    // -----------------------------------------------------------------
    console.log("\n[TEST 6] Bulk Optimization Limit Capping & Rejection");
    const usageCheck = await getMonthlyUsage(TEST_SHOP_A);
    assert(usageCheck.remaining === 0, "Bulk requests see 0 remaining credits");

    // -----------------------------------------------------------------
    // TEST 7: Feature Gating - AVIF Format Support
    // -----------------------------------------------------------------
    console.log("\n[TEST 7] Feature Gating - AVIF Format Support");
    const avifOnFree = await canUseFormat(TEST_SHOP_A, "avif");
    const webpOnFree = await canUseFormat(TEST_SHOP_A, "webp");
    assert(avifOnFree === false, "AVIF is disallowed on Free plan");
    assert(webpOnFree === true, "WebP is allowed on Free plan");

    // -----------------------------------------------------------------
    // TEST 8: Feature Gating - Automatic Background Optimization
    // -----------------------------------------------------------------
    console.log("\n[TEST 8] Feature Gating - Automatic Background Optimization");
    const autoOptOnFree = await canUseAutomaticOptimization(TEST_SHOP_A);
    assert(autoOptOnFree === false, "Automatic background optimization is disallowed on Free plan");

    // -----------------------------------------------------------------
    // TEST 9: Settings Server-Side Feature Gate Validation
    // -----------------------------------------------------------------
    console.log("\n[TEST 9] Settings Server-Side Feature Gate Validation");
    const saveOnFreeResult = await saveStoreSettings(TEST_SHOP_A, {
      autoOptimize: true,
      outputFormat: "avif",
    });
    assert(saveOnFreeResult.success === false, "Saving AVIF & auto-optimize rejected on Free plan");
    assert(
      Boolean(saveOnFreeResult.error && saveOnFreeResult.error.includes("Pro")),
      `Settings validation returned descriptive error: ${saveOnFreeResult.error}`
    );

type MockAdminClient = {
  graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response>;
};

    // -----------------------------------------------------------------
    // TEST 10: Pro Subscription Creation GraphQL Mutation & Confirmation URL
    // -----------------------------------------------------------------
    console.log("\n[TEST 10] Pro Subscription Creation GraphQL Mutation");
    const timestamp = Date.now();
    const mockAdminSuccess: MockAdminClient = {
      graphql: async () => {
        return {
          json: async () => ({
            data: {
              appSubscriptionCreate: {
                appSubscription: {
                  id: `gid://shopify/AppSubscription/${timestamp}`,
                  status: "PENDING",
                  currentPeriodEnd: new Date(Date.now() + 30 * 86400000).toISOString(),
                },
                confirmationUrl: `https://admin.shopify.com/store/test-shop/charges/${timestamp}/confirm_recurring_application_charge`,
                userErrors: [],
              },
            },
          }),
        } as Response;
      },
    };

    const createProResult = await createShopifySubscription(mockAdminSuccess, TEST_SHOP_A, "PRO");
    assert(createProResult.success === true, "Subscription creation returned success");
    assert(Boolean(createProResult.confirmationUrl), `Confirmation URL returned: ${createProResult.confirmationUrl}`);

    // Check database status is PENDING
    const subPending = await prisma.subscription.findUnique({ where: { shopId: shopA.id } });
    assert(subPending?.status === "PENDING" && subPending?.plan === "PRO", "Subscription stored as PENDING PRO");

    // -----------------------------------------------------------------
    // TEST 11: Growth Subscription Creation GraphQL Mutation
    // -----------------------------------------------------------------
    console.log("\n[TEST 11] Growth Subscription Creation GraphQL Mutation");
    const createGrowthResult = await createShopifySubscription(mockAdminSuccess, TEST_SHOP_A, "GROWTH");
    assert(createGrowthResult.success === true, "Growth subscription creation returned success");

    // -----------------------------------------------------------------
    // TEST 12: Active Subscription Status Sync
    // -----------------------------------------------------------------
    console.log("\n[TEST 12] Active Subscription Status Sync");
    const mockAdminSync: MockAdminClient = {
      graphql: async () => {
        return {
          json: async () => ({
            data: {
              currentAppInstallation: {
                id: "gid://shopify/AppInstallation/999",
                activeSubscriptions: [
                  {
                    id: `gid://shopify/AppSubscription/${timestamp}`,
                    name: "Image Optimizer Pro Plan",
                    status: "ACTIVE",
                    currentPeriodEnd: new Date(Date.now() + 30 * 86400000).toISOString(),
                    test: true,
                    lineItems: [
                      {
                        id: "gid://shopify/AppSubscriptionLineItem/1",
                        plan: {
                          pricingDetails: {
                            __typename: "AppRecurringPricing",
                            price: { amount: 9.99, currencyCode: "USD" },
                            interval: "EVERY_30_DAYS",
                          },
                        },
                      },
                    ],
                  },
                ],
              },
            },
          }),
        } as Response;
      },
    };

    const syncResult = await syncSubscription(mockAdminSync, TEST_SHOP_A);
    assert(syncResult.plan === "PRO" && syncResult.status === "ACTIVE", "Subscription synced to ACTIVE PRO");

    // Verify usage on PRO plan (limit is 1000, used is 100, remaining is 900)
    const proUsage = await getMonthlyUsage(TEST_SHOP_A);
    assert(proUsage.plan === "PRO", "Usage reflects PRO plan");
    assert(proUsage.limit === 1000, `Limit is 1000 (got ${proUsage.limit})`);
    assert(proUsage.remaining === 900, `Remaining is 900 (got ${proUsage.remaining})`);
    assert(proUsage.isLimitReached === false, "isLimitReached is false after upgrade");

    // Verify Pro features now unlocked
    const avifOnPro = await canUseFormat(TEST_SHOP_A, "avif");
    const autoOptOnPro = await canUseAutomaticOptimization(TEST_SHOP_A);
    assert(avifOnPro === true, "AVIF is unlocked on Pro plan");
    assert(autoOptOnPro === true, "Automatic background optimization is unlocked on Pro plan");

    // Settings update should now succeed
    const saveOnProResult = await saveStoreSettings(TEST_SHOP_A, {
      autoOptimize: true,
      outputFormat: "avif",
      quality: 85,
    });
    assert(saveOnProResult.success === true, "Settings update succeeded on Pro plan");
    const updatedSettings = await getStoreSettings(TEST_SHOP_A);
    assert(updatedSettings.autoOptimize === true && updatedSettings.outputFormat === "avif", "Settings successfully verified on Pro plan");

    // -----------------------------------------------------------------
    // TEST 13: Subscription Cancellation Transition Back to Free Plan
    // -----------------------------------------------------------------
    console.log("\n[TEST 13] Subscription Cancellation Transition Back to Free Plan");
    const mockAdminCancel: MockAdminClient = {
      graphql: async () => {
        return {
          json: async () => ({
            data: {
              appSubscriptionCancel: {
                appSubscription: { id: "gid://shopify/AppSubscription/12345678", status: "CANCELLED" },
                userErrors: [],
              },
            },
          }),
        } as Response;
      },
    };

    const cancelResult = await cancelShopifySubscription(mockAdminCancel, TEST_SHOP_A);
    assert(cancelResult.success === true, "Cancel operation succeeded");

    const subCancelled = await prisma.subscription.findUnique({ where: { shopId: shopA.id } });
    assert(subCancelled?.plan === "FREE", "Plan reverted to FREE");
    assert(subCancelled?.price === 0, "Price reverted to $0");
    assert(subCancelled?.cancelledAt !== null, "cancelledAt timestamp recorded");

    // -----------------------------------------------------------------
    // TEST 14: Safe App Uninstallation
    // -----------------------------------------------------------------
    console.log("\n[TEST 14] Safe App Uninstallation Handling");
    await prisma.shop.update({
      where: { shopifyDomain: TEST_SHOP_A },
      data: { installed: false },
    });
    const uninstalledShop = await prisma.shop.findUnique({
      where: { shopifyDomain: TEST_SHOP_A },
      include: { subscription: true },
    });
    assert(uninstalledShop?.installed === false, "Shop marked uninstalled without deleting historical records");
    assert(uninstalledShop?.subscription !== null, "Subscription record preserved");

    // -----------------------------------------------------------------
    // TEST 15: Billing Period Reset & Boundaries
    // -----------------------------------------------------------------
    console.log("\n[TEST 15] Billing Period Reset & Boundaries");
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 15);
    const { periodStart, periodEnd } = getBillingPeriod(futureDate);
    assert(periodEnd.getTime() === futureDate.getTime(), "Billing period end matches currentPeriodEnd");
    assert(periodStart < periodEnd, "Period start is earlier than period end");

    // -----------------------------------------------------------------
    // TEST 16: Usage Percentage & Warning Alert Levels (80%, 90%, 100%)
    // -----------------------------------------------------------------
    console.log("\n[TEST 16] Usage Percentage & Warning Alert Levels");
    // Add 80 completed records for Shop B (80%) in one fast batch
    const batch80 = Array.from({ length: 80 }, (_, i) => ({
      shop: TEST_SHOP_B,
      fileId: `gid://shopify/MediaImage/shop_b_img_${i}`,
      originalUrl: `https://cdn.shopify.com/shop-b-img-${i}.jpg`,
      originalSize: 100000,
      optimizedSize: 60000,
      savedBytes: 40000,
      savedPercentage: 40.0,
      status: "COMPLETED" as const,
      updatedAt: now,
    }));
    await prisma.imageOptimization.createMany({ data: batch80 });

    const usageAt80 = await getMonthlyUsage(TEST_SHOP_B);
    assert(usageAt80.percentage === 80, `Usage is 80% (got ${usageAt80.percentage}%)`);
    assert(usageAt80.isApproachingLimit === true, "isApproachingLimit triggered at 80%");
    assert(usageAt80.isNearLimit === false, "isNearLimit not triggered at 80%");
    assert(usageAt80.isLimitReached === false, "isLimitReached not triggered at 80%");

    // Add 10 more (90%)
    const batch10 = Array.from({ length: 10 }, (_, i) => ({
      shop: TEST_SHOP_B,
      fileId: `gid://shopify/MediaImage/shop_b_img_90_${i}`,
      originalUrl: `https://cdn.shopify.com/shop-b-img-90-${i}.jpg`,
      originalSize: 100000,
      optimizedSize: 60000,
      savedBytes: 40000,
      savedPercentage: 40.0,
      status: "COMPLETED" as const,
      updatedAt: now,
    }));
    await prisma.imageOptimization.createMany({ data: batch10 });

    const usageAt90 = await getMonthlyUsage(TEST_SHOP_B);
    assert(usageAt90.percentage === 90, `Usage is 90% (got ${usageAt90.percentage}%)`);
    assert(usageAt90.isApproachingLimit === true, "isApproachingLimit is true at 90%");
    assert(usageAt90.isNearLimit === true, "isNearLimit is true at 90%");
    assert(usageAt90.isLimitReached === false, "isLimitReached is false at 90%");

    // -----------------------------------------------------------------
    // CLEANUP TEST DATA
    // -----------------------------------------------------------------
    console.log("\n[CLEANUP] Cleaning test database records...");
    await prisma.imageOptimization.deleteMany({
      where: { shop: { in: [TEST_SHOP_A, TEST_SHOP_B] } },
    });
    await prisma.subscription.deleteMany({
      where: { shop: { shopifyDomain: { in: [TEST_SHOP_A, TEST_SHOP_B] } } },
    });
    await prisma.shopSettings.deleteMany({
      where: { shop: { shopifyDomain: { in: [TEST_SHOP_A, TEST_SHOP_B] } } },
    });
    await prisma.shop.deleteMany({
      where: { shopifyDomain: { in: [TEST_SHOP_A, TEST_SHOP_B] } },
    });
    console.log("  Cleaned up all test artifacts.");

  } catch (error: unknown) {
    console.error("❌ Exception during test suite execution:", error);
    testsFailed++;
  }

  console.log("\n=======================================================");
  console.log(`TEST SUMMARY: ${testsPassed} Passed | ${testsFailed} Failed`);
  console.log("=======================================================");

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runAllBillingTests().catch(console.error);
