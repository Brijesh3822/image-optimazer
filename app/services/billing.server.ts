import prisma from "../db.server";
import {
  getPlanConfig,
  parsePlanTier,
  normalizeSubscriptionStatus,
  resolveEffectivePlanTier,
  PLAN_CONFIGS,
  type PlanTierType,
  type PlanConfig,
  type SubscriptionStatusType,
} from "./plans.server";
import { executeShopifyGraphQLWithRetry } from "./shopifyRetry.server";

export type PrismaBillingClient = Pick<
  typeof prisma,
  "shop" | "subscription" | "shopSettings" | "imageOptimization" | "optimizationJob"
> & {
  $executeRaw?: typeof prisma.$executeRaw;
  $transaction?: typeof prisma.$transaction;
};

const activeBillingShops = new Set<string>();

function acquireBillingLock(shopDomain: string): boolean {
  const key = shopDomain.trim().toLowerCase();
  if (!key || activeBillingShops.has(key)) return false;
  activeBillingShops.add(key);
  return true;
}

function releaseBillingLock(shopDomain: string): void {
  activeBillingShops.delete(shopDomain.trim().toLowerCase());
}

async function runBillingTransaction<T>(
  dbClient: PrismaBillingClient,
  fn: (tx: PrismaBillingClient) => Promise<T>
): Promise<T> {
  if (typeof dbClient.$transaction === "function") {
    return dbClient.$transaction(async (tx) => fn(tx as unknown as PrismaBillingClient));
  }
  return fn(dbClient);
}

export interface MonthlyUsageInfo {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  plan: PlanTierType;
  requestedPlan?: PlanTierType | null;
  status: SubscriptionStatusType | string;
  isActivePaidPlan?: boolean;
  isPendingConfirmation?: boolean;
  isApproachingLimit: boolean; // >= 80%
  isNearLimit: boolean;        // >= 90%
  isLimitReached: boolean;     // 100%
  periodStart: Date;
  periodEnd: Date;
  formattedPeriodStart: string;
  formattedPeriodEnd: string;
}

export interface FeatureGateCheck {
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
  plan: PlanTierType;
  error?: string;
  code?: string;
}

/**
 * Ensures a Shop and default FREE Subscription record exist for the shopDomain
 * without resurrecting `installed: true` on previously uninstalled stores.
 */
export async function getOrCreateShopSubscription(
  shopDomain: string,
  dbClient: PrismaBillingClient = prisma
) {
  const shop = await dbClient.shop.upsert({
    where: { shopifyDomain: shopDomain },
    create: {
      shopifyDomain: shopDomain,
      installed: true,
    },
    update: {},
    include: {
      subscription: true,
    },
  });

  if (!shop.subscription) {
    const subscription = await dbClient.subscription.create({
      data: {
        shopId: shop.id,
        plan: "FREE",
        status: "ACTIVE",
        price: 0.0,
        billingInterval: "EVERY_30_DAYS",
      },
    });
    return { shop, subscription };
  }

  return { shop, subscription: shop.subscription };
}

/**
 * Disables paid-only settings (`autoOptimize`, `enableAvif`) when a shop downgrades
 * to FREE or uninstalls, ensuring paid features cannot continue executing.
 */
export async function disablePaidPlanSettings(
  shopId: string,
  dbClient: PrismaBillingClient = prisma
): Promise<void> {
  await dbClient.shopSettings.updateMany({
    where: { shopId },
    data: {
      autoOptimize: false,
      enableAvif: false,
    },
  });
  // Ensure stores previously configured with enableAvif=true default back to WebP rather than broken/ambiguous state
  await dbClient.shopSettings.updateMany({
    where: { shopId, enableWebP: false },
    data: { enableWebP: true },
  });
}

/**
 * Validates billing return URLs on the server to prevent open-redirect attacks.
 * Only permits same-origin app URLs (`SHOPIFY_APP_URL`) or Shopify Admin app URLs for `shopDomain`.
 */
