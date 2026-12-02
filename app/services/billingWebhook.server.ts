import prisma from "../db.server";
import {
  disablePaidPlanSettings,
  inferPlanTierFromShopifySubscription,
  type PrismaBillingClient,
} from "./billing.server";
import {
  getPlanConfig,
  isValidSubscriptionTransition,
  normalizeSubscriptionStatus,
  parsePlanTier,
} from "./plans.server";
import {
  billingWebhookDeliveryStore,
  type WebhookIdempotencyStore,
} from "../utils/webhookIdempotency.server";

export type PrismaBillingWebhookClient = PrismaBillingClient & {
  shop: Pick<typeof prisma.shop, "findUnique" | "upsert">;
  subscription: Pick<typeof prisma.subscription, "upsert">;
  shopSettings: Pick<typeof prisma.shopSettings, "updateMany">;
  $transaction?: typeof prisma.$transaction;
};

export interface AppSubscriptionWebhookInput {
  shop: string;
  topic: string;
  payload: Record<string, unknown>;
  webhookId?: string | null;
  dbClient?: PrismaBillingWebhookClient;
  deliveryStore?: WebhookIdempotencyStore;
  nowFn?: () => Date;
}

export interface AppSubscriptionWebhookResult {
  success: boolean;
  skipped?: boolean;
  reason?: string;
  plan?: string;
  status?: string;
}

function normalizeSubscriptionGid(rawId: unknown): string | null {
  if (typeof rawId === "number" && Number.isFinite(rawId)) {
    return `gid://shopify/AppSubscription/${Math.trunc(rawId)}`;
  }
  if (typeof rawId === "string" && rawId.trim().length > 0) {
    const trimmed = rawId.trim();
    if (trimmed.startsWith("gid://shopify/")) {
      return trimmed;
    }
    if (/^\d+$/.test(trimmed)) {
      return `gid://shopify/AppSubscription/${trimmed}`;
    }
    return trimmed;
  }
  return null;
}

async function runTx<T>(
  db: PrismaBillingWebhookClient,
  fn: (tx: PrismaBillingWebhookClient) => Promise<T>
): Promise<T> {
  if (typeof db.$transaction === "function") {
    return db.$transaction(async (tx) => fn(tx as unknown as PrismaBillingWebhookClient));
  }
  return fn(db);
}

/**
 * Processes Shopify `app_subscriptions/update` webhook events safely with:
 * - X-Shopify-Webhook-Id idempotency deduplication,
 * - Unknown / uninstalled shop rejection without resurrecting access,
 * - Out-of-order / replaced subscription termination guard,
 * - Strict status transition & plan parsing without granting unknown tiers,
 * - Atomic downgrade & paid-settings cleanup while preserving merchant history.
 */
