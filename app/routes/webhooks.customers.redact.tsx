import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

/**
 * Mandatory GDPR Compliance Webhook: customers/redact
 *
 * When a customer requests that a store redact their personal information,
 * Shopify sends a webhook to this endpoint.
 *
 * The Image Optimizer app does NOT collect, store, or process any personal customer
 * information (PII). Therefore, this endpoint logs the receipt safely and confirms
 * that no customer records exist to be redacted.
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  let authContext;
  try {
    authContext = await authenticate.webhook(request);
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Invalid signature";
    console.error("[GDPR] customers/redact signature verification failed:", msg);
    return new Response(null, { status: 401 });
  }

  const { shop, topic, payload } = authContext as {
    shop: string;
    topic: string;
    payload?: { customer?: { id?: string | number } };
  };
  console.log(`[GDPR] Received ${topic} for ${shop}`);

  const customerId = payload?.customer?.id;

  console.log(`[GDPR] Verified customers/redact for shop: ${shop}`);
  console.log(`[GDPR] Customer ID: ${customerId || "unknown"}. No consumer PII records exist to redact.`);

  // Return HTTP 200 OK
  return new Response(JSON.stringify({ success: true, message: "No customer records held." }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