export function resolveSafeBillingReturnUrl(
  rawReturnUrl: string | undefined,
  shopDomain: string,
  planTier: PlanTierType,
  appUrl: string | undefined = process.env.SHOPIFY_APP_URL
): { valid: true; url: string } | { valid: false; error: string } {
  const apiKey = process.env.SHOPIFY_API_KEY?.trim() || "";
  const fallbackUrl =
    appUrl && /^https:\/\//i.test(appUrl.trim())
      ? `${appUrl.trim().replace(/\/$/, "")}/app?billing=confirmed&plan=${planTier}`
      : `https://${shopDomain}/admin/apps/${apiKey}/app?billing=confirmed&plan=${planTier}`;

  if (!rawReturnUrl || typeof rawReturnUrl !== "string" || !rawReturnUrl.trim()) {
    return { valid: true, url: fallbackUrl };
  }

  const trimmed = rawReturnUrl.trim();

  // Support safe relative paths under /app when SHOPIFY_APP_URL is configured
  if (trimmed.startsWith("/app") && !trimmed.startsWith("//") && !trimmed.includes("\\") && !trimmed.includes("@")) {
    if (appUrl && /^https?:\/\//i.test(appUrl.trim())) {
      const base = appUrl.trim().replace(/\/$/, "");
      try {
        const candidate = new URL(trimmed, base);
        const baseHost = new URL(base).hostname.toLowerCase();
        if (candidate.hostname.toLowerCase() === baseHost && candidate.pathname.startsWith("/app")) {
          return { valid: true, url: candidate.toString() };
        }
      } catch {
        return { valid: false, error: "Invalid relative billing returnUrl." };
      }
    }
    return { valid: true, url: fallbackUrl };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, error: "Invalid billing returnUrl format." };
  }

  const isLocalDev = process.env.NODE_ENV !== "production";
  if (parsed.protocol !== "https:" && !(isLocalDev && parsed.protocol === "http:")) {
    return { valid: false, error: "Billing returnUrl must use HTTPS." };
  }

  const allowedHosts = new Set<string>([shopDomain.toLowerCase(), "admin.shopify.com"]);
  if (appUrl) {
    try {
      allowedHosts.add(new URL(appUrl.trim()).hostname.toLowerCase());
    } catch {
      // ignore invalid appUrl
    }
  }

  if (!allowedHosts.has(parsed.hostname.toLowerCase())) {
    return {
      valid: false,
      error: `Disallowed billing returnUrl host '${parsed.hostname}'.`,
    };
  }

  return { valid: true, url: parsed.toString() };
}

/**
 * Calculates current monthly billing period bounds using UTC deterministically
 * (immune to host server timezone / DST shifts and leap-year / month-end edge cases).
 */
export function getBillingPeriod(
  currentPeriodEnd?: Date | null,
  activatedAt?: Date | null,
  now: Date = new Date()
): { periodStart: Date; periodEnd: Date } {
  const refNow = new Date(now);
  const parsedEnd = currentPeriodEnd ? new Date(currentPeriodEnd) : null;
  const parsedActivated = activatedAt ? new Date(activatedAt) : null;

  if (parsedEnd && Number.isFinite(parsedEnd.getTime()) && parsedEnd > refNow) {
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const cycleStart = new Date(parsedEnd.getTime() - thirtyDaysMs);
    let periodStart = cycleStart;
    if (
      parsedActivated &&
      Number.isFinite(parsedActivated.getTime()) &&
      parsedActivated <= refNow &&
      parsedActivated >= cycleStart
    ) {
      periodStart = new Date(parsedActivated);
    }
    periodStart.setUTCHours(0, 0, 0, 0);
    return { periodStart, periodEnd: parsedEnd };
  }

  // UTC calendar month fallback for FREE or unrenewed cycles
  const year = refNow.getUTCFullYear();
  const month = refNow.getUTCMonth();
  const periodStart = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const periodEnd = new Date(Date.UTC(year, month + 1, 0, 23, 59, 59, 999));
  return { periodStart, periodEnd };
}

/**
 * Computes monthly optimized image usage from real database records cleanly:
 * - Enforces effective active subscription state (`resolveEffectivePlanTier`) so
 *   PENDING / CANCELLED / EXPIRED / DECLINED / FROZEN stores receive only FREE limits.
 * - Counts active OptimizationJobs (`PENDING` | `PROCESSING`) once against remaining capacity.
 * - Counts charged completed OptimizationJobs (`COMPLETED` and not skipped) once per run.
 * - Counts legacy `COMPLETED` ImageOptimization rows lacking a corresponding completed job.
 * - Failed, skipped (larger/animated), and cancelled jobs do not consume credits.
 * - Fails closed if database usage lookup fails after retry.
 */
