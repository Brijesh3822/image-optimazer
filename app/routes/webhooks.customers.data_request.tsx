import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

/**
 * Mandatory GDPR Compliance Webhook: customers/data_request
 *
 * When a customer requests their data from a merchant under GDPR or similar privacy laws,
 * Shopify sends a webhook to this endpoint.
 *
 * The Image Optimizer app does NOT collect, store, or process any personal customer
 * information (PII). Therefore, this endpoint logs the receipt safely and returns
 * HTTP 200 to acknowledge compliance without disclosing any sensitive records.
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  let authContext;
  try {
    authContext = await authenticate.webhook(request);
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Invalid signature";
    console.error("[GDPR] customers/data_request signature verification failed:", msg);
    return new Response(null, { status: 401 });
  }

  const { shop, topic, payload } = authContext as {
    shop: string;
    topic: string;
    payload?: { customer?: { id?: string | number }; data_request?: { id?: string | number } };
  };
  console.log(`[GDPR] Received ${topic} for ${shop}`);

  // Safely extract request metadata without logging customer PII
  const customerId = payload?.customer?.id;
  const requestId = payload?.data_request?.id;

  console.log(`[GDPR] Verified customers/data_request for shop: ${shop}, request ID: ${requestId || "unknown"}`);
  console.log(`[GDPR] App stores no retail customer PII for customer ${customerId || "unknown"}. Compliance confirmed.`);

  // Return HTTP 200 OK immediately
  return new Response(JSON.stringify({ message: "No customer personal data is collected or retained by Image Optimizer." }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
