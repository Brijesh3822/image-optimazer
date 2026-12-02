import type { Prisma } from "../generated/prisma";
import prisma from "../db.server";
import { optimizeImage, type TargetImageFormat } from "./imageOptimizer.server";
import { getStoreSettings } from "./settings.server";
import {
  getActivePlanConfig,
  getMonthlyUsage,
  revalidateWorkerJobPermissions,
  withShopQuotaLock,
  type PrismaBillingClient,
} from "./billing.server";
import {
  performShopifyStagedUpload,
  updateShopifyFile,
  pollFileUntilReady,
  resolveShopifyMediaId,
} from "./shopifyFileOptimizer.server";
import { resolveCanonicalImageOptimizationFileId } from "../utils/validation.server";
import type { ClaimedJobRecord } from "./workerQueue.server";
import type { JobExecutionContext, JobExecutionOutcome } from "./workerRunner.server";
import {
  LeaseLostError,
  PermanentJobError,
  ShopifyThrottledError,
  TransientJobError,
} from "../utils/workerRetry.server";
import { composeAbortSignal } from "./shopifyRetry.server";

export { resolveCanonicalImageOptimizationFileId };

interface QueueAdminContext {
  graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response>;
}

/**
 * Resolves an authenticated GraphQL admin client for background worker jobs.
 * Attempts `shopify.unauthenticated.admin` first, with fallback to offline session stored in Prisma.
 */
async function getQueueAdmin(
  shopDomain: string,
  signal?: AbortSignal
): Promise<QueueAdminContext> {
  try {
    const { unauthenticated } = await import("../shopify.server");
    const auth = await unauthenticated.admin(shopDomain);
    if (auth?.admin) {
      return auth.admin;
    }
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Lookup failed";
    console.warn(`[Queue] unauthenticated.admin lookup failed for ${shopDomain}:`, msg);
  }

  let sessionRecord = await prisma.session.findFirst({
    where: { shop: shopDomain, isOnline: false },
    orderBy: { updatedAt: "desc" },
  });

  if (!sessionRecord) {
    sessionRecord = await prisma.session.findFirst({
      where: { shop: shopDomain },
      orderBy: { updatedAt: "desc" },
    });
  }

  if (sessionRecord?.accessToken) {
    console.warn(`[Queue] Using DB offline token HTTP fallback for ${shopDomain}; unauthenticated.admin lookup was unavailable.`);
    return {
      graphql: async (query: string, options?: { variables?: Record<string, unknown> }) => {
        const composed = composeAbortSignal([signal, AbortSignal.timeout(25000)]);
        try {
          const response = await fetch(`https://${shopDomain}/admin/api/2026-07/graphql.json`, {
            method: "POST",
            signal: composed.signal,
            headers: {
              "X-Shopify-Access-Token": sessionRecord!.accessToken,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query, variables: options?.variables }),
          });
          return response;
        } finally {
          composed.cleanup();
        }
      },
    };
  }

  throw new PermanentJobError(
    `Shopify admin session and offline token unavailable for shop ${shopDomain}. Please open the app to authenticate.`,
    "SHOPIFY_AUTH_UNAVAILABLE"
  );
}

/**
 * Executes a leased `OptimizationJob` claimed by the persistent worker process.
 * Performs permission revalidation, compression, lease ownership fencing, staged upload,
 * Shopify `fileUpdate`, and readiness polling without directly mutating final job state
 * (all lease-fenced state persistence is handled by `OptimizationWorkerRunner` + `WorkerQueueRepository`).
 */