export async function getMonthlyUsage(
  shopDomain: string,
  dbClient: PrismaBillingClient = prisma,
  now: Date = new Date()
): Promise<MonthlyUsageInfo> {
  const { shop, subscription } = await getOrCreateShopSubscription(shopDomain, dbClient);
  const effectivePlan = resolveEffectivePlanTier(subscription, {
    installed: shop?.installed !== false,
    now,
  });
  const normStatus = normalizeSubscriptionStatus(subscription?.status);
  const rawPlanTier = parsePlanTier(subscription?.plan) ?? "FREE";
  const planConfig = getPlanConfig(effectivePlan);

  const isActivePaidPlan = effectivePlan !== "FREE" && normStatus === "ACTIVE";
  const { periodStart, periodEnd } = getBillingPeriod(
    isActivePaidPlan ? subscription?.currentPeriodEnd : null,
    isActivePaidPlan ? subscription?.activatedAt : null,
    now
  );

  let used = 0;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const [completedOptRows, jobRows] = await Promise.all([
        dbClient.imageOptimization.findMany({
          where: {
            shop: shopDomain,
            status: "COMPLETED",
            updatedAt: {
              gte: periodStart,
              lte: periodEnd,
            },
          },
          select: { fileId: true },
        }),
        dbClient.optimizationJob.findMany({
          where: {
            shop: { shopifyDomain: shopDomain },
            status: { in: ["PENDING", "PROCESSING", "COMPLETED"] },
            OR: [
              {
                status: { in: ["PENDING", "PROCESSING"] },
                createdAt: { gte: periodStart, lte: periodEnd },
              },
              {
                status: { in: ["PENDING", "PROCESSING"] },
                updatedAt: { gte: periodStart, lte: periodEnd },
              },
              {
                status: "COMPLETED",
                completedAt: { gte: periodStart, lte: periodEnd },
              },
              {
                status: "COMPLETED",
                completedAt: null,
                updatedAt: { gte: periodStart, lte: periodEnd },
              },
            ],
          },
          select: {
            status: true,
            savedBytes: true,
            errorMessage: true,
            image: {
              select: {
                shopifyImageId: true,
                shopifyMediaId: true,
              },
            },
          },
        }),
      ]);

      let activeJobsCount = 0;
      let completedChargedJobsCount = 0;
      const coveredFileIds = new Set<string>();

      for (const job of jobRows) {
        if (job.status === "PENDING" || job.status === "PROCESSING") {
          activeJobsCount += 1;
          continue;
        }
        if (job.status === "COMPLETED") {
          const isSkippedJob =
            (job.savedBytes ?? 0) <= 0 &&
            Boolean(job.errorMessage?.toLowerCase().includes("skipped"));
          if (!isSkippedJob) {
            completedChargedJobsCount += 1;
            if (job.image?.shopifyImageId) coveredFileIds.add(job.image.shopifyImageId);
            if (job.image?.shopifyMediaId) coveredFileIds.add(job.image.shopifyMediaId);
          }
        }
      }

      let legacyCompletedWithoutJob = 0;
      for (const opt of completedOptRows) {
        if (!coveredFileIds.has(opt.fileId)) {
          legacyCompletedWithoutJob += 1;
        }
      }

      used = activeJobsCount + completedChargedJobsCount + legacyCompletedWithoutJob;
      break;
    } catch (err: unknown) {
      if (attempt === 2) {
        const errMsg = err instanceof Error ? err.message : "DB query error";
        console.error(`[Billing] Error counting monthly usage for ${shopDomain}:`, errMsg);
        throw new Error(`Unable to verify monthly quota usage: ${errMsg}`);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }
  }

  const limit = planConfig.monthlyImageLimit;
  const remaining = Math.max(0, limit - used);
  const percentage = limit > 0 ? Math.min(100, Number(((used / limit) * 100).toFixed(1))) : 0;

  const isApproachingLimit = percentage >= 80;
  const isNearLimit = percentage >= 90;
  const isLimitReached = used >= limit;

  return {
    used,
    limit,
    remaining,
    percentage,
    plan: effectivePlan,
    requestedPlan: normStatus === "PENDING" ? rawPlanTier : null,
    status: normStatus === "UNKNOWN" ? "EXPIRED" : normStatus,
    isActivePaidPlan,
    isPendingConfirmation: normStatus === "PENDING",
    isApproachingLimit,
    isNearLimit,
    isLimitReached,
    periodStart,
    periodEnd,
    formattedPeriodStart: periodStart.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }),
    formattedPeriodEnd: periodEnd.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }),
  };
}

/**
 * Executes a callback inside a Prisma transaction holding a shop-scoped PostgreSQL
 * advisory lock so concurrent optimization requests cannot race past monthly quotas.
 */
