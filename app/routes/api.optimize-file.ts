import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import {
  optimizeAndReplaceShopifyFile,
  checkShopifyFileScopes,
} from "../services/shopifyFileOptimizer.server";
import { getStoreSettings } from "../services/settings.server";
import type { TargetImageFormat } from "../services/imageOptimizer.server";
import { canOptimizeImage, canUseFormat } from "../services/billing.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { validateSafeDownloadUrl, sanitizeErrorMessage } from "../utils/security.server";

export const loader = async () => {
  return Response.json(
    {
      message: "Shopify File Optimizer API is active.",
      endpoint: "POST /api/optimize-file",
    },
    { status: 200 }
  );
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST") {
    return Response.json(
      { success: false, error: "Method not allowed. Use POST." },
      { status: 405 }
    );
  }

  let admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"];
  let session: { shop: string; scope?: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch (authError: unknown) {
    const message = authError instanceof Error ? authError.message : "Shopify authentication expired or invalid.";
    console.error("[OptimizeFile] Authentication error:", message);
    return Response.json(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  // Rate Limiting (60 requests / minute per shop)
  const rateLimit = checkRateLimit(`${session.shop}:optimize-file`, {
    maxRequests: 60,
    windowSeconds: 60,
  });
  if (!rateLimit.allowed) {
    return createRateLimitResponse(rateLimit);
  }

  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const reauthUrl = session?.shop
    ? `https://${session.shop}/admin/oauth/install?client_id=${apiKey}`
    : `/auth/login`;

  // Check live permissions via Shopify Admin GraphQL
  const scopeCheck = await checkShopifyFileScopes(admin, session.shop, session.scope);

  if (!scopeCheck.hasWriteFiles) {
    console.log(
      `[OptimizeFile] Session for ${session.shop} is missing 'write_files' scope.`
    );
    return Response.json(
      {
        success: false,
        code: "MISSING_WRITE_FILES_SCOPE",
        requiredScope: "write_files",
        needsReauth: true,
        reauthUrl,
        error:
          "The app needs the 'write_files' permission to update your Shopify files. Please click the button below to grant permission in your store.",
      },
      { status: 200 }
    );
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
    return Response.json(
      { success: false, error: "Invalid request payload. Expected JSON." },
      { status: 400 }
    );
  }

  const { fileId, imageUrl, fileName, altText, format, quality, width } =
    body || {};

  if (!fileId || typeof fileId !== "string") {
    return Response.json(
      { success: false, error: "Missing required field: 'fileId'." },
      { status: 400 }
    );
  }

  if (!imageUrl || typeof imageUrl !== "string") {
    return Response.json(
      { success: false, error: "Missing required field: 'imageUrl'." },
      { status: 400 }
    );
  }

  // SSRF Check on image URL
  const ssrfCheck = validateSafeDownloadUrl(imageUrl);
  if (!ssrfCheck.valid) {
    return Response.json(
      {
        success: false,
        code: "SECURITY_VIOLATION_SSRF",
        error: ssrfCheck.error || "The provided image URL is not allowed.",
      },
      { status: 400 }
    );
  }

  // Retrieve store settings for fallback format & quality
  const storeSettings = await getStoreSettings(session.shop);
  const rawFormat = (typeof format === "string" ? format : "") || storeSettings.outputFormat || "webp";
  const effectiveFormat = (rawFormat === "original" ? "webp" : rawFormat) as TargetImageFormat;
  const effectiveQuality = quality ? Number(quality) : storeSettings.quality || 80;

  // 1. Server-side monthly usage check
  const usageCheck = await canOptimizeImage(session.shop, 1);
  if (!usageCheck.allowed) {
    console.warn(`[OptimizeFile] Usage limit reached for ${session.shop}: ${usageCheck.used}/${usageCheck.limit}`);
    return Response.json(
      {
        success: false,
        code: "USAGE_LIMIT_EXCEEDED",
        error: usageCheck.error || "Monthly image optimization limit reached. Please upgrade your plan.",
        usage: usageCheck,
      },
      { status: 403 }
    );
  }

  // 2. Server-side format restriction check (e.g. AVIF only on Pro/Growth)
  if (effectiveFormat === "avif") {
    const isAvifAllowed = await canUseFormat(session.shop, "avif");
    if (!isAvifAllowed) {
      return Response.json(
        {
          success: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error: "AVIF compression is available on the Pro and Growth plans. Please upgrade to use AVIF format.",
        },
        { status: 403 }
      );
    }
  }

  const result = await optimizeAndReplaceShopifyFile({
    admin,
    shop: session.shop,
    fileId,
    imageUrl,
    fileName: typeof fileName === "string" ? fileName : undefined,
    altText: typeof altText === "string" ? altText : undefined,
    options: {
      format: effectiveFormat,
      quality: effectiveQuality,
      width: width ? Number(width) : undefined,
    },
  });

  if (!result.success) {
    const isLarger = result.reason === "optimized_image_larger";
    return Response.json(
      {
        success: false,
        code: isLarger ? "OPTIMIZATION_SKIPPED" : result.code || "OPTIMIZATION_FAILED",
        error: isLarger
          ? "Optimization skipped: The optimized image was not smaller than the original."
          : sanitizeErrorMessage(result.error, "Image optimization failed."),
        requiredScope: result.requiredScope,
        reauthUrl: result.requiredScope === "write_files" ? reauthUrl : undefined,
        reason: result.reason,
        fileId: result.fileId,
      },
      { status: 200 }
    );
  }

  return Response.json(result, { status: 200 });
};
