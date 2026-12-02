import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";
import { disablePaidPlanSettings } from "../services/billing.server";
import {
  extractWebhookDeliveryId,
  uninstallWebhookDeliveryStore,
} from "../utils/webhookIdempotency.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const webhookId = extractWebhookDeliveryId(request);
  let authContext;
  try {
    authContext = await authenticate.webhook(request);
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Invalid webhook signature";
    console.error("[UninstallWebhook] Authentication failed:", msg);
    return new Response(null, { status: 401 });
  }

  const { shop, session, topic } = authContext;
  const dedup = uninstallWebhookDeliveryStore.tryBeginDelivery({
    shop,
    topic: topic || "app/uninstalled",
    webhookId,
  });

  if (!dedup.accepted) {
    console.log(`[UninstallWebhook] Duplicate delivery skipped (${dedup.reason}) for ${shop}`);
    return new Response();
  }

  console.log(`Received ${topic} webhook for ${shop}`);

  let finishedCleanly = false;
  try {
    // Update Shop record, reset Subscription to FREE, disable paid automation settings, and cancel jobs
    const shopRecord = await db.shop.findUnique({ where: { shopifyDomain: shop } });
    if (shopRecord) {
      await db.shop.update({
        where: { id: shopRecord.id },
        data: {
          installed: false,
          uninstalledAt: new Date(),
        },
      });

      await db.subscription.updateMany({
        where: { shopId: shopRecord.id },
        data: {
          plan: "FREE",
          status: "CANCELLED",
          price: 0.0,
          shopifySubscriptionId: null,
          currentPeriodEnd: null,
          activatedAt: null,
          cancelledAt: new Date(),
        },
      });

      await disablePaidPlanSettings(shopRecord.id, db);

      // Cancel all pending and processing optimization jobs to prevent worker leaks
      await db.optimizationJob.updateMany({
        where: {
          shopId: shopRecord.id,
          status: { in: ["PENDING", "PROCESSING"] },
        },
        data: {
          status: "CANCELLED",
          errorMessage: "Job cancelled due to app uninstallation.",
        },
      });
      console.log(`[UninstallWebhook] Reset plan to FREE, disabled automation, and cancelled jobs for ${shop}`);
    }

    // Delete all sessions for this shop reliably on uninstall
    if (session || shop) {
      await db.session.deleteMany({ where: { shop } }).catch(() => {});
    }

    finishedCleanly = true;
    return new Response();
  } catch (err) {
    console.warn(`[UninstallWebhook] Error updating shop/subscription status for ${shop}:`, err);
    return new Response("Error handling uninstall webhook", { status: 500 });
  } finally {
    if (finishedCleanly) {
      uninstallWebhookDeliveryStore.markCompleted(dedup.deliveryKey);
    } else {
      uninstallWebhookDeliveryStore.releaseInFlight(dedup.deliveryKey);
    }
  }
};