export async function withShopQuotaLock<T>(
  shopDomain: string,
  fn: (tx: typeof prisma) => Promise<T>,
  dbClient: PrismaBillingClient = prisma
): Promise<T> {
  return runBillingTransaction(dbClient, async (tx) => {
    if (typeof (tx as unknown as { $executeRaw?: unknown }).$executeRaw === "function") {
      try {
        await tx.$executeRaw!`SELECT pg_advisory_xact_lock(hashtext(${shopDomain}))`;
      } catch {
        // Advisory locks require PostgreSQL; non-Postgres test shims may skip safely
      }
    }
    return fn(tx as unknown as typeof prisma);
  });
}

/**
 * Feature gate check: verifies if shop has sufficient monthly optimization credits.
 */
export async function canOptimizeImage(
  shopDomain: string,
  count: number = 1,
  dbClient: PrismaBillingClient = prisma
): Promise<FeatureGateCheck> {
  const usage = await getMonthlyUsage(shopDomain, dbClient);

  if (usage.remaining < count) {
    return {
      allowed: false,
      used: usage.used,
      limit: usage.limit,
      remaining: usage.remaining,
      plan: usage.plan,
      code: "USAGE_LIMIT_EXCEEDED",
      error: `Monthly optimization limit reached (${usage.used} of ${usage.limit} images used). Upgrade to Pro or Growth to continue optimizing images.`,
    };
  }

  return {
    allowed: true,
    used: usage.used,
    limit: usage.limit,
    remaining: usage.remaining,
    plan: usage.plan,
  };
}

/**
 * Feature gate check: verifies if format (e.g., AVIF) is permitted for shop's active plan.
 */
export async function canUseFormat(
  shopDomain: string,
  format: string,
  dbClient: PrismaBillingClient = prisma,
  now: Date = new Date()
): Promise<boolean> {
  const { shop, subscription } = await getOrCreateShopSubscription(shopDomain, dbClient);
  const effectivePlan = resolveEffectivePlanTier(subscription, {
    installed: shop?.installed !== false,
    now,
  });
  const planConfig = getPlanConfig(effectivePlan);
  const normFormat = format.toLowerCase().trim() as PlanConfig["allowedFormats"][number];
  return planConfig.allowedFormats.includes(normFormat);
}

/**
 * Feature gate check: verifies if Automatic Optimization is permitted for shop's active plan.
 */
export async function canUseAutomaticOptimization(
  shopDomain: string,
  dbClient: PrismaBillingClient = prisma,
  now: Date = new Date()
): Promise<boolean> {
  const { shop, subscription } = await getOrCreateShopSubscription(shopDomain, dbClient);
  const effectivePlan = resolveEffectivePlanTier(subscription, {
    installed: shop?.installed !== false,
    now,
  });
  const planConfig = getPlanConfig(effectivePlan);
  return Boolean(planConfig.automaticOptimization);
}

/**
 * Returns the active effective PlanConfig for a shop.
 */
export async function getActivePlanConfig(
  shopDomain: string,
  dbClient: PrismaBillingClient = prisma,
  now: Date = new Date()
): Promise<PlanConfig> {
  const { shop, subscription } = await getOrCreateShopSubscription(shopDomain, dbClient);
  const effectivePlan = resolveEffectivePlanTier(subscription, {
    installed: shop?.installed !== false,
    now,
  });
  return getPlanConfig(effectivePlan);
}

/**
 * Re-validates plan permissions & quota inside background worker right before processing.
 * Note: Because a PROCESSING job is already counted inside `usage.used`, exceeding quota
 * means `usage.used > usage.limit` (e.g., shop downgraded mid-queue).
 */
export async function revalidateWorkerJobPermissions(
  shopDomain: string,
  targetFormat: string,
  dbClient: PrismaBillingClient = prisma,
  now: Date = new Date()
): Promise<{
  allowed: boolean;
  reason?: string;
  planConfig: PlanConfig;
  usage: MonthlyUsageInfo;
}> {
  const usage = await getMonthlyUsage(shopDomain, dbClient, now);
  const planConfig = getPlanConfig(usage.plan);

  if (usage.used > usage.limit) {
    return {
      allowed: false,
      reason: `Monthly optimization limit exceeded (${usage.used} of ${usage.limit} images used on ${planConfig.name} plan).`,
      planConfig,
      usage,
    };
  }

  const normalizedFormat = targetFormat.toLowerCase().trim() as PlanConfig["allowedFormats"][number];
  if (!planConfig.allowedFormats.includes(normalizedFormat)) {
    return {
      allowed: false,
      reason: `${normalizedFormat.toUpperCase()} format is not permitted on the ${planConfig.name} plan. Please upgrade to continue.`,
      planConfig,
      usage,
    };
  }

  return {
    allowed: true,
    planConfig,
    usage,
  };
}

