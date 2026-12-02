import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { handleProductWebhook } from "../services/productWebhook.server";
import { extractWebhookDeliveryId } from "../utils/webhookIdempotency.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  console.log("[AUTO-OPTIMIZE] Webhook route reached");
  const webhookId = extractWebhookDeliveryId(request);

  let authContext;
  try {
    authContext = await authenticate.webhook(request);
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Invalid signature";
    console.error("[AUTO-OPTIMIZE] Webhook authentication failed:", msg);
    return new Response(null, { status: 401 });
  }

  const { shop, topic, payload, admin, session } = authContext;
  console.log("[AUTO-OPTIMIZE] Webhook authenticated");
  console.log(`Shop: ${shop}`);

  try {
    await handleProductWebhook({
      shop,
      topic,
      payload,
      admin,
      session,
      webhookId,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    console.error(`[AUTO-OPTIMIZE] Unexpected error processing ${topic} for ${shop}:`, message);
  }

  // Webhooks must return HTTP 200 quickly to prevent Shopify retry storm
  return new Response(null, { status: 200 });
};
