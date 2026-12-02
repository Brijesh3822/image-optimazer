import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import {
  getMonthlyUsage,
  createShopifySubscription,
  cancelShopifySubscription,
  syncSubscription,
} from "../services/billing.server";
import { getAllPlanConfigs, getPlanConfig, parsePlanTier } from "../services/plans.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";
import { secureJsonResponse } from "../utils/securityHeaders.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  let admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"];
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch {
    return secureJsonResponse(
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
    await prisma.shop.upsert({
      where: { shopifyDomain: session.shop },
      create: { shopifyDomain: session.shop, installed: true },
      update: { installed: true, uninstalledAt: null },
    });

    let synced: boolean | undefined;
    let syncError: string | null = null;
    if (shouldSync) {
      const syncResult = await syncSubscription(admin, session.shop);
      synced = syncResult.synced;
      if (!syncResult.synced) {
        syncError = sanitizeErrorMessage(
          syncResult.error,
          "Unable to verify live subscription status with Shopify."
        );
      }
    }

    const usage = await getMonthlyUsage(session.shop);
    const plans = getAllPlanConfigs();
    const currentPlanConfig = getPlanConfig(usage.plan);

    return secureJsonResponse(
      {
        success: true,
        shop: session.shop,
        usage,
        currentPlan: currentPlanConfig,
        plans,
        ...(shouldSync ? { synced, syncError } : {}),
      },
      { status: 200 },
      session.shop
    );
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to load billing details.";
    console.error(`[BillingAPI] Error loading billing info for ${session.shop}:`, errMsg);
    return secureJsonResponse(
      { success: false, error: sanitizeErrorMessage(errMsg, "Failed to load billing details.") },
      { status: 500 },
      session.shop
    );
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST") {
    return secureJsonResponse({ success: false, error: "Method not allowed. Use POST." }, { status: 405 });
  }

  let admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"];
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch {
    return secureJsonResponse(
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
    return secureJsonResponse({ success: false, error: "Invalid JSON payload." }, { status: 400 }, session.shop);
  }

  const actionType = String(body.action || "subscribe").trim().toLowerCase();
  const returnUrl = typeof body.returnUrl === "string" ? body.returnUrl : undefined;

  try {
    await prisma.shop.upsert({
      where: { shopifyDomain: session.shop },
      create: { shopifyDomain: session.shop, installed: true },
      update: { installed: true, uninstalledAt: null },
    });

    if (actionType === "subscribe") {
      const parsedPlan = parsePlanTier(body.plan);
      if (!parsedPlan) {
        return secureJsonResponse(
          {
            success: false,
            code: "INVALID_PLAN",
            error: "Invalid or unknown subscription plan. Please select Pro or Growth.",
          },
          { status: 400 },
          session.shop
        );
      }

      if (parsedPlan === "FREE") {
        return secureJsonResponse(
          {
            success: false,
            code: "USE_CANCEL_ACTION",
            error: "Use the cancel action to downgrade a paid subscription to Free.",
          },
          { status: 400 },
          session.shop
        );
      }

      const result = await createShopifySubscription(admin, session.shop, parsedPlan, returnUrl);
      if (!result.success) {
        const statusCode =
          result.code === "ALREADY_SUBSCRIBED" || result.code === "BILLING_IN_PROGRESS" ? 409 : 400;
        return secureJsonResponse(
          {
            success: false,
            code: result.code || "SUBSCRIPTION_FAILED",
            error: sanitizeErrorMessage(result.error, "Subscription creation failed."),
          },
          { status: statusCode },
          session.shop
        );
      }

      const usage = await getMonthlyUsage(session.shop);
      return secureJsonResponse(
        {
          success: true,
          plan: parsedPlan,
          confirmationUrl: result.confirmationUrl,
          usage,
        },
        { status: 200 },
        session.shop
      );
    }

    if (actionType === "cancel") {
      const cancelResult = await cancelShopifySubscription(admin, session.shop);
      if (!cancelResult.success) {
        const statusCode = cancelResult.code === "BILLING_IN_PROGRESS" ? 409 : 502;
        return secureJsonResponse(
          {
            success: false,
            code: cancelResult.code || "SHOPIFY_CANCEL_FAILED",
            error: sanitizeErrorMessage(cancelResult.error, "Failed to cancel subscription in Shopify."),
          },
          { status: statusCode },
          session.shop
        );
      }

      const usage = await getMonthlyUsage(session.shop);
      return secureJsonResponse(
        {
          success: true,
          message: "Subscription cancelled. Store is now on the Free plan.",
          usage,
        },
        { status: 200 },
        session.shop
      );
    }

    if (actionType === "sync") {
      const syncRes = await syncSubscription(admin, session.shop);
      const usage = await getMonthlyUsage(session.shop);
      if (!syncRes.synced) {
        return secureJsonResponse(
          {
            success: false,
            synced: false,
            code: "SHOPIFY_SYNC_FAILED",
            error: sanitizeErrorMessage(
              syncRes.error,
              "Unable to verify subscription status with Shopify."
            ),
            usage,
          },
          { status: 502 },
          session.shop
        );
      }

      return secureJsonResponse(
        {
          success: true,
          synced: true,
          plan: syncRes.plan,
          status: syncRes.status,
          usage,
        },
        { status: 200 },
        session.shop
      );
    }

    return secureJsonResponse(
      { success: false, error: `Unknown billing action: ${actionType}` },
      { status: 400 },
      session.shop
    );
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Billing action failed.";
    console.error(`[BillingAPI] Action error for ${session.shop}:`, errMsg);
    return secureJsonResponse(
      { success: false, error: sanitizeErrorMessage(errMsg, "Billing action failed.") },
      { status: 500 },
      session.shop
    );
  }
};