export async function handleAppSubscriptionWebhook(
  input: AppSubscriptionWebhookInput
): Promise<AppSubscriptionWebhookResult> {
  const {
    shop,
    topic,
    payload,
    webhookId,
    dbClient = prisma,
    deliveryStore = billingWebhookDeliveryStore,
    nowFn = () => new Date(),
  } = input;

  if (!shop || typeof shop !== "string" || !shop.trim()) {
    return { success: false, reason: "INVALID_SHOP" };
  }

  if (!payload || typeof payload !== "object") {
    return { success: false, reason: "INVALID_WEBHOOK_PAYLOAD" };
  }

  const dedup = deliveryStore.tryBeginDelivery({
    shop,
    topic: topic || "app_subscriptions/update",
    webhookId,
  });

  if (!dedup.accepted) {
    return {
      success: true,
      skipped: true,
      reason: dedup.reason || "duplicate_webhook_delivery",
    };
  }

  let finishedCleanly = false;
  try {
    const rawSubObj = (
      payload.app_subscription && typeof payload.app_subscription === "object"
        ? payload.app_subscription
        : payload
    ) as Record<string, unknown>;

    const subGid = normalizeSubscriptionGid(
      rawSubObj.admin_graphql_api_id ?? rawSubObj.id
    );
    const rawStatus = rawSubObj.status;
    const mappedStatus = normalizeSubscriptionStatus(rawStatus);

    if (!subGid || mappedStatus === "UNKNOWN") {
      finishedCleanly = true;
      return {
        success: false,
        reason: "INVALID_SUBSCRIPTION_PAYLOAD",
      };
    }

    const shopRecord = await dbClient.shop.findUnique({
      where: { shopifyDomain: shop },
      include: { subscription: true },
    });

    if (!shopRecord) {
      finishedCleanly = true;
      return { success: true, skipped: true, reason: "unknown_shop" };
    }

    if (!shopRecord.installed) {
      finishedCleanly = true;
      return { success: true, skipped: true, reason: "shop_uninstalled" };
    }

    const existingSub = shopRecord.subscription;
    const now = nowFn();

    // Prevent out-of-order termination of a PREVIOUS subscription ID from wiping a newly active subscription
    const isTerminalStatus =
      mappedStatus === "CANCELLED" ||
      mappedStatus === "EXPIRED" ||
      mappedStatus === "DECLINED" ||
      mappedStatus === "FROZEN";

    if (
      isTerminalStatus &&
      existingSub?.shopifySubscriptionId &&
      existingSub.shopifySubscriptionId !== subGid
    ) {
      finishedCleanly = true;
      return {
        success: true,
        skipped: true,
        reason: "stale_replaced_subscription",
        plan: existingSub.plan,
        status: existingSub.status,
      };
    }

    // Protect against out-of-order delayed deliveries on the same subscription ID
    const eventTimeRaw = rawSubObj.updated_at || rawSubObj.created_at;
    if (
      typeof eventTimeRaw === "string" &&
      existingSub?.shopifySubscriptionId === subGid &&
      existingSub.updatedAt
    ) {
      const eventMs = new Date(eventTimeRaw).getTime();
      const existingMs = new Date(existingSub.updatedAt).getTime();
      if (Number.isFinite(eventMs) && Number.isFinite(existingMs) && eventMs + 1000 < existingMs) {
        finishedCleanly = true;
        return {
          success: true,
          skipped: true,
          reason: "stale_out_of_order_event",
          plan: existingSub.plan,
          status: existingSub.status,
        };
      }
    }

    // Check duplicate identical state
    if (
      existingSub?.shopifySubscriptionId === subGid &&
      existingSub.status === mappedStatus
    ) {
      finishedCleanly = true;
      return {
        success: true,
        skipped: true,
        reason: "duplicate_subscription_status",
        plan: existingSub.plan,
        status: existingSub.status,
      };
    }

    if (!isValidSubscriptionTransition(existingSub?.status ?? "NONE", mappedStatus)) {
      finishedCleanly = true;
      return {
        success: true,
        skipped: true,
        reason: `invalid_status_transition:${existingSub?.status ?? "NONE"}->${mappedStatus}`,
        plan: existingSub?.plan || "FREE",
        status: existingSub?.status || "ACTIVE",
      };
    }

    const subName = typeof rawSubObj.name === "string" ? rawSubObj.name : "";
    const inferredPlan = inferPlanTierFromShopifySubscription({ name: subName });

    if (mappedStatus === "ACTIVE") {
      // Never elevate privileges if Shopify subscription name does not match a known paid plan
      const targetPlan =
        inferredPlan !== "FREE"
          ? inferredPlan
          : existingSub?.shopifySubscriptionId === subGid
            ? parsePlanTier(existingSub.plan) ?? "FREE"
            : "FREE";

      const isSameActivePaid =
        targetPlan !== "FREE" &&
        existingSub?.status === "ACTIVE" &&
        existingSub.plan === targetPlan &&
        existingSub.shopifySubscriptionId === subGid;

      if (isSameActivePaid) {
        finishedCleanly = true;
        return {
          success: true,
          skipped: true,
          reason: "already_active_subscription",
          plan: targetPlan,
          status: "ACTIVE",
        };
      }

      if (targetPlan === "FREE") {
        await runTx(dbClient, async (tx) => {
          await tx.subscription.upsert({
            where: { shopId: shopRecord.id },
            create: {
              shopId: shopRecord.id,
              plan: "FREE",
              status: "ACTIVE",
              price: 0.0,
            },
            update: {
              plan: "FREE",
              status: "ACTIVE",
              price: 0.0,
              shopifySubscriptionId: null,
              currentPeriodEnd: null,
              activatedAt: null,
            },
          });
          await disablePaidPlanSettings(shopRecord.id, tx);
        });

        finishedCleanly = true;
        return { success: true, plan: "FREE", status: "ACTIVE" };
      }

      await runTx(dbClient, async (tx) => {
        await tx.subscription.upsert({
          where: { shopId: shopRecord.id },
          create: {
            shopId: shopRecord.id,
            shopifySubscriptionId: subGid,
            plan: targetPlan,
            status: "ACTIVE",
            price: getPlanConfig(targetPlan).price,
            activatedAt: now,
          },
          update: {
            shopifySubscriptionId: subGid,
            plan: targetPlan,
            status: "ACTIVE",
            price: getPlanConfig(targetPlan).price,
            activatedAt: existingSub?.activatedAt ?? now,
            cancelledAt: null,
          },
        });
      });

      finishedCleanly = true;
      return { success: true, plan: targetPlan, status: "ACTIVE" };
    }

    if (mappedStatus === "PENDING") {
      // Preserve an active paid plan if merchant has one while replacement upgrade awaits confirmation
      const hasOtherActivePaid =
        existingSub?.status === "ACTIVE" &&
        (parsePlanTier(existingSub.plan) ?? "FREE") !== "FREE" &&
        Boolean(existingSub.shopifySubscriptionId) &&
        existingSub.shopifySubscriptionId !== subGid;

      if (hasOtherActivePaid) {
        finishedCleanly = true;
        return {
          success: true,
          skipped: true,
          reason: "preserved_existing_active_plan_during_pending_upgrade",
          plan: existingSub!.plan,
          status: "ACTIVE",
        };
      }

      const pendingPlan = inferredPlan !== "FREE" ? inferredPlan : "PRO";
      await runTx(dbClient, async (tx) => {
        await tx.subscription.upsert({
          where: { shopId: shopRecord.id },
          create: {
            shopId: shopRecord.id,
            shopifySubscriptionId: subGid,
            plan: pendingPlan,
            status: "PENDING",
            price: getPlanConfig(pendingPlan).price,
            activatedAt: null,
          },
          update: {
            shopifySubscriptionId: subGid,
            plan: pendingPlan,
            status: "PENDING",
            price: getPlanConfig(pendingPlan).price,
            activatedAt: null,
          },
        });
      });

      finishedCleanly = true;
      return { success: true, plan: "FREE", status: "PENDING" };
    }

    // Terminal / non-active transitions (CANCELLED, EXPIRED, DECLINED, FROZEN):
    // Revoke paid plan & paid settings immediately while preserving all optimization history.
    await runTx(dbClient, async (tx) => {
      await tx.subscription.upsert({
        where: { shopId: shopRecord.id },
        create: {
          shopId: shopRecord.id,
          plan: "FREE",
          status: mappedStatus,
          price: 0.0,
          cancelledAt: mappedStatus === "CANCELLED" ? now : null,
        },
        update: {
          plan: "FREE",
          status: mappedStatus,
          price: 0.0,
          shopifySubscriptionId: mappedStatus === "FROZEN" ? subGid : null,
          currentPeriodEnd: null,
          activatedAt: null,
          cancelledAt: mappedStatus === "CANCELLED" ? now : existingSub?.cancelledAt ?? null,
        },
      });
      await disablePaidPlanSettings(shopRecord.id, tx);
    });

    finishedCleanly = true;
    return { success: true, plan: "FREE", status: mappedStatus };
  } finally {
    if (finishedCleanly) {
      deliveryStore.markCompleted(dedup.deliveryKey);
    } else {
      deliveryStore.releaseInFlight(dedup.deliveryKey);
    }
  }
}
