import prisma from "../db.server";
import { getPlanConfig, type PlanTierType, type PlanConfig } from "./plans.server";

export interface MonthlyUsageInfo {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  plan: PlanTierType;
  status: string;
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
 * Ensures a Shop and default FREE Subscription record exist for the shopDomain.
 */
export async function getOrCreateShopSubscription(shopDomain: string) {
  const shop = await prisma.shop.upsert({
    where: { shopifyDomain: shopDomain },
    create: {
      shopifyDomain: shopDomain,
      installed: true,
    },
    update: {
      installed: true,
    },
    include: {
      subscription: true,
    },
  });

  if (!shop.subscription) {
    const subscription = await prisma.subscription.create({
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
 * Calculates current monthly billing period bounds.
 */
export function getBillingPeriod(
  currentPeriodEnd?: Date | null,
  activatedAt?: Date | null
): { periodStart: Date; periodEnd: Date } {
  const now = new Date();

  if (currentPeriodEnd && currentPeriodEnd > now) {
    const periodEnd = new Date(currentPeriodEnd);
    let periodStart = new Date(periodEnd);
    periodStart.setDate(periodStart.getDate() - 30);
    if (activatedAt && activatedAt <= now && activatedAt >= periodStart) {
      periodStart = new Date(activatedAt);
    }
    // Set to start of day for periodStart to prevent millisecond rounding issues
    periodStart.setHours(0, 0, 0, 0);
    return { periodStart, periodEnd };
  }

  // Calendar month fallback
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { periodStart, periodEnd };
}

/**
 * Computes monthly optimized image usage from real completed database records.
 * Strictly prevents counting pending/failed/retried jobs multiple times.
 */
export async function getMonthlyUsage(shopDomain: string): Promise<MonthlyUsageInfo> {
  const { subscription } = await getOrCreateShopSubscription(shopDomain);
  const planTier: PlanTierType = (subscription?.plan as PlanTierType) || "FREE";
  const planConfig = getPlanConfig(planTier);

  const { periodStart, periodEnd } = getBillingPeriod(
    subscription?.currentPeriodEnd,
    subscription?.activatedAt
  );

  // Query actual completed optimizations and active pending/processing jobs for this shop in current billing period
  let completedCount = 0;
  let activeJobsCount = 0;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const [completedRes, activeJobsRes] = await Promise.all([
        prisma.imageOptimization.count({
          where: {
            shop: shopDomain,
            status: "COMPLETED",
            updatedAt: {
              gte: periodStart,
              lte: periodEnd,
            },
          },
        }),
        prisma.optimizationJob.count({
          where: {
            shop: { shopifyDomain: shopDomain },
            status: { in: ["PENDING", "PROCESSING"] },
            createdAt: {
              gte: periodStart,
              lte: periodEnd,
            },
          },
        }),
      ]);
      completedCount = completedRes;
      activeJobsCount = activeJobsRes;
      break;
    } catch (err: unknown) {
      if (attempt === 2) {
        const errMsg = err instanceof Error ? err.message : "DB query error";
        console.error(`[Billing] Error counting monthly usage for ${shopDomain}:`, errMsg);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    }
  }

  const limit = planConfig.monthlyImageLimit;
  const used = completedCount + activeJobsCount;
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
    plan: planTier,
    status: subscription?.status || "ACTIVE",
    isApproachingLimit,
    isNearLimit,
    isLimitReached,
    periodStart,
    periodEnd,
    formattedPeriodStart: periodStart.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    formattedPeriodEnd: periodEnd.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
  };
}

/**
 * Feature gate check: verifies if shop has sufficient monthly optimization credits.
 */
export async function canOptimizeImage(shopDomain: string, count: number = 1): Promise<FeatureGateCheck> {
  const usage = await getMonthlyUsage(shopDomain);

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
 * Feature gate check: verifies if format (e.g., AVIF) is permitted for shop's plan.
 */
export async function canUseFormat(shopDomain: string, format: string): Promise<boolean> {
  const { subscription } = await getOrCreateShopSubscription(shopDomain);
  const planConfig = getPlanConfig(subscription?.plan);
  const normFormat = format.toLowerCase().trim() as PlanConfig["allowedFormats"][number];
  return planConfig.allowedFormats.includes(normFormat);
}

/**
 * Feature gate check: verifies if Automatic Optimization is permitted for shop's plan.
 */
export async function canUseAutomaticOptimization(shopDomain: string): Promise<boolean> {
  const { subscription } = await getOrCreateShopSubscription(shopDomain);
  const planConfig = getPlanConfig(subscription?.plan);
  return Boolean(planConfig.automaticOptimization);
}

/**
 * Initiates Shopify App Subscription creation via official GraphQL mutation.
 */
export async function createShopifySubscription(
  admin: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> },
  shopDomain: string,
  planTier: PlanTierType,
  returnUrl?: string
): Promise<{ success: boolean; confirmationUrl?: string; error?: string }> {
  if (planTier === "FREE") {
    // Downgrade to FREE directly
    await cancelShopifySubscription(admin, shopDomain);
    return { success: true };
  }

  const plan = getPlanConfig(planTier);
  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const effectiveReturnUrl =
    returnUrl || `https://${shopDomain}/admin/apps/${apiKey}/app?billing=confirmed&plan=${planTier}`;

  console.log(`[BILLING] Subscription requested: ${planTier} ($${plan.price}/mo) for ${shopDomain}`);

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

  try {
    const isTest =
      process.env.NODE_ENV !== "production" ||
      process.env.SHOPIFY_BILLING_TEST !== "false";

    const response = await admin.graphql(mutation, {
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
    });

    interface SubscriptionCreateResponse {
      data?: {
        appSubscriptionCreate?: {
          appSubscription?: { id?: string; currentPeriodEnd?: string | null };
          confirmationUrl?: string;
          userErrors?: Array<{ message: string; field?: string[] }>;
        };
      };
      errors?: Array<{ message: string }>;
    }
    const result = (await response.json()) as SubscriptionCreateResponse;
    const payload = result.data?.appSubscriptionCreate;

    if (result.errors || (payload?.userErrors && payload.userErrors.length > 0)) {
      const errorMsg =
        payload?.userErrors?.map((e) => e.message).join(", ") ||
        result.errors?.map((e) => e.message).join(", ") ||
        "Shopify billing mutation rejected";
      console.error(`[BILLING] Subscription creation failed for ${shopDomain}:`, errorMsg);
      return { success: false, error: errorMsg };
    }

    const appSubscription = payload?.appSubscription;
    const confirmationUrl = payload?.confirmationUrl;

    if (!confirmationUrl) {
      return { success: false, error: "Shopify did not provide a confirmation URL." };
    }

    // Save pending subscription in database
    const { shop } = await getOrCreateShopSubscription(shopDomain);
    await prisma.subscription.upsert({
      where: { shopId: shop.id },
      create: {
        shopId: shop.id,
        shopifySubscriptionId: appSubscription?.id || null,
        plan: planTier,
        status: "PENDING",
        price: plan.price,
        billingInterval: plan.billingInterval,
        currentPeriodEnd: appSubscription?.currentPeriodEnd ? new Date(appSubscription.currentPeriodEnd) : null,
      },
      update: {
        shopifySubscriptionId: appSubscription?.id || null,
        plan: planTier,
        status: "PENDING",
        price: plan.price,
        billingInterval: plan.billingInterval,
        currentPeriodEnd: appSubscription?.currentPeriodEnd ? new Date(appSubscription.currentPeriodEnd) : null,
      },
    });

    console.log(`[BILLING] Subscription created with confirmationUrl: ${confirmationUrl}`);
    return {
      success: true,
      confirmationUrl,
    };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to create subscription via Shopify API.";
    console.error(`[BILLING] Exception creating subscription for ${shopDomain}:`, errMsg);
    return { success: false, error: errMsg };
  }
}

/**
 * Cancels active paid Shopify subscription and resets store to FREE plan.
 */
export async function cancelShopifySubscription(
  admin: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> } | null,
  shopDomain: string
): Promise<{ success: boolean; error?: string }> {
  console.log(`[BILLING] Subscription cancelled requested for ${shopDomain}`);

  const { shop, subscription } = await getOrCreateShopSubscription(shopDomain);

  // If there's an active Shopify subscription ID and admin client is available, cancel on Shopify
  if (subscription?.shopifySubscriptionId && admin) {
    try {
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

      await admin.graphql(cancelMutation, {
        variables: { id: subscription.shopifySubscriptionId },
      });
    } catch (cancelErr: unknown) {
      const cancelMsg = cancelErr instanceof Error ? cancelErr.message : "Shopify cancel error";
      console.warn(`[BILLING] Shopify appSubscriptionCancel API warning for ${shopDomain}:`, cancelMsg);
    }
  }

  // Update local database record to FREE plan
  await prisma.subscription.upsert({
    where: { shopId: shop.id },
    create: {
      shopId: shop.id,
      plan: "FREE",
      status: "ACTIVE",
      price: 0.0,
      cancelledAt: new Date(),
    },
    update: {
      plan: "FREE",
      status: "ACTIVE",
      price: 0.0,
      shopifySubscriptionId: null,
      cancelledAt: new Date(),
    },
  });

  console.log(`[BILLING] Subscription successfully reset to FREE for ${shopDomain}`);
  return { success: true };
}

/**
 * Synchronizes subscription status from Shopify GraphQL with local database.
 */
export async function syncSubscription(
  admin: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> },
  shopDomain: string
): Promise<{ plan: PlanTierType; status: string }> {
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

    const response = await admin.graphql(query);
    const result = await response.json();
    const activeSubscriptions = result.data?.currentAppInstallation?.activeSubscriptions || [];

    const { shop } = await getOrCreateShopSubscription(shopDomain);

    if (activeSubscriptions.length > 0) {
      const activeSub = activeSubscriptions[0];
      const subName = (activeSub.name || "").toUpperCase();

      const planTier: PlanTierType = subName.includes("GROWTH")
        ? "GROWTH"
        : subName.includes("PRO")
          ? "PRO"
          : "FREE";

      const currentPeriodEnd = activeSub.currentPeriodEnd ? new Date(activeSub.currentPeriodEnd) : null;

      await prisma.subscription.upsert({
        where: { shopId: shop.id },
        create: {
          shopId: shop.id,
          shopifySubscriptionId: activeSub.id,
          plan: planTier,
          status: "ACTIVE",
          price: getPlanConfig(planTier).price,
          currentPeriodEnd,
          activatedAt: new Date(),
        },
        update: {
          shopifySubscriptionId: activeSub.id,
          plan: planTier,
          status: "ACTIVE",
          price: getPlanConfig(planTier).price,
          currentPeriodEnd,
        },
      });

      console.log(`[BILLING] Subscription synchronized from Shopify for ${shopDomain}: ${planTier} (${activeSub.status})`);
      return { plan: planTier, status: "ACTIVE" };
    } else {
      // No active paid subscription on Shopify -> FREE
      await prisma.subscription.upsert({
        where: { shopId: shop.id },
        create: {
          shopId: shop.id,
          plan: "FREE",
          status: "ACTIVE",
          price: 0.0,
        },
        update: {
          plan: "FREE",
          status: "ACTIVE",
          price: 0.0,
        },
      });

      return { plan: "FREE", status: "ACTIVE" };
    }
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Sync error";
    console.error(`[BILLING] Error synchronizing subscription for ${shopDomain}:`, errMsg);
    const { subscription } = await getOrCreateShopSubscription(shopDomain);
    return { plan: (subscription?.plan as PlanTierType) || "FREE", status: subscription?.status || "ACTIVE" };
  }
}
