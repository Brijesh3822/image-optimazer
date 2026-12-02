// Safety guard: ensure zero connections to external/baseline PostgreSQL databases
process.env.DATABASE_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.DIRECT_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.ALLOW_TEST_LOOPBACK = "true";
process.env.NODE_ENV = "test";

import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  PLAN_CONFIGS,
  getAllPlanConfigs,
  getPlanConfig,
  parsePlanTier,
  normalizeSubscriptionStatus,
  isValidSubscriptionTransition,
  resolveEffectivePlanTier,
  needsSubscriptionResync,
  type MonthlyUsageInfo,
  type PlanTierType,
} from "../app/types/billing";
import {
  getBillingPeriod,
  getMonthlyUsage,
  canOptimizeImage,
  canUseFormat,
  canUseAutomaticOptimization,
  getActivePlanConfig,
  revalidateWorkerJobPermissions,
  createShopifySubscription,
  cancelShopifySubscription,
  syncSubscription,
  resolveSafeBillingReturnUrl,
  inferPlanTierFromShopifySubscription,
  type PrismaBillingClient,
} from "../app/services/billing.server";
import {
  handleAppSubscriptionWebhook,
  type PrismaBillingWebhookClient,
} from "../app/services/billingWebhook.server";
import { retryFailedJobs, retryOptimizationJob } from "../app/services/queue.server";
import { WebhookIdempotencyStore } from "../app/utils/webhookIdempotency.server";
import { resetAllShopThrottleCooldowns } from "../app/services/shopifyRetry.server";
import { BillingCard } from "../app/components/BillingCard";
import { OptimizationSettingsCard } from "../app/components/OptimizationSettingsCard";

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

let passedCount = 0;

async function runTest(name: string, fn: () => Promise<void> | void): Promise<void> {
  resetAllShopThrottleCooldowns();
  await fn();
  passedCount++;
  console.log(`PASS [${passedCount}] ${name}`);
}

function makeJsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

interface MockSubState {
  id: string;
  shopId: string;
  shopifySubscriptionId: string | null;
  plan: PlanTierType | string;
  status: string;
  billingInterval: string;
  price: number;
  currency: string;
  currentPeriodEnd: Date | null;
  activatedAt: Date | null;
  cancelledAt: Date | null;
  updatedAt: Date;
}

function createStatefulMockDb(options?: {
  installed?: boolean;
  shopMissing?: boolean;
  initialSub?: Partial<MockSubState> | null;
  jobRows?: Array<{
    status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED";
    savedBytes?: number | null;
    errorMessage?: string | null;
    image?: { shopifyImageId: string; shopifyMediaId: string | null };
  }>;
  completedOptRows?: Array<{ fileId: string }>;
  throwOnUsageQuery?: boolean;
}) {
  const shopId = "shop_mock_42";
  let shopInstalled = options?.installed ?? true;
  let sub: MockSubState | null =
    options?.initialSub === null
      ? null
      : {
          id: "sub_mock_42",
          shopId,
          shopifySubscriptionId: options?.initialSub?.shopifySubscriptionId ?? null,
          plan: options?.initialSub?.plan ?? "FREE",
          status: options?.initialSub?.status ?? "ACTIVE",
          billingInterval: "EVERY_30_DAYS",
          price: options?.initialSub?.price ?? 0,
          currency: "USD",
          currentPeriodEnd: options?.initialSub?.currentPeriodEnd ?? null,
          activatedAt: options?.initialSub?.activatedAt ?? null,
          cancelledAt: options?.initialSub?.cancelledAt ?? null,
          updatedAt: options?.initialSub?.updatedAt ?? new Date("2026-12-01T10:00:00.000Z"),
        };

  const settingsUpdates: Array<{ where: Record<string, unknown>; data: Record<string, unknown> }> = [];

  const db = {
    shop: {
      findUnique: async () => {
        if (options?.shopMissing) return null;
        return {
          id: shopId,
          shopifyDomain: "billing-test.myshopify.com",
          installed: shopInstalled,
          subscription: sub,
        };
      },
      upsert: async ({ create }: { create?: { shopifyDomain?: string; installed?: boolean } }) => {
        if (options?.shopMissing && !create) return null;
        return {
          id: shopId,
          shopifyDomain: create?.shopifyDomain || "billing-test.myshopify.com",
          installed: shopInstalled,
          subscription: sub,
        };
      },
    },
    subscription: {
      create: async ({ data }: { data: Partial<MockSubState> }) => {
        sub = {
          id: "sub_mock_42",
          shopId,
          shopifySubscriptionId: data.shopifySubscriptionId ?? null,
          plan: data.plan ?? "FREE",
          status: data.status ?? "ACTIVE",
          billingInterval: data.billingInterval ?? "EVERY_30_DAYS",
          price: data.price ?? 0,
          currency: "USD",
          currentPeriodEnd: data.currentPeriodEnd ?? null,
          activatedAt: data.activatedAt ?? null,
          cancelledAt: data.cancelledAt ?? null,
          updatedAt: new Date(),
        };
        return sub;
      },
      upsert: async ({
        create,
        update,
      }: {
        create: Partial<MockSubState>;
        update: Partial<MockSubState>;
      }) => {
        if (!sub) {
          sub = {
            id: "sub_mock_42",
            shopId,
            shopifySubscriptionId: create.shopifySubscriptionId ?? null,
            plan: create.plan ?? "FREE",
            status: create.status ?? "ACTIVE",
            billingInterval: create.billingInterval ?? "EVERY_30_DAYS",
            price: create.price ?? 0,
            currency: "USD",
            currentPeriodEnd: create.currentPeriodEnd ?? null,
            activatedAt: create.activatedAt ?? null,
            cancelledAt: create.cancelledAt ?? null,
            updatedAt: new Date(),
          };
        } else {
          sub = {
            ...sub,
            ...update,
            updatedAt: new Date(),
          };
        }
        return sub;
      },
    },
    shopSettings: {
      updateMany: async (args: { where: Record<string, unknown>; data: Record<string, unknown> }) => {
        settingsUpdates.push(args);
        return { count: 1 };
      },
    },
    imageOptimization: {
      findMany: async () => {
        if (options?.throwOnUsageQuery) throw new Error("Simulated DB query timeout");
        return options?.completedOptRows ?? [];
      },
    },
    optimizationJob: {
      findMany: async () => {
        if (options?.throwOnUsageQuery) throw new Error("Simulated DB query timeout");
        return options?.jobRows ?? [];
      },
    },
    $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => fn(db),
  };

  return {
    db: db as unknown as PrismaBillingClient & PrismaBillingWebhookClient,
    getSub: () => sub,
    setInstalled: (v: boolean) => {
      shopInstalled = v;
    },
    settingsUpdates,
  };
}