interface ShopifyActiveSubscriptionNode {
  id: string;
  name?: string;
  status?: string;
  currentPeriodEnd?: string | null;
  lineItems?: Array<{
    plan?: {
      pricingDetails?: {
        price?: { amount?: string | number };
      };
    };
  }>;
}

export function inferPlanTierFromShopifySubscription(
  sub?: Pick<ShopifyActiveSubscriptionNode, "name" | "lineItems"> | null
): PlanTierType {
  if (!sub) return "FREE";
  const subName = (sub.name || "").toUpperCase();
  if (subName.includes("GROWTH")) return "GROWTH";
  if (subName.includes("PRO")) return "PRO";

  const amountRaw = sub.lineItems?.[0]?.plan?.pricingDetails?.price?.amount;
  const parsedAmount = amountRaw !== undefined ? Number(amountRaw) : NaN;
  if (Number.isFinite(parsedAmount)) {
    if (Math.abs(parsedAmount - PLAN_CONFIGS.GROWTH.price) < 0.01) return "GROWTH";
    if (Math.abs(parsedAmount - PLAN_CONFIGS.PRO.price) < 0.01) return "PRO";
  }

  return "FREE";
}

/**
 * Initiates Shopify App Subscription creation via official GraphQL mutation.
 */
export async function createShopifySubscription(
  admin: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> },
  shopDomain: string,
  planTier: PlanTierType | string,
  returnUrl?: string,
  options?: {
    dbClient?: PrismaBillingClient;
    nowFn?: () => Date;
  }
): Promise<{
  success: boolean;
  confirmationUrl?: string;
  shopifySubscriptionId?: string;
  code?: string;
  error?: string;
}> {
  const validatedTier = parsePlanTier(planTier);
  if (!validatedTier) {
    return {
      success: false,
      code: "INVALID_PLAN",
      error: `Invalid subscription plan '${String(planTier)}'. Supported plans are FREE, PRO, and GROWTH.`,
    };
  }

  if (validatedTier === "FREE") {
    return cancelShopifySubscription(admin, shopDomain, options);
  }

  const dbClient = options?.dbClient ?? prisma;
  const now = options?.nowFn ? options.nowFn() : new Date();

  const returnUrlCheck = resolveSafeBillingReturnUrl(returnUrl, shopDomain, validatedTier);
  if (!returnUrlCheck.valid) {
    console.warn(`[BILLING] Rejected unsafe returnUrl for ${shopDomain}: ${returnUrlCheck.error}`);
    return { success: false, code: "INVALID_RETURN_URL", error: returnUrlCheck.error };
  }

  if (!acquireBillingLock(shopDomain)) {
    return {
      success: false,
      code: "BILLING_IN_PROGRESS",
      error: "A subscription change is already in progress for this store. Please wait a moment.",
    };
  }

  try {
    const { shop, subscription } = await getOrCreateShopSubscription(shopDomain, dbClient);

    // Check against duplicate active subscription on the exact same plan tier
    if (
      subscription?.status === "ACTIVE" &&
      subscription.plan === validatedTier &&
      subscription.shopifySubscriptionId
    ) {
      const liveCheck = await syncSubscription(admin, shopDomain, dbClient, now);
      if (!liveCheck.synced || (liveCheck.plan === validatedTier && liveCheck.status === "ACTIVE")) {
        return {
          success: false,
          code: "ALREADY_SUBSCRIBED",
          error: `Your store already has an active ${getPlanConfig(validatedTier).name} subscription.`,
        };
      }
    }

    const plan = getPlanConfig(validatedTier);
    const effectiveReturnUrl = returnUrlCheck.url;

    console.log(`[BILLING] Subscription requested: ${validatedTier} ($${plan.price}/mo) for ${shopDomain}`);

    const mutation = `#graphql
      mutation CreateSubscription(
        $name: String!
        $lineItems: [AppSubscriptionLineItemInput!]!
        $returnUrl: URL!
        $test: Boolean
      ) {
        appSubscriptionCreate(
          name: $name
          lineItems: $lineItems
          returnUrl: $returnUrl
          test: $test
        ) {
          appSubscription {
            id
            status
            currentPeriodEnd
          }
          confirmationUrl
          userErrors {
            field
            message
          }
        }
      }
    `;

    const isTest =
      process.env.NODE_ENV !== "production" ||
      process.env.SHOPIFY_BILLING_TEST !== "false";

    interface SubscriptionCreateResponse {
      data?: {
        appSubscriptionCreate?: {
          appSubscription?: { id?: string; status?: string; currentPeriodEnd?: string | null };
          confirmationUrl?: string;
          userErrors?: Array<{ message: string; field?: string[] }>;
        };
      };
      errors?: Array<{ message: string }>;
    }
    const result = await executeShopifyGraphQLWithRetry<SubscriptionCreateResponse>(
      () =>
        admin.graphql(mutation, {
          variables: {
            name: `Image Optimizer ${plan.name} Plan`,
            returnUrl: effectiveReturnUrl,
            test: isTest,
            lineItems: [
              {
                plan: {
                  appRecurringPricingDetails: {
                    price: {
                      amount: plan.price,
                      currencyCode: plan.currency,
                    },
                    interval: plan.billingInterval,
                  },
                },
              },
            ],
          },
        }),
      {
        operation: "appSubscriptionCreate",
        shopDomain,
        maxInlineRetries: 2,
        inlineWaitCapMs: 3000,
      }
    );
    const payload = result.data?.appSubscriptionCreate;

    if (result.errors || (payload?.userErrors && payload.userErrors.length > 0)) {
      const errorMsg =
        payload?.userErrors?.map((e) => e.message).join(", ") ||
        result.errors?.map((e) => e.message).join(", ") ||
        "Shopify billing mutation rejected";
      console.error(`[BILLING] Subscription creation failed for ${shopDomain}:`, errorMsg);
      return { success: false, code: "SHOPIFY_BILLING_REJECTED", error: errorMsg };
    }

    const appSubscription = payload?.appSubscription;
    const confirmationUrl = payload?.confirmationUrl;

    if (!confirmationUrl || !/^https:\/\//i.test(confirmationUrl)) {
      return {
        success: false,
        code: "INVALID_CONFIRMATION_URL",
        error: "Shopify did not provide a valid HTTPS confirmation URL.",
      };
    }

    if (!appSubscription?.id || typeof appSubscription.id !== "string") {
      return {
        success: false,
        code: "MISSING_SUBSCRIPTION_ID",
        error: "Shopify did not return a valid subscription ID.",
      };
    }

    const hasExistingActivePaid =
      subscription?.status === "ACTIVE" &&
      resolveEffectivePlanTier(subscription, { installed: shop.installed, now }) !== "FREE" &&
      Boolean(subscription.shopifySubscriptionId);

    // Preserve active paid plan row until Shopify confirms replacement via sync/webhook;
    // for FREE or non-active stores, record explicit PENDING confirmation state.
    if (!hasExistingActivePaid) {
      await dbClient.subscription.upsert({
        where: { shopId: shop.id },
        create: {
          shopId: shop.id,
          shopifySubscriptionId: appSubscription.id,
          plan: validatedTier,
          status: "PENDING",
          price: plan.price,
          billingInterval: plan.billingInterval,
          currentPeriodEnd: appSubscription.currentPeriodEnd
            ? new Date(appSubscription.currentPeriodEnd)
            : null,
          activatedAt: null,
        },
        update: {
          shopifySubscriptionId: appSubscription.id,
          plan: validatedTier,
          status: "PENDING",
          price: plan.price,
          billingInterval: plan.billingInterval,
          currentPeriodEnd: appSubscription.currentPeriodEnd
            ? new Date(appSubscription.currentPeriodEnd)
            : null,
          activatedAt: null,
        },
      });
    }

    console.log(`[BILLING] Subscription created with confirmationUrl: ${confirmationUrl}`);
    return {
      success: true,
      confirmationUrl,
      shopifySubscriptionId: appSubscription.id,
    };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to create subscription via Shopify API.";
    console.error(`[BILLING] Exception creating subscription for ${shopDomain}:`, errMsg);
    return { success: false, code: "SHOPIFY_BILLING_ERROR", error: errMsg };
  } finally {
    releaseBillingLock(shopDomain);
  }
}

