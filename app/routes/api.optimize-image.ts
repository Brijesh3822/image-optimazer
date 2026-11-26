import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { optimizeImage, getImageMimeType } from "../services/imageOptimizer.server";
import type { TargetImageFormat } from "../services/imageOptimizer.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { canOptimizeImage, canUseFormat } from "../services/billing.server";
import { validateSafeDownloadUrl, sanitizeErrorMessage } from "../utils/security.server";

export const loader = async () => {
  return Response.json(
    {
      message: "Image Optimizer API is active.",
      supportedFormats: ["jpeg", "jpg", "png", "webp", "avif"],
      defaultFormat: "webp",
      defaultQuality: 80,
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

  // 1. Authenticate Shopify Admin Session
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    session = authResult.session;
  } catch (authErr: unknown) {
    const message = authErr instanceof Error ? authErr.message : "Shopify authentication expired or invalid.";
    return Response.json(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: message,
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
    return Response.json(
      {
        success: false,
        error: "Invalid request payload. Expected JSON body or Form data.",
      },
      { status: 400 }
    );
  }

  const { imageUrl, fileName, format, quality, width } = body || {};

  if (!imageUrl || typeof imageUrl !== "string") {
    return Response.json(
      {
        success: false,
        error: "Missing required field: 'imageUrl' must be a valid URL string.",
      },
      { status: 400 }
    );
  }

  // 3. SSRF Check on requested URL
  const ssrfCheck = validateSafeDownloadUrl(imageUrl);
  if (!ssrfCheck.valid) {
    return Response.json(
      {
        success: false,
        code: "SECURITY_VIOLATION_SSRF",
        error: ssrfCheck.error || "The requested image URL is not allowed.",
      },
      { status: 400 }
    );
  }

  // 4. Server-Side Monthly Usage Limit Check
  const usageCheck = await canOptimizeImage(session.shop, 1);
  if (!usageCheck.allowed) {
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

  const parsedQuality =
    quality !== undefined && quality !== null && !isNaN(Number(quality))
      ? Math.min(100, Math.max(1, Math.round(Number(quality))))
      : undefined;

  const parsedWidth =
    width !== undefined && width !== null && !isNaN(Number(width))
      ? Math.min(10000, Math.max(1, Math.round(Number(width))))
      : undefined;

  const validFormats: TargetImageFormat[] = ["webp", "jpeg", "png", "avif", "original"];
  const rawFormat = typeof format === "string" ? format.toLowerCase() : "";
  const targetFormat: TargetImageFormat | undefined =
    rawFormat && validFormats.includes(rawFormat as TargetImageFormat)
      ? (rawFormat as TargetImageFormat)
      : undefined;

  // 5. Server-Side Format Restriction Check
  if (targetFormat === "avif") {
    const isAvifAllowed = await canUseFormat(session.shop, "avif");
    if (!isAvifAllowed) {
      return Response.json(
        {
          success: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error: "AVIF compression is available on Pro and Growth plans. Please upgrade your plan to use AVIF.",
        },
        { status: 403 }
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
      },
    });

    if (!result.success) {
      return Response.json(
        {
          success: false,
          error: sanitizeErrorMessage(result.error),
          originalFileName: result.originalFileName,
          originalSize: result.originalSize,
          originalWidth: result.originalWidth,
          originalHeight: result.originalHeight,
          originalFormat: result.originalFormat,
        },
        { status: 200 }
      );
    }

    const mimeType = getImageMimeType(result.optimizedFormat);

    const optimizedDataUrl = `data:${mimeType};base64,${result.optimizedBuffer.toString("base64")}`;

    // Success response - return metadata and preview data URL
    return Response.json(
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
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Optimization failed.";
    return Response.json(
      {
        success: false,
        error: sanitizeErrorMessage(message, "Optimization failed."),
      },
      { status: 500 }
    );
  }
};
