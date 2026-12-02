import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { getGrantedShopifyScopes } from "../services/shopifyFileOptimizer.server";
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
  } catch (authError: unknown) {
    const rawMessage = authError instanceof Error ? authError.message : "Auth error";
    console.error("[DiagnosticsAPI] Authentication failed:", rawMessage);
    return secureJsonResponse(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  try {
    // Rate Limiting (60 requests / minute per shop)
    const rateLimit = checkRateLimit(`${session.shop}:diagnostics`, {
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    const liveScopes = await getGrantedShopifyScopes(admin);
    const hasReadFiles = liveScopes.includes("read_files");
    const hasWriteFiles = liveScopes.includes("write_files");

    return secureJsonResponse(
      {
        shop: session.shop,
        scopes: liveScopes,
        hasReadFiles,
        hasWriteFiles,
      },
      { status: 200 },
      session.shop
    );
  } catch (error: unknown) {
    const rawMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[DiagnosticsAPI] Error fetching diagnostics:", rawMessage);
    return secureJsonResponse(
      {
        error: "Unable to retrieve diagnostics. Ensure valid Shopify authentication.",
        message: sanitizeErrorMessage(rawMessage, "Unknown error"),
      },
      { status: 500 },
      session.shop
    );
  }
};
