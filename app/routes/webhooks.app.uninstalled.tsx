import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, session, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // Update Shop record and Subscription status on uninstall
  try {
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
          status: "CANCELLED",
          cancelledAt: new Date(),
        },
      });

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
      console.log(`[UninstallWebhook] Cancelled active/pending optimization jobs for ${shop}`);
    }
  } catch (err) {
    console.warn(`[UninstallWebhook] Error updating shop/subscription status for ${shop}:`, err);
  }

  // If this webhook already ran, the session may have been deleted previously.
  if (session) {
    await db.session.deleteMany({ where: { shop } });
  }

  return new Response();
};
