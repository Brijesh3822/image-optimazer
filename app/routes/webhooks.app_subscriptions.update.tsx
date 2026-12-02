import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { handleAppSubscriptionWebhook } from "../services/billingWebhook.server";
import { extractWebhookDeliveryId } from "../utils/webhookIdempotency.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const webhookId = extractWebhookDeliveryId(request);
  let authContext;
  try {
    authContext = await authenticate.webhook(request);
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Invalid signature";
    console.error("[BillingWebhook] Webhook signature verification failed:", msg);
    return new Response(null, { status: 401 });
  }

  const { shop, topic, payload } = authContext;

  try {
    const result = await handleAppSubscriptionWebhook({
      shop,
      topic: topic || "app_subscriptions/update",
      payload: (payload || {}) as Record<string, unknown>,
      webhookId,
    });

    if (!result.success) {
      console.warn(`[BillingWebhook] Rejected/invalid payload for ${shop}:`, result.reason);
      return new Response(JSON.stringify({ ok: false, reason: result.reason }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response();
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Webhook processing error";
    console.error(`[BillingWebhook] Transient failure for ${shop}:`, errMsg);
    return new Response("Internal error processing billing webhook", { status: 500 });
  }
};