export async function executeClaimedOptimizationJob(
  job: ClaimedJobRecord,
  context: JobExecutionContext
): Promise<JobExecutionOutcome> {
  const { image, shop, product } = job;

  if (context.signal.aborted) {
    throw context.signal.reason instanceof Error
      ? context.signal.reason
      : new LeaseLostError(job.id, job.workerId, "Job execution aborted before start.");
  }

  const canonicalFileId = resolveCanonicalImageOptimizationFileId(image);
  const storeSettings = await getStoreSettings(shop.shopifyDomain);
  const targetFormat = (job.targetFormat || storeSettings.outputFormat || "webp") as TargetImageFormat;
  const targetQuality = Math.min(100, Math.max(1, Math.round(job.quality || storeSettings.quality || 80)));

  // 1. Re-validate plan permissions, AVIF entitlement & monthly usage quota before downloading/processing
  const workerPermCheck = await revalidateWorkerJobPermissions(shop.shopifyDomain, targetFormat);
  if (!workerPermCheck.allowed) {
    throw new PermanentJobError(
      workerPermCheck.reason || "Subscription quota or plan feature restriction reached.",
      "PLAN_OR_QUOTA_RESTRICTED"
    );
  }

  const { planConfig } = workerPermCheck;
  const configuredResizeWidth = !storeSettings.preserveDimensions
    ? storeSettings.maxWidth ?? undefined
    : undefined;
  const targetWidth =
    configuredResizeWidth !== undefined
      ? Math.min(planConfig.maxDimensions, Math.max(1, configuredResizeWidth))
      : undefined;

  // 2. Download and compress image with Sharp (streaming limits + EXIF rotate + animated check)
  const optResult = await optimizeImage({
    imageUrl: image.originalUrl,
    fileName: image.originalFileName || product.title || "image",
    options: {
      format: targetFormat,
      quality: targetQuality,
      width: targetWidth,
      maxFileSizeBytes: planConfig.maxFileSize,
      maxDimensions: planConfig.maxDimensions,
      signal: context.signal,
    },
  });

  if (!optResult.success) {
    const isLarger =
      optResult.reason === "optimized_image_larger" ||
      optResult.error === "Optimized image is larger than the original image.";
    const isAnimated = optResult.reason === "animated_image";

    if (isLarger || isAnimated) {
      const skipErrorMsg = isAnimated
        ? `${optResult.error} (skipped)`
        : "Optimized file was not smaller than original (skipped).";

      return {
        kind: "skipped",
        payload: {
          canonicalFileId,
          originalFileName: image.originalFileName || product.title || "image",
          originalUrl: image.originalUrl,
          originalSize: optResult.originalSize || 0,
          optimizedSize: optResult.optimizedSize || optResult.originalSize || 0,
          originalFormat: optResult.originalFormat,
          skipReasonMessage: skipErrorMsg,
        },
      };
    }

    if (optResult.retryable) {
      if (optResult.statusCode === 429) {
        throw new ShopifyThrottledError(optResult.error, {
          status: 429,
          retryAfterMs: optResult.retryAfterMs,
        });
      }
      throw new TransientJobError(optResult.error, {
        status: optResult.statusCode,
        retryAfterMs: optResult.retryAfterMs,
      });
    }

    throw new PermanentJobError(optResult.error || "Image compression failed.");
  }

  // Verify worker still owns lease before touching Shopify Admin API
  if (!(await context.ensureLease())) {
    throw new LeaseLostError(job.id, job.workerId);
  }

  // 3. Resolve Admin client & canonical MediaImage GID
  const admin = await getQueueAdmin(shop.shopifyDomain, context.signal);

  let targetFileId: string | null = null;
  if (image.shopifyMediaId && image.shopifyMediaId.startsWith("gid://shopify/MediaImage/")) {
    targetFileId = image.shopifyMediaId;
  } else if (image.shopifyImageId && image.shopifyImageId.startsWith("gid://shopify/MediaImage/")) {
    targetFileId = image.shopifyImageId;
  } else if (
    image.shopifyImageId &&
    image.shopifyImageId.startsWith("gid://shopify/") &&
    !image.shopifyImageId.includes("ProductImage")
  ) {
    targetFileId = image.shopifyImageId;
  } else if (
    image.shopifyMediaId &&
    image.shopifyMediaId.startsWith("gid://shopify/") &&
    !image.shopifyMediaId.includes("ProductImage")
  ) {
    targetFileId = image.shopifyMediaId;
  } else {
    targetFileId = await resolveShopifyMediaId(
      admin,
      product.shopifyProductId,
      image.shopifyImageId,
      image.originalUrl,
      context.signal,
      shop.shopifyDomain
    );

    if (targetFileId) {
      await prisma.image.updateMany({
        where: { id: image.id },
        data: { shopifyMediaId: targetFileId },
      });
    }
  }

  if (!targetFileId) {
    throw new PermanentJobError(
      `Could not resolve Shopify MediaImage ID for image ${image.shopifyImageId} (product: ${product.shopifyProductId}).`,
      "MISSING_MEDIA_IMAGE_ID"
    );
  }

  // 4. Staged upload to Shopify storage
  const resourceUrl = await performShopifyStagedUpload(admin, optResult, context.signal, shop.shopifyDomain);

  // Fence right before mutating live Shopify MediaImage
  if (!(await context.ensureLease())) {
    throw new LeaseLostError(job.id, job.workerId);
  }

  // 5. Update Shopify File and await READY
  await updateShopifyFile(admin, targetFileId, resourceUrl, null, context.signal, shop.shopifyDomain);
  const verifiedNode = await pollFileUntilReady(
    admin,
    targetFileId,
    30,
    1000,
    context.signal,
    shop.shopifyDomain
  );

  const finalOptimizedUrl = verifiedNode?.url || resourceUrl;
  const finalWidth = verifiedNode?.width || optResult.optimizedWidth;
  const finalHeight = verifiedNode?.height || optResult.optimizedHeight;

  return {
    kind: "completed",
    payload: {
      targetFileId,
      optimizedUrl: finalOptimizedUrl,
      optimizedFileName: optResult.optimizedFileName,
      optimizedFormat: optResult.optimizedFormat,
      optimizedWidth: finalWidth,
      optimizedHeight: finalHeight,
      optimizedSize: optResult.optimizedSize,
      originalFileName: optResult.originalFileName || image.originalFileName || product.title || "image",
      originalFormat: optResult.originalFormat,
      originalWidth: optResult.originalWidth,
      originalHeight: optResult.originalHeight,
      originalSize: optResult.originalSize,
      savedBytes: optResult.savedBytes,
      savedPercentage: optResult.savedPercentage,
    },
  };
}