function makeUsage(overrides: Partial<MonthlyUsageInfo> = {}): MonthlyUsageInfo {
  return {
    used: 12,
    limit: 100,
    remaining: 88,
    percentage: 12,
    plan: "FREE",
    requestedPlan: null,
    status: "ACTIVE",
    isActivePaidPlan: false,
    isPendingConfirmation: false,
    isApproachingLimit: false,
    isNearLimit: false,
    isLimitReached: false,
    periodStart: "2026-12-01T00:00:00.000Z",
    periodEnd: "2026-12-31T23:59:59.999Z",
    formattedPeriodStart: "Dec 1, 2026",
    formattedPeriodEnd: "Dec 31, 2026",
    ...overrides,
  };
}

async function runSuite() {
  console.log("=== Part 42 Billing, Subscription Lifecycle & Quota Integrity Suite ===\n");

  // 1. Plan Configuration & Unknown Plan Rejection
  await runTest("Plan config centralization and invalid/unknown plan rejection", () => {
    const allPlans = getAllPlanConfigs();
    assert(allPlans.length === 3, "Exactly 3 plans configured");
    assert(PLAN_CONFIGS.FREE.monthlyImageLimit === 100 && PLAN_CONFIGS.FREE.price === 0, "Free limits match");
    assert(PLAN_CONFIGS.PRO.monthlyImageLimit === 1000 && PLAN_CONFIGS.PRO.price === 9.99, "Pro limits match");
    assert(PLAN_CONFIGS.GROWTH.monthlyImageLimit === 5000 && PLAN_CONFIGS.GROWTH.price === 29.99, "Growth limits match");

    assert(parsePlanTier("pro") === "PRO", "parsePlanTier normalizes casing");
    assert(parsePlanTier(" GROWTH ") === "GROWTH", "parsePlanTier trims whitespace");
    assert(parsePlanTier("ENTERPRISE") === null, "Rejects unknown plan ENTERPRISE");
    assert(parsePlanTier("") === null && parsePlanTier(undefined) === null, "Rejects empty/undefined plan");
    assert(getPlanConfig("UNKNOWN").id === "FREE", "Unknown plan falls back strictly to FREE");
  });

  // 2. State Machine Transitions & Effective Plan Resolution (Zero Unauthorized Access)
  await runTest("State machine & resolveEffectivePlanTier block PENDING/CANCELLED/EXPIRED/DECLINED/FROZEN/UNKNOWN", () => {
    const now = new Date("2026-12-10T12:00:00.000Z");

    assert(
      resolveEffectivePlanTier({ plan: "PRO", status: "ACTIVE" }, { installed: true, now }) === "PRO",
      "ACTIVE PRO grants PRO"
    );
    assert(
      resolveEffectivePlanTier({ plan: "GROWTH", status: "ACTIVE" }, { installed: true, now }) === "GROWTH",
      "ACTIVE GROWTH grants GROWTH"
    );
    for (const nonActive of ["PENDING", "CANCELLED", "EXPIRED", "DECLINED", "FROZEN", "GARBAGE"]) {
      assert(
        resolveEffectivePlanTier({ plan: "GROWTH", status: nonActive }, { installed: true, now }) === "FREE",
        `Non-active status '${nonActive}' enforces FREE (got paid access!)`
      );
    }
    assert(
      resolveEffectivePlanTier({ plan: "PRO", status: "ACTIVE" }, { installed: false, now }) === "FREE",
      "Uninstalled shop resolves strictly to FREE"
    );
    assert(
      resolveEffectivePlanTier(
        { plan: "PRO", status: "ACTIVE", currentPeriodEnd: new Date("2026-12-01T00:00:00.000Z") },
        { installed: true, now }
      ) === "FREE",
      "Paid subscription lapsed past 24h sync window resolves to FREE"
    );
    assert(
      needsSubscriptionResync({ plan: "PRO", status: "PENDING" }, now) === true &&
        needsSubscriptionResync({ plan: "FREE", status: "ACTIVE" }, now) === false,
      "needsSubscriptionResync detects pending confirmation cleanly"
    );
    assert(isValidSubscriptionTransition("PENDING", "ACTIVE"), "PENDING -> ACTIVE allowed");
    assert(isValidSubscriptionTransition("PENDING", "DECLINED"), "PENDING -> DECLINED allowed");
    assert(!isValidSubscriptionTransition("PENDING", "GARBAGE"), "Rejects invalid status");
    assert(normalizeSubscriptionStatus("ACCEPTED") === "PENDING", "ACCEPTED normalizes to PENDING before ACTIVE");
  });

  // 3. Server-Side Feature Gates & Worker Revalidation Enforce Effective Status
  await runTest("Server gates & worker revalidation enforce ACTIVE-only paid access across states", async () => {
    const pendingDb = createStatefulMockDb({ initialSub: { plan: "PRO", status: "PENDING" } }).db;
    const expiredDb = createStatefulMockDb({ initialSub: { plan: "GROWTH", status: "EXPIRED" } }).db;
    const frozenDb = createStatefulMockDb({ initialSub: { plan: "PRO", status: "FROZEN" } }).db;
    const declinedDb = createStatefulMockDb({ initialSub: { plan: "PRO", status: "DECLINED" } }).db;

    for (const [label, mockDb] of [
      ["PENDING", pendingDb],
      ["EXPIRED", expiredDb],
      ["FROZEN", frozenDb],
      ["DECLINED", declinedDb],
    ] as const) {
      assert(!(await canUseFormat("billing-test.myshopify.com", "avif", mockDb)), `${label} blocks AVIF`);
      assert(!(await canUseAutomaticOptimization("billing-test.myshopify.com", mockDb)), `${label} blocks autoOptimize`);
      const cfg = await getActivePlanConfig("billing-test.myshopify.com", mockDb);
      assert(cfg.id === "FREE" && cfg.monthlyImageLimit === 100, `${label} caps limits to FREE`);
      const workerCheck = await revalidateWorkerJobPermissions("billing-test.myshopify.com", "avif", mockDb);
      assert(!workerCheck.allowed, `${label} worker revalidation blocks AVIF`);
    }
  });

  // 4. Subscription Creation Lifecycle (Valid, Invalid, Duplicate, Pending Upgrade Protection, Return URL)
  await runTest("createShopifySubscription lifecycle, duplicate guard, pending confirmation & returnUrl", async () => {
    const invalidPlanRes = await createShopifySubscription(
      { graphql: async () => makeJsonResponse({}) },
      "billing-test.myshopify.com",
      "ENTERPRISE"
    );
    assert(!invalidPlanRes.success && invalidPlanRes.code === "INVALID_PLAN", "Rejects unknown plan ENTERPRISE");

    const openRedirectRes = resolveSafeBillingReturnUrl(
      "https://attacker.invalid/steal",
      "billing-test.myshopify.com",
      "PRO",
      "https://app.example.com"
    );
    assert(!openRedirectRes.valid, "Blocks open-redirect returnUrl");

    const { db, getSub } = createStatefulMockDb({ initialSub: { plan: "FREE", status: "ACTIVE" } });
    const createRes = await createShopifySubscription(
      {
        graphql: async () =>
          makeJsonResponse({
            data: {
              appSubscriptionCreate: {
                appSubscription: { id: "gid://shopify/AppSubscription/9001", status: "PENDING" },
                confirmationUrl: "https://admin.shopify.com/confirm/9001",
                userErrors: [],
              },
            },
          }),
      },
      "billing-test.myshopify.com",
      "PRO",
      "https://billing-test.myshopify.com/admin/apps/key/app?billing=confirmed",
      { dbClient: db }
    );
    assert(createRes.success && createRes.confirmationUrl === "https://admin.shopify.com/confirm/9001", "Returns confirmationUrl");
    assert(getSub()?.status === "PENDING" && getSub()?.plan === "PRO", "Stores PENDING state awaiting Shopify confirmation");

    // While PENDING, merchant MUST NOT get Pro quota or AVIF!
    const pendingUsage = await getMonthlyUsage("billing-test.myshopify.com", db);
    assert(pendingUsage.plan === "FREE" && pendingUsage.limit === 100 && pendingUsage.requestedPlan === "PRO", "PENDING never grants Pro quota");
    assert(!(await canUseFormat("billing-test.myshopify.com", "avif", db)), "PENDING never grants AVIF");

    // Active PRO merchant starting upgrade to GROWTH keeps active PRO until confirmed
    const { db: upgradeDb, getSub: getUpgradeSub } = createStatefulMockDb({
      initialSub: {
        plan: "PRO",
        status: "ACTIVE",
        shopifySubscriptionId: "gid://shopify/AppSubscription/7001",
      },
    });
    const upgradeCreate = await createShopifySubscription(
      {
        graphql: async () =>
          makeJsonResponse({
            data: {
              appSubscriptionCreate: {
                appSubscription: { id: "gid://shopify/AppSubscription/7002", status: "PENDING" },
                confirmationUrl: "https://admin.shopify.com/confirm/7002",
                userErrors: [],
              },
            },
          }),
      },
      "billing-test.myshopify.com",
      "GROWTH",
      undefined,
      { dbClient: upgradeDb }
    );
    assert(upgradeCreate.success, "Upgrade confirmation created");
    assert(
      getUpgradeSub()?.plan === "PRO" && getUpgradeSub()?.status === "ACTIVE",
      "Existing active PRO subscription stays intact until merchant confirms GROWTH on Shopify"
    );

    // Duplicate upgrade click on already-active same plan rejected cleanly
    const dupRes = await createShopifySubscription(
      {
        graphql: async () =>
          makeJsonResponse({
            data: {
              currentAppInstallation: {
                activeSubscriptions: [
                  { id: "gid://shopify/AppSubscription/7001", name: "Image Optimizer Pro Plan", status: "ACTIVE" },
                ],
              },
            },
          }),
      },
      "billing-test.myshopify.com",
      "PRO",
      undefined,
      { dbClient: upgradeDb }
    );
    assert(!dupRes.success && dupRes.code === "ALREADY_SUBSCRIBED", "Blocks duplicate subscription on active plan");

    // Missing subscription ID from Shopify rejected safely
    const missingIdRes = await createShopifySubscription(
      {
        graphql: async () =>
          makeJsonResponse({
            data: {
              appSubscriptionCreate: {
                appSubscription: {},
                confirmationUrl: "https://admin.shopify.com/confirm/bad",
                userErrors: [],
              },
            },
          }),
      },
      "billing-test.myshopify.com",
      "PRO",
      undefined,
      { dbClient: db }
    );
    assert(!missingIdRes.success && missingIdRes.code === "MISSING_SUBSCRIPTION_ID", "Rejects payload missing subscription ID");
  });

  // 5. Cancellation Lifecycle & Shopify Failure Safety
  await runTest("cancelShopifySubscription preserves active plan on Shopify failure and cleans up on confirm", async () => {
    const { db, getSub, settingsUpdates } = createStatefulMockDb({
      initialSub: {
        plan: "PRO",
        status: "ACTIVE",
        shopifySubscriptionId: "gid://shopify/AppSubscription/8888",
      },
    });

    // Failure case: Shopify returns userErrors / 500 -> DB must remain PRO ACTIVE
    const failedCancel = await cancelShopifySubscription(
      {
        graphql: async () =>
          makeJsonResponse({
            data: {
              appSubscriptionCancel: {
                userErrors: [{ message: "Temporary Shopify billing outage" }],
              },
            },
          }),
      },
      "billing-test.myshopify.com",
      { dbClient: db }
    );
    assert(!failedCancel.success, "Cancel fails cleanly when Shopify rejects");
    assert(getSub()?.plan === "PRO" && getSub()?.status === "ACTIVE", "Failed cancel never falsely downgrades DB");

    // Success case: Shopify confirms cancel -> DB transitions cleanly to FREE & disables paid settings
    const okCancel = await cancelShopifySubscription(
      {
        graphql: async () =>
          makeJsonResponse({
            data: {
              appSubscriptionCancel: {
                appSubscription: { id: "gid://shopify/AppSubscription/8888", status: "CANCELLED" },
                userErrors: [],
              },
            },
          }),
      },
      "billing-test.myshopify.com",
      { dbClient: db }
    );
    assert(okCancel.success, "Confirmed cancel returns success");
    assert(getSub()?.plan === "FREE" && getSub()?.shopifySubscriptionId === null, "Downgraded cleanly to FREE");
    assert(settingsUpdates.length >= 2 && settingsUpdates[0].data.enableAvif === false, "Paid settings disabled on cancel");
  });

  // 6. Sync Subscription Lifecycle & Retry Reliability
  await runTest("syncSubscription recovers transient 429/502, detects plan, and reports synced=false on failure", async () => {
    const { db, getSub } = createStatefulMockDb({
      initialSub: { plan: "FREE", status: "PENDING" },
    });

    let attempts = 0;
    const okSync = await syncSubscription(
      {
        graphql: async () => {
          attempts++;
          if (attempts === 1) return makeJsonResponse({}, 429, { "Retry-After": "0" });
          return makeJsonResponse({
            data: {
              currentAppInstallation: {
                activeSubscriptions: [
                  {
                    id: "gid://shopify/AppSubscription/9991",
                    name: "Image Optimizer Growth Plan",
                    status: "ACTIVE",
                    currentPeriodEnd: "2027-01-01T00:00:00.000Z",
                  },
                ],
              },
            },
          });
        },
      },
      "billing-test.myshopify.com",
      db
    );
    assert(attempts === 2 && okSync.synced && okSync.plan === "GROWTH" && getSub()?.status === "ACTIVE", "Sync activates GROWTH after retry");

    // Failure case: GraphQL throws error -> reports synced=false without falsely resetting active plan or faking success
    const failSync = await syncSubscription(
      {
        graphql: async () => makeJsonResponse({ errors: [{ message: "Internal Shopify error" }] }),
      },
      "billing-test.myshopify.com",
      db
    );
    assert(failSync.synced === false && Boolean(failSync.error), "Failed sync explicitly returns synced=false");
    assert(failSync.plan === "GROWTH", "Transient GraphQL failure preserves verified plan without erasing subscription");

    // Non-ACTIVE status returned (FROZEN) revokes active access cleanly
    const frozenSync = await syncSubscription(
      {
        graphql: async () =>
          makeJsonResponse({
            data: {
              currentAppInstallation: {
                activeSubscriptions: [
                  { id: "gid://shopify/AppSubscription/9991", name: "Image Optimizer Growth Plan", status: "FROZEN" },
                ],
              },
            },
          }),
      },
      "billing-test.myshopify.com",
      db
    );
    assert(frozenSync.synced && frozenSync.plan === "FREE" && frozenSync.status === "FROZEN", "FROZEN status drops effective plan to FREE");
    assert(
      inferPlanTierFromShopifySubscription({
        lineItems: [{ plan: { pricingDetails: { price: { amount: "29.99" } } } }],
      }) === "GROWTH",
      "Infers plan from exact pricing fallback"
    );
  });

  // 7. Quota Accounting, Retries, Skipped/Failed Jobs & Fail-Closed DB Errors
  await runTest("Quota accounting excludes failed/skipped/cancelled and fails closed on DB error", async () => {
    const { db } = createStatefulMockDb({
      initialSub: { plan: "FREE", status: "ACTIVE" },
      jobRows: [
        ...Array.from({ length: 98 }, (_, idx) => ({
          status: "COMPLETED" as const,
          savedBytes: 1000,
          errorMessage: null,
          image: { shopifyImageId: `gid://shopify/MediaImage/${idx + 1}`, shopifyMediaId: null },
        })),
        { status: "PENDING" as const },
        { status: "FAILED" as const, errorMessage: "network error" },
        { status: "CANCELLED" as const, errorMessage: "cancelled" },
        { status: "COMPLETED" as const, savedBytes: 0, errorMessage: "Optimized file was not smaller than original (skipped)." },
      ],
    });
    const usage = await getMonthlyUsage("billing-test.myshopify.com", db);
    assert(usage.used === 99 && usage.remaining === 1, `Expected 99/100 used, got ${usage.used}`);
    assert((await canOptimizeImage("billing-test.myshopify.com", 1, db)).allowed === true, "Allows final 1 slot");
    assert(
      (await canOptimizeImage("billing-test.myshopify.com", 2, db)).allowed === false,
      "Blocks request exceeding remaining 1 slot"
    );

    // Fail-closed behavior on persistent DB error
    const brokenDb = createStatefulMockDb({ throwOnUsageQuery: true }).db;
    let threw = false;
    try {
      await getMonthlyUsage("billing-test.myshopify.com", brokenDb);
    } catch {
      threw = true;
    }
    assert(threw, "getMonthlyUsage fails closed on DB error instead of silently returning used=0");

    // Timeout/network failure leaves existing subscription untouched
    const { db: timeoutDb, getSub: getTimeoutSub } = createStatefulMockDb({
      initialSub: { plan: "FREE", status: "ACTIVE" },
    });
    const timeoutCreate = await createShopifySubscription(
      {
        graphql: async () => {
          throw new Error("ETIMEDOUT calling Shopify billing");
        },
      },
      "billing-test.myshopify.com",
      "PRO",
      undefined,
      { dbClient: timeoutDb }
    );
    assert(!timeoutCreate.success && getTimeoutSub()?.plan === "FREE", "Timeout failure leaves DB untouched");

    // Concurrent subscription calls trigger per-shop in-flight billing lock
    const { db: concurrentDb } = createStatefulMockDb({ initialSub: { plan: "FREE", status: "ACTIVE" } });
    const [r1, r2] = await Promise.all([
      createShopifySubscription(
        {
          graphql: async () => {
            await new Promise((res) => setTimeout(res, 25));
            return makeJsonResponse({
              data: {
                appSubscriptionCreate: {
                  appSubscription: { id: "gid://shopify/AppSubscription/8101", status: "PENDING" },
                  confirmationUrl: "https://admin.shopify.com/confirm/8101",
                  userErrors: [],
                },
              },
            });
          },
        },
        "concurrent-lock.myshopify.com",
        "PRO",
        undefined,
        { dbClient: concurrentDb }
      ),
      createShopifySubscription(
        { graphql: async () => makeJsonResponse({}) },
        "concurrent-lock.myshopify.com",
        "PRO",
        undefined,
        { dbClient: concurrentDb }
      ),
    ]);
    assert(
      (r1.success && !r2.success && r2.code === "BILLING_IN_PROGRESS") ||
        (r2.success && !r1.success && r1.code === "BILLING_IN_PROGRESS"),
      "Concurrent createShopifySubscription calls blocked by per-shop billing lock"
    );

    // Retry behavior & quota cap on retryFailedJobs / retryOptimizationJob
    const jobDbState = {
      shop: {
        findUnique: async () => ({ id: "shop_r", shopifyDomain: "retry-cap.myshopify.com", installed: true }),
        upsert: async () => ({
          id: "shop_r",
          shopifyDomain: "retry-cap.myshopify.com",
          installed: true,
          subscription: { id: "sub_r", shopId: "shop_r", plan: "FREE", status: "ACTIVE", price: 0 },
        }),
      },
      subscription: { create: async () => ({}), upsert: async () => ({}) },
      shopSettings: { updateMany: async () => ({ count: 0 }) },
      imageOptimization: { findMany: async () => [] },
      optimizationJob: {
        findFirst: async () => ({
          id: "job-avif",
          imageId: "img-avif",
          targetFormat: "avif",
          retryCount: 0,
        }),
        findMany: async ({ where }: { where?: { status?: unknown } }) => {
          // Query for usage count returns 98 COMPLETED + 0 active -> remaining = 2
          if (where && typeof where.status === "object" && where.status !== null && "in" in where.status) {
            return Array.from({ length: 98 }, (_, idx) => ({
              status: "COMPLETED",
              savedBytes: 500,
              errorMessage: null,
              image: { shopifyImageId: `gid://shopify/MediaImage/${idx + 1}`, shopifyMediaId: null },
            }));
          }
          // Query for failed jobs returns 4 failed webp jobs
          return Array.from({ length: 4 }, (_, idx) => ({
            id: `fail-${idx + 1}`,
            imageId: `img-fail-${idx + 1}`,
            targetFormat: "webp",
            retryCount: 0,
          }));
        },
        update: async () => ({}),
        updateMany: async () => ({ count: 2 }),
      },
      image: {
        update: async () => ({}),
        updateMany: async () => ({ count: 2 }),
      },
      $transaction: async <T>(fn: (tx: unknown) => Promise<T>) => fn(jobDbState),
    } as unknown as PrismaBillingClient;

    const retryCapRes = await retryFailedJobs("retry-cap.myshopify.com", undefined, jobDbState);
    assert(
      retryCapRes.success && retryCapRes.retriedCount === 2 && retryCapRes.skippedDueToQuota === 2,
      `Expected retryFailedJobs to cap 4 failed jobs to remaining=2 (got retried=${retryCapRes.retriedCount})`
    );

    const avifRetryBlocked = await retryOptimizationJob("job-avif", "retry-cap.myshopify.com", jobDbState);
    assert(
      !avifRetryBlocked.success && avifRetryBlocked.code === "PLAN_UPGRADE_REQUIRED",
      "retryOptimizationJob rejects AVIF retry after downgrade to FREE"
    );
  });

  // 8. Monthly Reset & UTC / Year / Leap-Year Boundary Safety
  await runTest("getBillingPeriod uses deterministic UTC across year rollover, leap year, and 30-day cycle", () => {
    // Year boundary Dec -> Jan
    const decEnd = getBillingPeriod(null, null, new Date("2026-12-31T23:59:59.000Z"));
    assert(decEnd.periodStart.toISOString() === "2026-12-01T00:00:00.000Z", "Dec start UTC exact");
    assert(decEnd.periodEnd.toISOString() === "2026-12-31T23:59:59.999Z", "Dec end UTC exact");

    const janStart = getBillingPeriod(null, null, new Date("2027-01-01T00:00:00.000Z"));
    assert(janStart.periodStart.toISOString() === "2027-01-01T00:00:00.000Z", "Jan start resets cleanly");

    // Leap year Feb 2024 vs Non-leap Feb 2025
    const leapFeb = getBillingPeriod(null, null, new Date("2024-02-15T12:00:00.000Z"));
    assert(leapFeb.periodEnd.toISOString() === "2024-02-29T23:59:59.999Z", "Leap Feb ends Feb 29 UTC");

    const normalFeb = getBillingPeriod(null, null, new Date("2025-02-15T12:00:00.000Z"));
    assert(normalFeb.periodEnd.toISOString() === "2025-02-28T23:59:59.999Z", "Non-leap Feb ends Feb 28 UTC");

    // Active 30-day cycle starts at UTC midnight
    const cycle = getBillingPeriod(
      new Date("2026-12-31T15:30:00.000Z"),
      new Date("2026-12-01T15:30:00.000Z"),
      new Date("2026-12-10T05:00:00.000Z")
    );
    assert(cycle.periodStart.toISOString() === "2026-12-01T00:00:00.000Z", "30-day billing cycle floors at UTC midnight");
  });

  // 9. Billing Webhook Security, Idempotency & Out-of-Order Protection
  await runTest("handleAppSubscriptionWebhook enforces idempotency, shop ownership, and out-of-order safety", async () => {
    const store = new WebhookIdempotencyStore(60_000);
    const { db, getSub, setInstalled, settingsUpdates } = createStatefulMockDb({
      initialSub: {
        plan: "FREE",
        status: "PENDING",
        shopifySubscriptionId: "gid://shopify/AppSubscription/5001",
      },
    });

    // Activation webhook updates subscription to ACTIVE PRO
    const act1 = await handleAppSubscriptionWebhook({
      shop: "billing-test.myshopify.com",
      topic: "app_subscriptions/update",
      webhookId: "wh-bill-1",
      payload: {
        app_subscription: {
          admin_graphql_api_id: "gid://shopify/AppSubscription/5001",
          name: "Image Optimizer Pro Plan",
          status: "ACTIVE",
          updated_at: "2026-12-01T10:05:00.000Z",
        },
      },
      dbClient: db,
      deliveryStore: store,
    });
    assert(act1.success && !act1.skipped && getSub()?.status === "ACTIVE" && getSub()?.plan === "PRO", "Activates PRO");

    // Duplicate delivery skipped idempotently
    const actDup = await handleAppSubscriptionWebhook({
      shop: "billing-test.myshopify.com",
      topic: "app_subscriptions/update",
      webhookId: "wh-bill-1",
      payload: {
        app_subscription: {
          admin_graphql_api_id: "gid://shopify/AppSubscription/5001",
          name: "Image Optimizer Pro Plan",
          status: "ACTIVE",
        },
      },
      dbClient: db,
      deliveryStore: store,
    });
    assert(actDup.success && actDup.skipped && actDup.reason === "duplicate_completed", "Blocks duplicate webhook");

    // Stale cancellation from OLD replaced subscription must NOT clobber newer active subscription
    const staleOldCancel = await handleAppSubscriptionWebhook({
      shop: "billing-test.myshopify.com",
      topic: "app_subscriptions/update",
      webhookId: "wh-bill-2",
      payload: {
        app_subscription: {
          admin_graphql_api_id: "gid://shopify/AppSubscription/4999",
          name: "Image Optimizer Pro Plan",
          status: "CANCELLED",
        },
      },
      dbClient: db,
      deliveryStore: store,
    });
    assert(staleOldCancel.skipped && getSub()?.status === "ACTIVE", "Stale replaced subscription cancellation ignored");

    // Delayed out-of-order timestamp event on same ID ignored safely
    const outOfOrder = await handleAppSubscriptionWebhook({
      shop: "billing-test.myshopify.com",
      topic: "app_subscriptions/update",
      webhookId: "wh-bill-3",
      payload: {
        app_subscription: {
          admin_graphql_api_id: "gid://shopify/AppSubscription/5001",
          name: "Image Optimizer Pro Plan",
          status: "EXPIRED",
          updated_at: "2026-11-29T00:00:00.000Z",
        },
      },
      dbClient: db,
      deliveryStore: store,
    });
    assert(outOfOrder.skipped && outOfOrder.reason === "stale_out_of_order_event" && getSub()?.status === "ACTIVE", "Delayed event rejected");

    // Valid FROZEN event drops privileges cleanly
    const frozenEvt = await handleAppSubscriptionWebhook({
      shop: "billing-test.myshopify.com",
      topic: "app_subscriptions/update",
      webhookId: "wh-bill-4",
      payload: {
        app_subscription: {
          admin_graphql_api_id: "gid://shopify/AppSubscription/5001",
          name: "Image Optimizer Pro Plan",
          status: "FROZEN",
          updated_at: new Date(Date.now() + 60_000).toISOString(),
        },
      },
      dbClient: db,
      deliveryStore: store,
    });
    assert(frozenEvt.success && getSub()?.status === "FROZEN" && getSub()?.plan === "FREE" && settingsUpdates.length > 0, "FROZEN clears paid features");

    // Uninstalled shop webhook ignored without resurrecting installed status
    setInstalled(false);
    const uninstalledEvt = await handleAppSubscriptionWebhook({
      shop: "billing-test.myshopify.com",
      topic: "app_subscriptions/update",
      webhookId: "wh-bill-5",
      payload: {
        app_subscription: {
          admin_graphql_api_id: "gid://shopify/AppSubscription/5002",
          name: "Image Optimizer Growth Plan",
          status: "ACTIVE",
        },
      },
      dbClient: db,
      deliveryStore: store,
    });
    assert(uninstalledEvt.skipped && uninstalledEvt.reason === "shop_uninstalled", "Blocks webhooks for uninstalled shop");

    // Unknown shop safely skipped without granting subscription
    const unknownDb = createStatefulMockDb({ shopMissing: true }).db;
    const unknownEvt = await handleAppSubscriptionWebhook({
      shop: "missing.myshopify.com",
      topic: "app_subscriptions/update",
      webhookId: "wh-bill-6",
      payload: {
        app_subscription: {
          admin_graphql_api_id: "gid://shopify/AppSubscription/6001",
          name: "Image Optimizer Pro Plan",
          status: "ACTIVE",
        },
      },
      dbClient: unknownDb,
      deliveryStore: store,
    });
    assert(unknownEvt.skipped && unknownEvt.reason === "unknown_shop", "Unknown shop safely skipped");
  });

  // 10. Billing UI & Settings Consistency (SSR Verification)
  await runTest("BillingCard & OptimizationSettingsCard accurately reflect PENDING, ACTIVE, FROZEN/CANCELLED & Free locks", () => {
    const pendingHtml = renderToStaticMarkup(
      React.createElement(BillingCard, {
        usage: makeUsage({
          plan: "FREE",
          requestedPlan: "PRO",
          status: "PENDING",
          isActivePaidPlan: false,
          isPendingConfirmation: true,
        }),
      })
    );
    assert(pendingHtml.includes("Shopify Billing Confirmation Pending"), "Pending banner rendered");
    assert(pendingHtml.includes("Pending Approval"), "Pending plan shows Pending Approval badge");
    assert(!pendingHtml.includes("Cancel Subscription"), "Pending state does not show Cancel Subscription");
    assert(!pendingHtml.includes("Active Subscription"), "Pending state does not claim Active Subscription");

    const frozenHtml = renderToStaticMarkup(
      React.createElement(BillingCard, {
        usage: makeUsage({
          plan: "FREE",
          status: "FROZEN",
          isActivePaidPlan: false,
        }),
      })
    );
    assert(frozenHtml.includes("Paused (Frozen)") || frozenHtml.includes("FROZEN"), "Frozen state banner rendered");

    const activeProHtml = renderToStaticMarkup(
      React.createElement(BillingCard, {
        usage: makeUsage({
          plan: "PRO",
          limit: 1000,
          used: 250,
          remaining: 750,
          percentage: 25,
          status: "ACTIVE",
          isActivePaidPlan: true,
        }),
      })
    );
    assert(activeProHtml.includes("Active Subscription") && activeProHtml.includes("Cancel Subscription"), "Active Pro shows Active Subscription + Cancel CTA");

    const freeSettingsHtml = renderToStaticMarkup(
      React.createElement(OptimizationSettingsCard, {
        settings: {
          outputFormat: "webp",
          quality: 80,
          skipLargerFiles: true,
          preserveDimensions: true,
          maxWidth: null,
          autoOptimize: false,
        },
        onChange: () => {},
        plan: "FREE",
      })
    );
    assert(freeSettingsHtml.includes("PRO &amp; GROWTH"), "Free settings shows plan lock indicator");
  });

  // 11. Static Route & Retry Guardrail Audit
  await runTest("Static checks verify api.billing, queue retries, and webhook HMAC signature checks", () => {
    const root = process.cwd();
    const apiBillingSrc = fs.readFileSync(path.join(root, "app/routes/api.billing.ts"), "utf8");
    const queueSrc = fs.readFileSync(path.join(root, "app/services/queue.server.ts"), "utf8");
    const webhookRouteSrc = fs.readFileSync(
      path.join(root, "app/routes/webhooks.app_subscriptions.update.tsx"),
      "utf8"
    );

    assert(apiBillingSrc.includes("INVALID_PLAN") && apiBillingSrc.includes("if (!cancelResult.success)"), "api.billing validates plans and checks cancelResult.success");
    assert(apiBillingSrc.includes("if (!syncRes.synced)"), "api.billing checks syncRes.synced");
    assert(
      queueSrc.includes("withShopQuotaLock") && queueSrc.includes("PLAN_UPGRADE_REQUIRED"),
      "queue retries enforce quota lock & plan formats"
    );
    assert(webhookRouteSrc.includes("authenticate.webhook(request)") && webhookRouteSrc.includes("status: 401"), "Billing webhook route enforces Shopify HMAC verification (401)");
  });

  console.log(`\nALL PART 42 BILLING INTEGRITY CHECKS PASSED (${passedCount}/${passedCount})`);
}

runSuite().catch((err) => {
  console.error("PART 42 TEST SUITE FAILED:", err);
  process.exit(1);
});
