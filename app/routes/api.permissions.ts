import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { checkShopifyFileScopes } from "../services/shopifyFileOptimizer.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";

async function handlePermissionsCheck(request: Request) {
  try {
    const { admin, session } = await authenticate.admin(request);

    // Rate Limiting (60 requests / minute per shop)
    const rateLimit = checkRateLimit(`${session.shop}:permissions`, {
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    const result = await checkShopifyFileScopes(admin, session.shop, session.scope);

    const apiKey = process.env.SHOPIFY_API_KEY || "";
    const reauthUrl = session.shop
      ? `https://${session.shop}/admin/oauth/install?client_id=${apiKey}`
      : `/auth/login`;

    if (result.hasWriteFiles) {
      return Response.json(
        {
          success: true,
          hasWriteFiles: true,
          hasReadFiles: result.hasReadFiles,
          scopes: result.scopes,
          message: "write_files permission is available",
        },
        { status: 200 }
      );
    }

    return Response.json(
      {
        success: false,
        hasWriteFiles: false,
        hasReadFiles: result.hasReadFiles,
        scopes: result.scopes,
        requiredScope: "write_files",
        reauthUrl,
        message: "The app needs write_files permission to update Shopify files.",
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("[PermissionsAPI] Error checking file permissions:", message);
    return Response.json(
      {
        success: false,
        hasWriteFiles: false,
        hasReadFiles: false,
        error: {
          code: "SHOPIFY_API_ERROR",
          message: sanitizeErrorMessage(message, "Unable to check Shopify permissions."),
        },
      },
      { status: 200 }
    );
  }
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  return handlePermissionsCheck(request);
};

export const action = async ({ request }: ActionFunctionArgs) => {
  return handlePermissionsCheck(request);
};
