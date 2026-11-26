import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { getGrantedShopifyScopes } from "../services/shopifyFileOptimizer.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    const { admin, session } = await authenticate.admin(request);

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

    return Response.json(
      {
        shop: session.shop,
        scopes: liveScopes,
        hasReadFiles,
        hasWriteFiles,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const rawMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("[DiagnosticsAPI] Error fetching diagnostics:", rawMessage);
    return Response.json(
      {
        error: "Unable to retrieve diagnostics. Ensure valid Shopify authentication.",
        message: sanitizeErrorMessage(rawMessage, "Unknown error"),
      },
      { status: 500 }
    );
  }
};
