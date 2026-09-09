import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
    const { payload, topic, shop } = await authenticate.webhook(request);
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