export interface QueueStatistics {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  cancelled: number;
  total: number;
}

/**
 * Retrieves aggregate queue statistics for a shop.
 */
export async function getQueueStats(shopDomain: string): Promise<QueueStatistics> {
  const shop = await prisma.shop.findUnique({
    where: { shopifyDomain: shopDomain },
  });

  if (!shop) {
    return { pending: 0, processing: 0, completed: 0, failed: 0, cancelled: 0, total: 0 };
  }

  const [pending, processing, completed, failed, cancelled] = await Promise.all([
    prisma.optimizationJob.count({ where: { shopId: shop.id, status: "PENDING" } }),
    prisma.optimizationJob.count({ where: { shopId: shop.id, status: "PROCESSING" } }),
    prisma.optimizationJob.count({ where: { shopId: shop.id, status: "COMPLETED" } }),
    prisma.optimizationJob.count({ where: { shopId: shop.id, status: "FAILED" } }),
    prisma.optimizationJob.count({ where: { shopId: shop.id, status: "CANCELLED" } }),
  ]);

  return {
    pending,
    processing,
    completed,
    failed,
    cancelled,
    total: pending + processing + completed + failed + cancelled,
  };
}

/**
 * Retries a failed or cancelled OptimizationJob under quota lock and plan format checks.
 */
export async function retryOptimizationJob(
  jobId: string,
  shopDomain: string,
  dbClient?: PrismaBillingClient
): Promise<{ success: boolean; code?: string; error?: string }> {
  try {
    return await withShopQuotaLock(
      shopDomain,
      async (tx) => {
      const job = await tx.optimizationJob.findFirst({
        where: {
          id: jobId,
          shop: { shopifyDomain: shopDomain },
        },
      });

      if (!job) {
        return { success: false, error: "Job not found." };
      }

      if (job.retryCount >= 3) {
        return {
          success: false,
          error: "Job has reached maximum retry limit (3 attempts). Please initiate a new optimization.",
        };
      }

      const [usage, planConfig] = await Promise.all([
        getMonthlyUsage(shopDomain, tx),
        getActivePlanConfig(shopDomain, tx),
      ]);

      if (usage.remaining <= 0) {
        return {
          success: false,
          code: "USAGE_LIMIT_EXCEEDED",
          error: `Monthly optimization limit reached (${usage.used} of ${usage.limit} images used). Please upgrade to retry.`,
        };
      }

      const jobFormat = (job.targetFormat || "webp").toLowerCase().trim() as (typeof planConfig.allowedFormats)[number];
      if (!planConfig.allowedFormats.includes(jobFormat)) {
        return {
          success: false,
          code: "PLAN_UPGRADE_REQUIRED",
          error: `${jobFormat.toUpperCase()} format is not permitted on the ${planConfig.name} plan.`,
        };
      }

      await tx.optimizationJob.update({
        where: { id: jobId },
        data: {
          status: "PENDING",
          errorMessage: null,
          retryCount: { increment: 1 },
        },
      });

      await tx.image.update({
        where: { id: job.imageId },
        data: { status: "PENDING", lastError: null },
      });

      return { success: true };
    },
    dbClient
    );
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : "Failed to retry job.";
    return { success: false, error };
  }
}

