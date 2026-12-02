import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { optimizeImage, getImageMimeType } from "../services/imageOptimizer.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { canOptimizeImage, canUseFormat, getActivePlanConfig } from "../services/billing.server";
import { getStoreSettings } from "../services/settings.server";
import { validateSafeDownloadUrl, sanitizeErrorMessage } from "../utils/security.server";
import { parseAndValidateOptimizationParams } from "../utils/validation.server";
import { secureJsonResponse } from "../utils/securityHeaders.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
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

  return secureJsonResponse(
    {
      message: "Image Optimizer API is active.",
      supportedFormats: ["jpeg", "jpg", "png", "webp", "avif", "original"],
      defaultFormat: "webp",
      defaultQuality: 80,
    },
    { status: 200 },
    session.shop
  );
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST") {
    return secureJsonResponse(
      { success: false, error: "Method not allowed. Use POST." },
      { status: 405 }
    );
  }

  // 1. Authenticate Shopify Admin Session
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    session = authResult.session;
  } catch (authErr: unknown) {
    const message = authErr instanceof Error ? authErr.message : "Auth error";
    console.error("[OptimizeImage] Auth failed:", message);
    return secureJsonResponse(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  // 2. Server-side Rate Limiting (60 req/min per shop)
  const rateLimit = checkRateLimit(`${session.shop}:optimize-image`, {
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
      {
        success: false,
        error: "Invalid request payload. Expected JSON body or Form data.",
      },
      { status: 400 },
      session.shop
    );
  }

  const { imageUrl, fileName, format, quality, width } = body || {};

  if (!imageUrl || typeof imageUrl !== "string") {
    return secureJsonResponse(
      {
        success: false,
        error: "Missing required field: 'imageUrl' must be a valid URL string.",
      },
      { status: 400 },
      session.shop
    );
  }

  // 3. SSRF Check on requested URL
  const ssrfCheck = validateSafeDownloadUrl(imageUrl);
  if (!ssrfCheck.valid) {
    return secureJsonResponse(
      {
        success: false,
        code: "SECURITY_VIOLATION_SSRF",
        error: ssrfCheck.error || "The requested image URL is not allowed.",
      },
      { status: 400 },
      session.shop
    );
  }

  const [storeSettings, planConfig] = await Promise.all([
    getStoreSettings(session.shop),
    getActivePlanConfig(session.shop),
  ]);

  const rawFormat =
    typeof format === "string" && format.trim().length > 0
      ? format
      : storeSettings.outputFormat || "webp";
  const configuredWidth =
    width !== undefined && width !== null && String(width).trim() !== ""
      ? width
      : !storeSettings.preserveDimensions
        ? storeSettings.maxWidth ?? undefined
        : undefined;

  const parsedParams = parseAndValidateOptimizationParams(
    {
      format: rawFormat,
      quality:
        quality !== undefined && quality !== null && String(quality).trim() !== ""
          ? quality
          : storeSettings.quality || 80,
      width: configuredWidth,
    },
    {
      maxAllowedWidth: planConfig.maxDimensions,
      defaultFormat: "webp",
    }
  );

  if (!parsedParams.valid) {
    return secureJsonResponse(
      {
        success: false,
        code: "INVALID_OPTIMIZATION_PARAMS",
        error: parsedParams.error,
      },
      { status: 400 },
      session.shop
    );
  }

  const targetFormat = parsedParams.format;
  const parsedQuality = parsedParams.quality;
  const parsedWidth = parsedParams.width;

  // 4. Server-Side Monthly Usage Limit Check
  const usageCheck = await canOptimizeImage(session.shop, 1);
  if (!usageCheck.allowed) {
    return secureJsonResponse(
      {
        success: false,
        code: "USAGE_LIMIT_EXCEEDED",
        error: usageCheck.error || "Monthly image optimization limit reached. Please upgrade your plan.",
        usage: usageCheck,
      },
      { status: 403 },
      session.shop
    );
  }

  // 5. Server-Side Format Restriction Check
  if (targetFormat === "avif") {
    const isAvifAllowed = await canUseFormat(session.shop, "avif");
    if (!isAvifAllowed) {
      return secureJsonResponse(
        {
          success: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error: "AVIF compression is available on Pro and Growth plans. Please upgrade your plan to use AVIF.",
        },
        { status: 403 },
        session.shop
      );
    }
  }

  const safeFileName = typeof fileName === "string" ? fileName : "image";

  try {
    const result = await optimizeImage({
      imageUrl,
      fileName: safeFileName,
      options: {
        format: targetFormat,
        quality: parsedQuality,
        width: parsedWidth,
        maxFileSizeBytes: planConfig.maxFileSize,
        maxDimensions: planConfig.maxDimensions,
      },
    });

    if (!result.success) {
      return secureJsonResponse(
        {
          success: false,
          code:
            result.reason === "optimized_image_larger" || result.reason === "animated_image"
              ? "OPTIMIZATION_SKIPPED"
              : "OPTIMIZATION_FAILED",
          reason: result.reason,
          error: sanitizeErrorMessage(result.error),
          originalFileName: result.originalFileName,
          originalSize: result.originalSize,
          originalWidth: result.originalWidth,
          originalHeight: result.originalHeight,
          originalFormat: result.originalFormat,
        },
        { status: 200 },
        session.shop
      );
    }

    const mimeType = getImageMimeType(result.optimizedFormat);

    const optimizedDataUrl = `data:${mimeType};base64,${result.optimizedBuffer.toString("base64")}`;

    // Success response - return metadata and preview data URL
    return secureJsonResponse(
      {
        success: true,
        originalFileName: result.originalFileName,
        optimizedFileName: result.optimizedFileName,
        originalSize: result.originalSize,
        optimizedSize: result.optimizedSize,
        savedBytes: result.savedBytes,
        savedPercentage: result.savedPercentage,
        originalWidth: result.originalWidth,
        originalHeight: result.originalHeight,
        optimizedWidth: result.optimizedWidth,
        optimizedHeight: result.optimizedHeight,
        originalFormat: result.originalFormat,
        optimizedFormat: result.optimizedFormat,
        optimizedDataUrl,
      },
      { status: 200 },
      session.shop
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Optimization failed.";
    return secureJsonResponse(
      {
        success: false,
        error: sanitizeErrorMessage(message, "Optimization failed."),
      },
      { status: 500 },
      session.shop
    );
  }
};
