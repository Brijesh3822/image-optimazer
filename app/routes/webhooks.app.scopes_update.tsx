import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  let authContext;
  try {
    authContext = await authenticate.webhook(request);
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Invalid webhook signature";
    console.error("[ScopesUpdateWebhook] Authentication failed:", msg);
    return new Response(null, { status: 401 });
  }

  const { payload, topic, shop } = authContext;
  console.log(`[Webhook] Received ${topic} for ${shop}`);

  const current = (payload?.current as string[]) || [];
  if (shop && current.length > 0) {
    try {
      await db.session.updateMany({
        where: { shop },
        data: {
          scope: current.join(","),
        },
      });
      console.log(`[Webhook] Successfully updated session scopes for ${shop} to: ${current.join(",")}`);
    } catch (err) {
      console.error(`[Webhook] Failed to update session scopes for ${shop}:`, err);
    }
  }
  return new Response();
};