/**
 * Retries failed jobs for a shop under per-shop quota lock, capping retries strictly
 * to remaining monthly credits and active plan format entitlements.
 * Automatically excludes jobs that have already reached maximum retry limit (3).
 */
export async function retryFailedJobs(
  shopDomain: string,
  jobIds?: string[],
  dbClient?: PrismaBillingClient
): Promise<{
  success: boolean;
  retriedCount: number;
  skippedDueToQuota?: number;
  code?: string;
  error?: string;
}> {
  try {
    return await withShopQuotaLock(
      shopDomain,
      async (tx) => {
      const shop = await tx.shop.findUnique({
        where: { shopifyDomain: shopDomain },
      });

      if (!shop) {
        return { success: false, retriedCount: 0, error: "Shop not found." };
      }

      const failedJobs = await tx.optimizationJob.findMany({
        where: {
          shopId: shop.id,
          status: "FAILED",
          retryCount: { lt: 3 },
          ...(jobIds && jobIds.length > 0 ? { id: { in: jobIds } } : {}),
        },
        orderBy: { createdAt: "asc" },
      });

      if (failedJobs.length === 0) {
        return { success: true, retriedCount: 0 };
      }

      const [usage, planConfig] = await Promise.all([
        getMonthlyUsage(shopDomain, tx),
        getActivePlanConfig(shopDomain, tx),
      ]);

      if (usage.remaining <= 0) {
        return {
          success: false,
          retriedCount: 0,
          skippedDueToQuota: failedJobs.length,
          code: "USAGE_LIMIT_EXCEEDED",
          error: `Monthly optimization limit reached (${usage.used} of ${usage.limit} images used). Please upgrade your plan before retrying.`,
        };
      }

      const eligibleJobs = failedJobs.filter((j) => {
        const fmt = (j.targetFormat || "webp").toLowerCase().trim() as (typeof planConfig.allowedFormats)[number];
        return planConfig.allowedFormats.includes(fmt);
      });

      const cappedJobs = eligibleJobs.slice(0, usage.remaining);
      const skippedDueToQuota = eligibleJobs.length - cappedJobs.length;

      if (cappedJobs.length === 0) {
        return {
          success: false,
          retriedCount: 0,
          code: "PLAN_UPGRADE_REQUIRED",
          error: `Failed jobs require a higher plan (${planConfig.name} plan does not permit the queued format).`,
        };
      }

      const retryJobIds = cappedJobs.map((j) => j.id);
      const retryImageIds = cappedJobs.map((j) => j.imageId);

      await tx.optimizationJob.updateMany({
        where: { id: { in: retryJobIds } },
        data: {
          status: "PENDING",
          errorMessage: null,
          retryCount: { increment: 1 },
        },
      });

      await tx.image.updateMany({
        where: { id: { in: retryImageIds } },
        data: {
          status: "PENDING",
          lastError: null,
        },
      });

      return {
        success: true,
        retriedCount: cappedJobs.length,
        ...(skippedDueToQuota > 0 ? { skippedDueToQuota } : {}),
      };
    },
    dbClient
    );
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : "Failed to retry failed jobs.";
    return { success: false, retriedCount: 0, error };
  }
}

/**
 * Cancels a pending OptimizationJob.
 */
