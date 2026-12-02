import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import {
  optimizeAndReplaceShopifyFile,
  checkShopifyFileScopes,
} from "../services/shopifyFileOptimizer.server";
import { getStoreSettings } from "../services/settings.server";
import {
  canUseFormat,
  getActivePlanConfig,
  getMonthlyUsage,
  withShopQuotaLock,
} from "../services/billing.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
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
      message: "Shopify File Optimizer API is active.",
      endpoint: "POST /api/optimize-file",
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

  let admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"];
  let session: { shop: string; scope?: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch (authError: unknown) {
    const message = authError instanceof Error ? authError.message : "Auth error";
    console.error("[OptimizeFile] Authentication error:", message);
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
    return secureJsonResponse(
      {
        success: false,
        code: "MISSING_WRITE_FILES_SCOPE",
        requiredScope: "write_files",
        needsReauth: true,
        reauthUrl,
        error:
          "The app needs the 'write_files' permission to update your Shopify files. Please click the button below to grant permission in your store.",
      },
      { status: 403 },
      session.shop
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
    return secureJsonResponse(
      { success: false, error: "Invalid request payload. Expected JSON." },
      { status: 400 },
      session.shop
    );
  }

  const { fileId, imageUrl, fileName, altText, format, quality, width } =
    body || {};

  if (!fileId || typeof fileId !== "string" || !fileId.startsWith("gid://shopify/")) {
    return secureJsonResponse(
      { success: false, error: "Invalid or missing required field: 'fileId'." },
      { status: 400 },
      session.shop
    );
  }

  if (!imageUrl || typeof imageUrl !== "string") {
    return secureJsonResponse(
      { success: false, error: "Missing required field: 'imageUrl'." },
      { status: 400 },
      session.shop
    );
  }

  // SSRF Check on image URL
  const ssrfCheck = validateSafeDownloadUrl(imageUrl);
  if (!ssrfCheck.valid) {
    return secureJsonResponse(
      {
        success: false,
        code: "SECURITY_VIOLATION_SSRF",
        error: ssrfCheck.error || "The provided image URL is not allowed.",
      },
      { status: 400 },
      session.shop
    );
  }

  // Retrieve store settings & plan limits and validate optimization parameters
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

  const effectiveFormat = parsedParams.format;
  const effectiveQuality = parsedParams.quality ?? storeSettings.quality ?? 80;
  const effectiveWidth = parsedParams.width;

  // Server-side format restriction check (e.g. AVIF only on Pro/Growth)
  if (effectiveFormat === "avif") {
    const isAvifAllowed = await canUseFormat(session.shop, "avif");
    if (!isAvifAllowed) {
      return secureJsonResponse(
        {
          success: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error: "AVIF compression is available on the Pro and Growth plans. Please upgrade to use AVIF format.",
        },
        { status: 403 },
        session.shop
      );
    }
  }

  // Atomic quota check & PROCESSING job reservation under per-shop lock
  const reservation = await withShopQuotaLock(session.shop, async (tx) => {
    const liveUsage = await getMonthlyUsage(session.shop, tx);
    if (liveUsage.remaining <= 0) {
      return { allowed: false as const, usage: liveUsage };
    }

    const shopRecord = await tx.shop.upsert({
      where: { shopifyDomain: session.shop },
      create: { shopifyDomain: session.shop, installed: true },
      update: { installed: true },
    });

    let imageRecord = await tx.image.findFirst({
      where: {
        shopId: shopRecord.id,
        OR: [{ shopifyMediaId: fileId }, { shopifyImageId: fileId }],
      },
    });

    if (!imageRecord) {
      const storeFilesProduct = await tx.product.upsert({
        where: {
          shopId_shopifyProductId: {
            shopId: shopRecord.id,
            shopifyProductId: "gid://shopify/StoreFiles",
          },
        },
        create: {
          shopId: shopRecord.id,
          shopifyProductId: "gid://shopify/StoreFiles",
          title: "Store Content Files",
          status: "active",
        },
        update: {},
      });

      imageRecord = await tx.image.create({
        data: {
          shopId: shopRecord.id,
          productId: storeFilesProduct.id,
          shopifyImageId: fileId,
          shopifyMediaId: fileId,
          originalUrl: imageUrl,
          originalFileName: typeof fileName === "string" ? fileName : null,
          status: "PROCESSING",
        },
      });
    }

    const activeJob = await tx.optimizationJob.findFirst({
      where: {
        shopId: shopRecord.id,
        imageId: imageRecord.id,
        status: { in: ["PENDING", "PROCESSING"] },
      },
    });
    if (activeJob) {
      return { allowed: true as const, alreadyActive: true as const, usage: liveUsage };
    }

    const job = await tx.optimizationJob.create({
      data: {
        shopId: shopRecord.id,
        productId: imageRecord.productId,
        imageId: imageRecord.id,
        status: "PROCESSING",
        targetFormat: effectiveFormat,
        quality: effectiveQuality,
        startedAt: new Date(),
      },
    });

    return {
      allowed: true as const,
      alreadyActive: false as const,
      usage: liveUsage,
      jobId: job.id,
      imageId: imageRecord.id,
    };
  });

  if (!reservation.allowed) {
    console.warn(`[OptimizeFile] Usage limit reached for ${session.shop}: ${reservation.usage.used}/${reservation.usage.limit}`);
    return secureJsonResponse(
      {
        success: false,
        code: "USAGE_LIMIT_EXCEEDED",
        error: `Monthly optimization limit reached (${reservation.usage.used} of ${reservation.usage.limit} images). Please upgrade your plan to continue.`,
        usage: reservation.usage,
      },
      { status: 403 },
      session.shop
    );
  }

  if (reservation.alreadyActive) {
    return secureJsonResponse(
      {
        success: false,
        code: "OPTIMIZATION_IN_PROGRESS",
        error: "This file is already currently being optimized. Please wait for the current operation to finish.",
      },
      { status: 409 },
      session.shop
    );
  }

  try {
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
        width: effectiveWidth,
      },
    });

    if (!result.success) {
      const isLarger = result.reason === "optimized_image_larger";
      const isAnimated = result.reason === "animated_image";
      const isSkipped = isLarger || isAnimated;
      const skipMsg = isAnimated
        ? `${result.error} (skipped)`
        : "Optimized file was not smaller than original (skipped).";
      const safeErrMsg = isSkipped
        ? skipMsg
        : sanitizeErrorMessage(result.error, "Image optimization failed.");

      await prisma.$transaction([
        prisma.optimizationJob.update({
          where: { id: reservation.jobId },
          data: {
            status: isSkipped ? "COMPLETED" : "FAILED",
            completedAt: new Date(),
            originalSizeBytes: result.originalSize || 0,
            optimizedSizeBytes: isSkipped ? result.optimizedSize || result.originalSize || 0 : 0,
            savedBytes: 0,
            compressionPercent: 0,
            errorMessage: safeErrMsg,
          },
        }),
        prisma.image.updateMany({
          where: { id: reservation.imageId },
          data: {
            status: isSkipped ? "OPTIMIZED" : "FAILED",
            lastError: safeErrMsg,
            ...(isSkipped ? { savedBytes: 0, compressionPercent: 0 } : {}),
          },
        }),
      ]).catch((dbErr) => {
        console.warn("[OptimizeFile] Could not finalize OptimizationJob state:", dbErr);
      });

      const httpStatus = result.requiredScope === "write_files" ? 403 : 200;

      return secureJsonResponse(
        {
          success: false,
          code: isSkipped ? "OPTIMIZATION_SKIPPED" : result.code || "OPTIMIZATION_FAILED",
          error: isLarger
            ? "Optimization skipped: The optimized image was not smaller than the original."
            : sanitizeErrorMessage(result.error, "Image optimization failed."),
          requiredScope: result.requiredScope,
          reauthUrl: result.requiredScope === "write_files" ? reauthUrl : undefined,
          reason: result.reason,
          fileId: result.fileId,
        },
        { status: httpStatus },
        session.shop
      );
    }

    await prisma.$transaction([
      prisma.optimizationJob.update({
        where: { id: reservation.jobId },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          originalSizeBytes: result.originalSize,
          optimizedSizeBytes: result.optimizedSize,
          savedBytes: result.savedBytes,
          compressionPercent: result.savedPercentage,
          errorMessage: null,
        },
      }),
      prisma.image.updateMany({
        where: { id: reservation.imageId },
        data: {
          status: "OPTIMIZED",
          optimizedUrl: result.optimizedUrl,
          optimizedFileName: result.optimizedFileName,
          optimizedFormat: result.optimizedFormat,
          optimizedWidth: result.optimizedWidth,
          optimizedHeight: result.optimizedHeight,
          originalSizeBytes: result.originalSize,
          optimizedSizeBytes: result.optimizedSize,
          savedBytes: result.savedBytes,
          compressionPercent: result.savedPercentage,
          optimizedAt: new Date(),
          lastError: null,
        },
      }),
    ]).catch((dbErr) => {
      console.warn("[OptimizeFile] Could not finalize COMPLETED OptimizationJob state:", dbErr);
    });

    return secureJsonResponse(result, { status: 200 }, session.shop);
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "Image optimization failed.";
    const safeMsg = sanitizeErrorMessage(rawMsg, "Image optimization failed.");
    await prisma.$transaction([
      prisma.optimizationJob.update({
        where: { id: reservation.jobId },
        data: {
          status: "FAILED",
          completedAt: new Date(),
          errorMessage: safeMsg,
        },
      }),
      prisma.image.updateMany({
        where: { id: reservation.imageId },
        data: {
          status: "FAILED",
          lastError: safeMsg,
        },
      }),
    ]).catch(() => {});

    return secureJsonResponse(
      {
        success: false,
        code: "OPTIMIZATION_FAILED",
        error: safeMsg,
      },
      { status: 500 },
      session.shop
    );
  }
};