/**
 * Cancels active paid Shopify subscription and resets store to FREE plan ONLY after
 * Shopify confirms cancellation (or verifies no active subscription remains on Shopify).
 * Disables paid-tier ShopSettings (`autoOptimize`, `enableAvif`) atomically on downgrade.
 */
export async function cancelShopifySubscription(
  admin: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> } | null,
  shopDomain: string,
  options?: {
    dbClient?: PrismaBillingClient;
    nowFn?: () => Date;
  }
): Promise<{ success: boolean; code?: string; error?: string }> {
  console.log(`[BILLING] Subscription cancel requested for ${shopDomain}`);

  if (!acquireBillingLock(shopDomain)) {
    return {
      success: false,
      code: "BILLING_IN_PROGRESS",
      error: "A billing change is already in progress for this store. Please wait a moment.",
    };
  }

  const dbClient = options?.dbClient ?? prisma;
  const now = options?.nowFn ? options.nowFn() : new Date();

  try {
    const { shop, subscription } = await getOrCreateShopSubscription(shopDomain, dbClient);

    // If an active Shopify subscription ID exists, Shopify MUST confirm cancellation before updating DB
    if (subscription?.shopifySubscriptionId) {
      if (!admin) {
        return {
          success: false,
          code: "SHOPIFY_ADMIN_UNAVAILABLE",
          error: "Shopify Admin API client unavailable to cancel active subscription.",
        };
      }

      const cancelMutation = `#graphql
        mutation CancelSubscription($id: ID!) {
          appSubscriptionCancel(id: $id) {
            appSubscription {
              id
              status
            }
            userErrors {
              field
              message
            }
          }
        }
      `;

      interface CancelSubscriptionResponse {
        data?: {
          appSubscriptionCancel?: {
            appSubscription?: { id?: string; status?: string };
            userErrors?: Array<{ field?: string[]; message: string }>;
          };
        };
        errors?: Array<{ message: string }>;
      }

      const cancelJson = await executeShopifyGraphQLWithRetry<CancelSubscriptionResponse>(
        () =>
          admin.graphql(cancelMutation, {
            variables: { id: subscription.shopifySubscriptionId },
          }),
        {
          operation: "appSubscriptionCancel",
          shopDomain,
          maxInlineRetries: 2,
          inlineWaitCapMs: 3000,
        }
      );

      if (cancelJson.errors && cancelJson.errors.length > 0) {
        const msg = cancelJson.errors.map((e) => e.message).join(", ");
        console.error(`[BILLING] appSubscriptionCancel GraphQL errors for ${shopDomain}:`, msg);
        return { success: false, code: "SHOPIFY_CANCEL_FAILED", error: msg };
      }

      const userErrors = cancelJson.data?.appSubscriptionCancel?.userErrors || [];
      if (userErrors.length > 0) {
        const msg = userErrors.map((e) => e.message).join(", ");
        // If charge was pending or already cancelled on Shopify, verify activeSubscriptions is empty before local reset
        if (/pending|not found|already cancelled|cannot be cancelled/i.test(msg)) {
          const verified = await syncSubscription(admin, shopDomain, dbClient, now);
          if (verified.synced && verified.plan === "FREE") {
            return { success: true };
          }
        }
        console.error(`[BILLING] appSubscriptionCancel userErrors for ${shopDomain}:`, msg);
        return { success: false, code: "SHOPIFY_CANCEL_REJECTED", error: msg };
      }
    }

    // Update local database record to FREE plan and disable paid settings atomically
    await runBillingTransaction(dbClient, async (tx) => {
      await tx.subscription.upsert({
        where: { shopId: shop.id },
        create: {
          shopId: shop.id,
          plan: "FREE",
          status: "ACTIVE",
          price: 0.0,
          currentPeriodEnd: null,
          activatedAt: null,
          cancelledAt: now,
        },
        update: {
          plan: "FREE",
          status: "ACTIVE",
          price: 0.0,
          shopifySubscriptionId: null,
          currentPeriodEnd: null,
          activatedAt: null,
          cancelledAt: now,
        },
      });

      await disablePaidPlanSettings(shop.id, tx);
    });

    console.log(`[BILLING] Subscription successfully reset to FREE and paid features disabled for ${shopDomain}`);
    return { success: true };
  } catch (cancelErr: unknown) {
    const cancelMsg = cancelErr instanceof Error ? cancelErr.message : "Shopify cancel error";
    console.error(`[BILLING] Exception calling appSubscriptionCancel for ${shopDomain}:`, cancelMsg);
    return {
      success: false,
      code: "SHOPIFY_CANCEL_FAILED",
      error: `Unable to cancel Shopify subscription: ${cancelMsg}`,
    };
  } finally {
    releaseBillingLock(shopDomain);
  }
}

