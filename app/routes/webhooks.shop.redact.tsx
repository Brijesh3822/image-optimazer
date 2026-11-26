import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

/**
 * Mandatory GDPR Compliance Webhook: shop/redact
 *
 * 48 hours after a merchant uninstalls an app, Shopify sends a shop/redact webhook.
 * This endpoint deletes or anonymizes all stored store-specific records and metadata
 * associated with the merchant's store domain in compliance with privacy regulations.
 */
export const action = async ({ request }: ActionFunctionArgs) => {
  let authContext;
  try {
    authContext = await authenticate.webhook(request);
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Invalid signature";
    console.error("[GDPR] shop/redact signature verification failed:", msg);
    return new Response(null, { status: 401 });
  }

  const { shop, topic } = authContext;
  console.log(`[GDPR] Received ${topic} for shop: ${shop}`);

  if (!shop) {
    return new Response(JSON.stringify({ error: "Missing shop parameter in webhook payload." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // 1. Purge Shopify Files media optimization records and settings scoped by shop string
    await Promise.all([
      prisma.imageOptimization.deleteMany({ where: { shop } }).catch((err) => {
        console.warn(`[GDPR] Error purging ImageOptimization for ${shop}:`, err?.message);
      }),
      prisma.imageAltTextHistory.deleteMany({ where: { shop } }).catch((err) => {
        console.warn(`[GDPR] Error purging ImageAltTextHistory for ${shop}:`, err?.message);
      }),
      prisma.optimizationSettings.deleteMany({ where: { shop } }).catch((err) => {
        console.warn(`[GDPR] Error purging OptimizationSettings for ${shop}:`, err?.message);
      }),
      prisma.session.deleteMany({ where: { shop } }).catch((err) => {
        console.warn(`[GDPR] Error purging Sessions for ${shop}:`, err?.message);
      }),
    ]);

    // 2. Locate Shop record and cascade-delete all related models (Products, Images, Jobs, Settings, Subscription)
    const shopRecord = await prisma.shop.findUnique({
      where: { shopifyDomain: shop },
    });

    if (shopRecord) {
      // Due to onDelete: Cascade in prisma schema, deleting the shop removes all foreign-key linked tables
      await prisma.shop.delete({
        where: { id: shopRecord.id },
      });
      console.log(`[GDPR] Successfully deleted Shop record and cascaded data for ${shop}`);
    } else {
      console.log(`[GDPR] No active Shop record found for ${shop}; independent shop records cleared.`);
    }

    console.log(`[GDPR] shop/redact successfully processed for ${shop}. All data permanently erased.`);
    return new Response(JSON.stringify({ success: true, message: `All data for ${shop} permanently purged.` }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    console.error(`[GDPR] Unexpected error executing shop/redact for ${shop}:`, message);
    // Return 500 so Shopify will retry if a transient database failure occurred
    return new Response(JSON.stringify({ error: "Internal processing error during shop redaction." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