export async function cancelOptimizationJob(jobId: string, shopDomain: string): Promise<{ success: boolean; error?: string }> {
  try {
    const job = await prisma.optimizationJob.findFirst({
      where: {
        id: jobId,
        shop: { shopifyDomain: shopDomain },
        status: { in: ["PENDING", "PROCESSING"] },
      },
    });

    if (!job) {
      return { success: false, error: "Job not found or not in cancellable status." };
    }

    await prisma.optimizationJob.update({
      where: { id: jobId },
      data: {
        status: "CANCELLED",
        errorMessage: "Job cancelled by merchant.",
      },
    });

    return { success: true };
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : "Failed to cancel job.";
    return { success: false, error };
  }
}

/**
 * Cancels all pending jobs for a shop, optionally filtered by specific jobIds.
 */
export async function cancelPendingJobs(
  shopDomain: string,
  jobIds?: string[]
): Promise<{ success: boolean; cancelledCount: number; error?: string }> {
  try {
    const shop = await prisma.shop.findUnique({
      where: { shopifyDomain: shopDomain },
    });

    if (!shop) {
      return { success: false, cancelledCount: 0, error: "Shop not found." };
    }

    const whereClause: Prisma.OptimizationJobWhereInput = {
      shopId: shop.id,
      ...(jobIds && jobIds.length > 0
        ? { id: { in: jobIds }, status: { in: ["PENDING", "PROCESSING"] } }
        : { status: "PENDING" }),
    };

    const updateResult = await prisma.optimizationJob.updateMany({
      where: whereClause,
      data: {
        status: "CANCELLED",
        errorMessage: "Bulk job cancelled by merchant.",
      },
    });

    return { success: true, cancelledCount: updateResult.count };
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : "Failed to cancel pending jobs.";
    return { success: false, cancelledCount: 0, error };
  }
}

/**
 * Detailed status of specific jobs or recent jobs for a shop.
 */
export async function getJobsStatus(
  shopDomain: string,
  jobIds?: string[]
): Promise<{
  jobs: Array<{
    id: string;
    imageId: string;
    shopifyImageId: string;
    fileName: string;
    originalUrl: string;
    status: string;
    originalSizeBytes: number | null;
    optimizedSizeBytes: number | null;
    savedBytes: number | null;
    compressionPercent: number | null;
    errorMessage: string | null;
    createdAt: Date;
    completedAt: Date | null;
  }>;
  summary: {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    cancelled: number;
  };
}> {
  const shop = await prisma.shop.findUnique({
    where: { shopifyDomain: shopDomain },
  });

  if (!shop) {
    return {
      jobs: [],
      summary: { total: 0, pending: 0, processing: 0, completed: 0, failed: 0, cancelled: 0 },
    };
  }

  const jobs = await prisma.optimizationJob.findMany({
    where: {
      shopId: shop.id,
      ...(jobIds && jobIds.length > 0 ? { id: { in: jobIds } } : {}),
    },
    include: {
      image: true,
      product: true,
    },
    orderBy: { createdAt: "desc" },
    take: jobIds && jobIds.length > 0 ? jobIds.length : 100,
  });

  let pending = 0;
  let processing = 0;
  let completed = 0;
  let failed = 0;
  let cancelled = 0;

  const formattedJobs = jobs.map((job) => {
    if (job.status === "PENDING") pending++;
    else if (job.status === "PROCESSING") processing++;
    else if (job.status === "COMPLETED") completed++;
    else if (job.status === "FAILED") failed++;
    else if (job.status === "CANCELLED") cancelled++;

    return {
      id: job.id,
      imageId: job.imageId,
      shopifyImageId: job.image.shopifyImageId,
      fileName: job.image.originalFileName || job.product.title || "image",
      originalUrl: job.image.originalUrl,
      optimizedUrl: job.image.optimizedUrl || null,
      status: job.status,
      originalSizeBytes: job.originalSizeBytes || job.image.originalSizeBytes,
      optimizedSizeBytes: job.optimizedSizeBytes || job.image.optimizedSizeBytes,
      savedBytes: job.savedBytes || job.image.savedBytes,
      compressionPercent: job.compressionPercent || job.image.compressionPercent,
      optimizedFormat: job.image.optimizedFormat || job.targetFormat || "webp",
      errorMessage: job.errorMessage || job.image.lastError,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
    };
  });

  return {
    jobs: formattedJobs,
    summary: {
      total: formattedJobs.length,
      pending,
      processing,
      completed,
      failed,
      cancelled,
    },
  };
}

