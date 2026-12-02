import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { getAnalyticsData, type DateRangePreset } from "../services/analytics.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";
import { secureJsonResponse } from "../utils/securityHeaders.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    session = authResult.session;
  } catch (authError: unknown) {
    const message = authError instanceof Error ? authError.message : "Auth error";
    console.error("[AnalyticsAPI] Authentication failed:", message);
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
  const rateLimit = checkRateLimit(`${session.shop}:analytics`, {
    maxRequests: 60,
    windowSeconds: 60,
  });
  if (!rateLimit.allowed) {
    return createRateLimitResponse(rateLimit);
  }

  const url = new URL(request.url);
  const rawRange = url.searchParams.get("range") || "30d";
  const rawFrom = url.searchParams.get("from") || undefined;
  const rawTo = url.searchParams.get("to") || undefined;

  // Validate range param against allowable presets
  const validPresets: DateRangePreset[] = ["today", "7d", "30d", "month", "all", "custom"];
  const range: DateRangePreset = validPresets.includes(rawRange as DateRangePreset)
    ? (rawRange as DateRangePreset)
    : "30d";

  // Validate custom date formats if present
  let safeFrom = rawFrom;
  let safeTo = rawTo;
  if (range === "custom") {
    if (safeFrom && isNaN(new Date(safeFrom).getTime())) {
      safeFrom = undefined;
    }
    if (safeTo && isNaN(new Date(safeTo).getTime())) {
      safeTo = undefined;
    }
  }

  try {
    const analytics = await getAnalyticsData(session.shop, {
      range,
      from: safeFrom,
      to: safeTo,
    });

    return secureJsonResponse(analytics, { status: 200 }, session.shop);
  } catch (error: unknown) {
    const rawMessage = error instanceof Error ? error.message : "Internal error";
    console.error(`[AnalyticsAPI] Error generating analytics for ${session?.shop}:`, rawMessage);
    return secureJsonResponse(
      {
        success: false,
        error: sanitizeErrorMessage(rawMessage, "Failed to load optimization analytics."),
      },
      { status: 500 },
      session.shop
    );
  }
};
