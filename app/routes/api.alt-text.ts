import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";
import { secureJsonResponse } from "../utils/securityHeaders.server";
import { updateShopifyFileAltText } from "../services/shopifyFileOptimizer.server";
import { ShopifyThrottledError } from "../utils/workerRetry.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST" && request.method.toUpperCase() !== "PUT") {
    return secureJsonResponse(
      { success: false, error: "Method not allowed. Use POST or PUT." },
      { status: 405 }
    );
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

  // Rate Limiting (60 requests / minute per shop)
  const rateLimit = checkRateLimit(`${session.shop}:alt-text`, {
    maxRequests: 60,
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
    return secureJsonResponse(
      { success: false, error: "Invalid JSON request payload." },
      { status: 400 },
      session.shop
    );
  }

  const { fileId, altText, previousAltText } = body || {};

  if (!fileId || typeof fileId !== "string" || !fileId.startsWith("gid://shopify/")) {
    return secureJsonResponse(
      { success: false, error: "Invalid or missing Shopify fileId. Must be a valid Shopify GID." },
      { status: 400 },
      session.shop
    );
  }

  const cleanAltText = typeof altText === "string" ? altText.trim().slice(0, 512) : null;

  try {
    const { altText: finalAlt } = await updateShopifyFileAltText(
      admin,
      session.shop,
      fileId,
      cleanAltText
    );

    // Record alt text change history in Prisma
    try {
      await prisma.imageAltTextHistory.create({
        data: {
          shop: session.shop,
          fileId,
          previousAltText: typeof previousAltText === "string" ? previousAltText : null,
          newAltText: finalAlt || "",
          source: "MANUAL",
        },
      });
    } catch (historyErr: unknown) {
      const historyMsg = historyErr instanceof Error ? historyErr.message : "History save failed";
      console.warn(`[AltText] Could not save history record for ${fileId}:`, historyMsg);
    }

    return secureJsonResponse(
      {
        success: true,
        data: {
          fileId,
          altText: finalAlt,
          updated: true,
        },
      },
      { status: 200 },
      session.shop
    );
  } catch (error: unknown) {
    if (error instanceof ShopifyThrottledError) {
      const retryAfterSec = Math.max(1, Math.ceil((error.retryAfterMs || 5000) / 1000));
      return secureJsonResponse(
        {
          success: false,
          code: "SHOPIFY_THROTTLED",
          retryAfterSeconds: retryAfterSec,
          error: `Shopify API rate limit reached. Waiting ${retryAfterSec}s before retrying.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(retryAfterSec) },
        },
        session.shop
      );
    }
    const rawError = error instanceof Error ? error.message : "Unable to update alt text in Shopify.";
    console.error("[AltText] Failed to update alt text:", rawError);
    const isClientRejection = /Shopify GraphQL error:|invalid|not found|access denied|write_files/i.test(rawError);
    return secureJsonResponse(
      { success: false, error: sanitizeErrorMessage(rawError, "Unable to update alt text in Shopify.") },
      { status: isClientRejection ? 400 : 500 },
      session.shop
    );
  }
};