/**
 * Synchronizes subscription status from Shopify GraphQL with local database.
 */
export async function syncSubscription(
  admin: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> },
  shopDomain: string,
  dbClient: PrismaBillingClient = prisma,
  now: Date = new Date()
): Promise<{
  plan: PlanTierType;
  status: string;
  synced: boolean;
  error?: string;
  shopifySubscriptionId?: string | null;
}> {
  try {
    const query = `#graphql
      query GetActiveSubscriptions {
        currentAppInstallation {
          id
          activeSubscriptions {
            id
            name
            status
            currentPeriodEnd
            test
            lineItems {
              id
              plan {
                pricingDetails {
                  __typename
                  ... on AppRecurringPricing {
                    price {
                      amount
                      currencyCode
                    }
                    interval
                  }
                }
              }
            }
          }
        }
      }
    `;

    const result = await executeShopifyGraphQLWithRetry<{
      data?: {
        currentAppInstallation?: {
          activeSubscriptions?: ShopifyActiveSubscriptionNode[];
        };
      };
      errors?: Array<{ message?: string }>;
    }>(
      () => admin.graphql(query),
      {
        operation: "syncSubscription",
        shopDomain,
        maxInlineRetries: 2,
        inlineWaitCapMs: 3000,
      }
    );
    if (result.errors && Array.isArray(result.errors) && result.errors.length > 0) {
      throw new Error(result.errors.map((e: { message?: string }) => e.message).join(", "));
    }

    const activeSubscriptions = result.data?.currentAppInstallation?.activeSubscriptions || [];
    const { shop, subscription: existingSub } = await getOrCreateShopSubscription(shopDomain, dbClient);

    const activePaidSub = activeSubscriptions.find((sub) => {
      const st = normalizeSubscriptionStatus(sub.status || "ACTIVE");
      return st === "ACTIVE" && inferPlanTierFromShopifySubscription(sub) !== "FREE";
    });

    if (activePaidSub) {
      const planTier = inferPlanTierFromShopifySubscription(activePaidSub);
      const currentPeriodEnd = activePaidSub.currentPeriodEnd
        ? new Date(activePaidSub.currentPeriodEnd)
        : null;

      await dbClient.subscription.upsert({
        where: { shopId: shop.id },
        create: {
          shopId: shop.id,
          shopifySubscriptionId: activePaidSub.id,
          plan: planTier,
          status: "ACTIVE",
          price: getPlanConfig(planTier).price,
          currentPeriodEnd,
          activatedAt: now,
        },
        update: {
          shopifySubscriptionId: activePaidSub.id,
          plan: planTier,
          status: "ACTIVE",
          price: getPlanConfig(planTier).price,
          currentPeriodEnd,
          activatedAt: existingSub?.activatedAt ?? now,
          cancelledAt: null,
        },
      });

      console.log(`[BILLING] Subscription synchronized from Shopify for ${shopDomain}: ${planTier} (ACTIVE)`);
      return {
        plan: planTier,
        status: "ACTIVE",
        synced: true,
        shopifySubscriptionId: activePaidSub.id,
      };
    }

    // Handle explicit non-ACTIVE Shopify statuses if returned (e.g. FROZEN/EXPIRED/DECLINED)
    const firstNonActive = activeSubscriptions[0];
    const nonActiveStatus = firstNonActive ? normalizeSubscriptionStatus(firstNonActive.status) : "UNKNOWN";

    await runBillingTransaction(dbClient, async (tx) => {
      await tx.subscription.upsert({
        where: { shopId: shop.id },
        create: {
          shopId: shop.id,
          plan: "FREE",
          status: "ACTIVE",
          price: 0.0,
          currentPeriodEnd: null,
          activatedAt: null,
        },
        update: {
          plan: "FREE",
          status:
            nonActiveStatus === "FROZEN" ||
            nonActiveStatus === "EXPIRED" ||
            nonActiveStatus === "DECLINED"
              ? nonActiveStatus
              : "ACTIVE",
          price: 0.0,
          shopifySubscriptionId: null,
          currentPeriodEnd: null,
          activatedAt: null,
        },
      });
      await disablePaidPlanSettings(shop.id, tx);
    });

    const resolvedStatus =
      nonActiveStatus === "FROZEN" || nonActiveStatus === "EXPIRED" || nonActiveStatus === "DECLINED"
        ? nonActiveStatus
        : "ACTIVE";

    return { plan: "FREE", status: resolvedStatus, synced: true, shopifySubscriptionId: null };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Sync error";
    console.error(`[BILLING] Error synchronizing subscription for ${shopDomain}:`, errMsg);
    const { shop, subscription } = await getOrCreateShopSubscription(shopDomain, dbClient);
    const effectivePlan = resolveEffectivePlanTier(subscription, {
      installed: shop?.installed !== false,
      now,
    });
    return {
      plan: effectivePlan,
      status: subscription?.status || "ACTIVE",
      synced: false,
      error: errMsg,
      shopifySubscriptionId: subscription?.shopifySubscriptionId ?? null,
    };
  }
}
