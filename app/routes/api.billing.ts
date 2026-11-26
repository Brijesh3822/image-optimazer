import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import {
  getMonthlyUsage,
  createShopifySubscription,
  cancelShopifySubscription,
  syncSubscription,
} from "../services/billing.server";
import { getAllPlanConfigs, getPlanConfig, type PlanTierType } from "../services/plans.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  let admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"];
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch {
    return Response.json(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  const url = new URL(request.url);
  const shouldSync = url.searchParams.get("sync") === "true";

  try {
    if (shouldSync) {
      await syncSubscription(admin, session.shop);
    }

    const usage = await getMonthlyUsage(session.shop);
    const plans = getAllPlanConfigs();
    const currentPlanConfig = getPlanConfig(usage.plan);

    return Response.json({
      success: true,
      shop: session.shop,
      usage,
      currentPlan: currentPlanConfig,
      plans,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to load billing details.";
    console.error(`[BillingAPI] Error loading billing info for ${session.shop}:`, errMsg);
    return Response.json(
      { success: false, error: sanitizeErrorMessage(errMsg, "Failed to load billing details.") },
      { status: 500 }
    );
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST") {
    return Response.json({ success: false, error: "Method not allowed. Use POST." }, { status: 405 });
  }

  let admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"];
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch {
    return Response.json(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  // Rate Limiting (30 requests / minute per shop)
  const rateLimit = checkRateLimit(`${session.shop}:billing`, {
    maxRequests: 30,
    windowSeconds: 60,
  });
  if (!rateLimit.allowed) {
    return createRateLimitResponse(rateLimit);
  }

  let body: Record<string, unknown> = {};
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = (await request.json()) as Record<string, unknown>;
    } else {
      const formData = await request.formData();
      body = Object.fromEntries(formData);
    }
  } catch {
    return Response.json({ success: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const actionType = String(body.action || "subscribe").toLowerCase();
  const rawPlan = String(body.plan || "FREE").toUpperCase();
  const plan: PlanTierType = rawPlan === "PRO" || rawPlan === "GROWTH" ? rawPlan : "FREE";
  const returnUrl = typeof body.returnUrl === "string" ? body.returnUrl : undefined;

  try {
    if (actionType === "subscribe") {
      const result = await createShopifySubscription(admin, session.shop, plan, returnUrl);
      if (!result.success) {
        return Response.json({ success: false, error: sanitizeErrorMessage(result.error, "Subscription creation failed.") }, { status: 400 });
      }
      return Response.json({
        success: true,
        plan,
        confirmationUrl: result.confirmationUrl,
      });
    }

    if (actionType === "cancel") {
      await cancelShopifySubscription(admin, session.shop);
      const usage = await getMonthlyUsage(session.shop);
      return Response.json({
        success: true,
        message: "Subscription cancelled. Store is now on the Free plan.",
        usage,
      });
    }

    if (actionType === "sync") {
      const syncRes = await syncSubscription(admin, session.shop);
      const usage = await getMonthlyUsage(session.shop);
      return Response.json({
        success: true,
        plan: syncRes.plan,
        status: syncRes.status,
        usage,
      });
    }

    return Response.json({ success: false, error: `Unknown billing action: ${actionType}` }, { status: 400 });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Billing action failed.";
    console.error(`[BillingAPI] Action error for ${session.shop}:`, errMsg);
    return Response.json({ success: false, error: sanitizeErrorMessage(errMsg, "Billing action failed.") }, { status: 500 });
  }
};
