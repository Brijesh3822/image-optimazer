import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { optimizeImage } from "../services/imageOptimizer.server";
import type { TargetImageFormat } from "../services/imageOptimizer.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { canOptimizeImage, canUseFormat } from "../services/billing.server";
import { validateSafeDownloadUrl, sanitizeErrorMessage } from "../utils/security.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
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
  let session: any;
  try {
    const authResult = await authenticate.admin(request);
    session = authResult.session;
  } catch (authErr: any) {
    return Response.json(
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

  let body: any;
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      const formData = await request.formData();
      body = Object.fromEntries(formData);
    }
  } catch (err: any) {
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
  const targetFormat: TargetImageFormat | undefined =
    format && validFormats.includes(format.toLowerCase() as TargetImageFormat)
      ? (format.toLowerCase() as TargetImageFormat)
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

  try {
    const result = await optimizeImage({
      imageUrl,
      fileName: fileName || "image",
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

    const mimeType =
      result.optimizedFormat === "webp"
        ? "image/webp"
        : result.optimizedFormat === "png"
          ? "image/png"
          : result.optimizedFormat === "avif"
            ? "image/avif"
            : "image/jpeg";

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
  } catch (err: any) {
    return Response.json(
      {
        success: false,
        error: sanitizeErrorMessage(err?.message, "Optimization failed."),
      },
      { status: 500 }
    );
  }
};
