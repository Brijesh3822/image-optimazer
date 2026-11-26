import type { Prisma } from "../generated/prisma";
import prisma from "../db.server";
import { optimizeImage } from "./imageOptimizer.server";
import { getStoreSettings } from "./settings.server";
import {
  performShopifyStagedUpload,
  updateShopifyFile,
  pollFileUntilReady,
  resolveShopifyMediaId,
} from "./shopifyFileOptimizer.server";
import { unauthenticated } from "../shopify.server";

type QueueJobWithRelations = Prisma.OptimizationJobGetPayload<{
  include: {
    image: true;
    product: true;
    shop: true;
  };
}>;

interface QueueAdminContext {
  graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response>;
}

const activeJobIds = new Set<string>();
const activeWorkers = new Map<string, number>(); // workerKey -> timestamp started

export interface QueueStatus {
  isRunning: boolean;
  activeCount: number;
}

/**
 * Triggers the background optimization queue processing immediately.
 * Runs asynchronously without blocking the caller.
 */
export function triggerOptimizationQueue(shopDomain?: string): void {
  console.log("[BULK] Starting existing processor");
  // Fire immediately without blocking
  processOptimizationQueue(shopDomain).catch((err: unknown) => {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error(`[BULK] Queue start failed: ${msg}`);
  });
}

/**
 * Main queue worker: processes pending OptimizationJobs in FIFO order.
 */
export async function processOptimizationQueue(shopDomain?: string): Promise<{ processed: number; errors: number }> {
  const workerKey = shopDomain || "__all__";
  const workerStart = activeWorkers.get(workerKey);
  const now = Date.now();

  // If a worker has been running for less than 3 minutes, avoid duplicate worker
  if (workerStart && now - workerStart < 180000) {
    console.log(`[Queue] Worker for ${workerKey} already active (running for ${Math.round((now - workerStart) / 1000)}s).`);
    return { processed: 0, errors: 0 };
  }

  activeWorkers.set(workerKey, now);
  console.log("[QUEUE] Processor started");
  let processedCount = 0;
  let errorCount = 0;

  try {
    // Recover any stale PROCESSING jobs older than 3 minutes with bounded retries
    try {
      const staleThreshold = new Date(Date.now() - 180000);
      const staleJobs = await prisma.optimizationJob.findMany({
        where: {
          status: "PROCESSING",
          ...(shopDomain ? { shop: { shopifyDomain: shopDomain } } : {}),
          startedAt: { lt: staleThreshold },
        },
      });

      for (const stale of staleJobs) {
        if (stale.retryCount < 3) {
          await prisma.optimizationJob.update({
            where: { id: stale.id },
            data: {
              status: "PENDING",
              retryCount: { increment: 1 },
              errorMessage: "Recovered from stale processing state.",
            },
          });
        } else {
          await prisma.optimizationJob.update({
            where: { id: stale.id },
            data: {
              status: "FAILED",
              completedAt: new Date(),
              errorMessage: "Job timed out and reached maximum retry limit (3 attempts).",
            },
          });
        }
      }
    } catch (cleanErr) {
      console.warn("[Queue] Error cleaning stale processing jobs:", cleanErr);
    }

    let hasPendingJobs = true;
    while (hasPendingJobs) {
      let pendingJobs: QueueJobWithRelations[] = [];
      try {
        // Find batch of PENDING jobs not currently active
        pendingJobs = await prisma.optimizationJob.findMany({
          where: {
            status: "PENDING",
            id: { notIn: Array.from(activeJobIds) },
            shop: { installed: true, ...(shopDomain ? { shopifyDomain: shopDomain } : {}) },
          },
          include: {
            image: true,
            product: true,
            shop: true,
          },
          orderBy: {
            createdAt: "asc",
          },
          take: 5,
        });
      } catch (findErr) {
        console.warn("[Queue] Error querying pending jobs:", findErr instanceof Error ? findErr.message : findErr);
        hasPendingJobs = false;
        break;
      }

      if (pendingJobs.length === 0) {
        hasPendingJobs = false;
        break;
      }

      for (const job of pendingJobs) {
        console.log(`[QUEUE] Pending job found: ${job.id}`);
        activeJobIds.add(job.id);

        // Atomic claim: Transition PENDING -> PROCESSING
        const claimed = await prisma.optimizationJob.updateMany({
          where: {
            id: job.id,
            status: "PENDING",
          },
          data: {
            status: "PROCESSING",
            startedAt: new Date(),
          },
        });

        if (claimed.count === 0) {
          activeJobIds.delete(job.id);
          continue;
        }

        console.log(`[QUEUE] Job claimed: ${job.id}`);
        console.log(`[QUEUE] PROCESSING`);

        await prisma.image.update({
          where: { id: job.image.id },
          data: { status: "PROCESSING" },
        }).catch(() => {});

        try {
          await executeOptimizationJob(job);
          processedCount++;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Unknown error";
          console.error(`[Queue] Failed to execute job ${job.id}:`, msg);
          errorCount++;
        } finally {
          activeJobIds.delete(job.id);
        }
      }
    }
  } finally {
    activeWorkers.delete(workerKey);
  }

  return { processed: processedCount, errors: errorCount };
}

/**
 * Resolves an authenticated GraphQL admin client for background jobs.
 * Attempts shopify.unauthenticated.admin first, with automatic fallback
 * to offline session stored in Prisma database.
 */
async function getQueueAdmin(shopDomain: string): Promise<QueueAdminContext> {
  try {
    const auth = await unauthenticated.admin(shopDomain);
    if (auth?.admin) {
      return auth.admin;
    }
  } catch (authErr: unknown) {
    const msg = authErr instanceof Error ? authErr.message : "Lookup failed";
    console.warn(`[Queue] unauthenticated.admin lookup failed for ${shopDomain}:`, msg);
  }

  // Fallback to offline session in database, or any valid session for this shop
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
    return {
      graphql: async (query: string, options?: { variables?: Record<string, unknown> }) => {
        const response = await fetch(`https://${shopDomain}/admin/api/2026-07/graphql.json`, {
          method: "POST",
          headers: {
            "X-Shopify-Access-Token": sessionRecord!.accessToken,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ query, variables: options?.variables }),
        });
        return response;
      },
    };
  }

  throw new Error(`Shopify admin session and offline token unavailable for shop ${shopDomain}. Please open the app to authenticate.`);
}

/**
 * Executes a single OptimizationJob.
 */
async function executeOptimizationJob(job: QueueJobWithRelations): Promise<void> {
  const { id: jobId, image, shop, product } = job;

  console.log(`[AUTO-OPTIMIZE] Job claimed`);
  console.log(`[Queue] Processing Job ${jobId} for image ${image.shopifyImageId} (${shop.shopifyDomain})`);
  console.log("[OPTIMIZER] Started");

  // 1. Ensure Job and Image are in PROCESSING state (idempotent, respect CANCELLED)
  const claimResult = await prisma.optimizationJob.updateMany({
    where: { id: jobId, status: { not: "CANCELLED" } },
    data: {
      status: "PROCESSING",
      startedAt: new Date(),
    },
  });

  if (claimResult.count === 0) {
    console.log(`[Queue] Job ${jobId} was cancelled before execution started, skipping.`);
    return;
  }

  await prisma.image.update({
    where: { id: image.id },
    data: {
      status: "PROCESSING",
    },
  }).catch(() => {});

  try {
    const storeSettings = await getStoreSettings(shop.shopifyDomain);
    const targetFormat = (job.targetFormat || storeSettings.outputFormat || "webp") as "webp" | "jpeg" | "png" | "avif" | "original";
    const targetQuality = job.quality || storeSettings.quality || 80;

    // 2. Perform image compression with Sharp
    const optResult = await optimizeImage({
      imageUrl: image.originalUrl,
      fileName: image.originalFileName || product?.title || "image",
      options: {
        format: targetFormat === "original" ? "webp" : targetFormat,
        quality: targetQuality,
      },
    });

    if (!optResult.success) {
      const isLarger = optResult.error === "Optimized image is larger than the original image.";

      if (isLarger) {
        // Skip larger file gracefully
        await prisma.$transaction([
          prisma.optimizationJob.update({
            where: { id: jobId },
            data: {
              status: "COMPLETED",
              completedAt: new Date(),
              originalSizeBytes: optResult.originalSize || 0,
              optimizedSizeBytes: optResult.optimizedSize || optResult.originalSize || 0,
              savedBytes: 0,
              compressionPercent: 0,
              errorMessage: "Optimized file was not smaller than original (skipped).",
            },
          }),
          prisma.image.updateMany({
            where: { id: image.id },
            data: {
              status: "OPTIMIZED",
              originalSizeBytes: optResult.originalSize || 0,
              optimizedSizeBytes: optResult.optimizedSize || optResult.originalSize || 0,
              savedBytes: 0,
              compressionPercent: 0,
              optimizedAt: new Date(),
            },
          }),
          prisma.imageOptimization.upsert({
            where: {
              shop_fileId: {
                shop: shop.shopifyDomain,
                fileId: image.shopifyImageId,
              },
            },
            create: {
              shop: shop.shopifyDomain,
              fileId: image.shopifyImageId,
              originalFileName: image.originalFileName || product?.title || "image",
              originalUrl: image.originalUrl,
              originalSize: optResult.originalSize || 0,
              optimizedSize: optResult.optimizedSize || 0,
              savedBytes: 0,
              savedPercentage: 0,
              originalFormat: optResult.originalFormat,
              status: "RESTORED",
              errorMessage: "Optimized file was not smaller than original.",
            },
            update: {
              originalSize: optResult.originalSize || 0,
              optimizedSize: optResult.optimizedSize || 0,
              savedBytes: 0,
              savedPercentage: 0,
              status: "RESTORED",
              errorMessage: "Optimized file was not smaller than original.",
            },
          }),
        ]);
        console.log(`[Queue] Job ${jobId} skipped: image already optimal.`);
        return;
      }

      throw new Error(optResult.error || "Image compression failed.");
    }

    let finalOptimizedUrl = image.originalUrl;
    let finalWidth = optResult.optimizedWidth;
    let finalHeight = optResult.optimizedHeight;

    // 3. Upload to Shopify and update the file
    const admin = await getQueueAdmin(shop.shopifyDomain);

    // Determine the valid Shopify File ID (MediaImage GID)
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
      // Resolve MediaImage GID from Shopify GraphQL
      targetFileId = await resolveShopifyMediaId(
        admin,
        product?.shopifyProductId,
        image.shopifyImageId,
        image.originalUrl
      );

      if (targetFileId) {
        // Save resolved MediaImage ID back to database for future reference
        await prisma.image.update({
          where: { id: image.id },
          data: { shopifyMediaId: targetFileId },
        });
      }
    }

    if (!targetFileId) {
      throw new Error(
        `Could not resolve Shopify MediaImage ID for image ${image.shopifyImageId} (product: ${product?.shopifyProductId}).`
      );
    }

    console.log(`[Queue] Uploading optimized image to Shopify storage for ${shop.shopifyDomain}...`);
    const resourceUrl = await performShopifyStagedUpload(admin, optResult);

    console.log(`[Queue] Updating Shopify File (${targetFileId}) with new optimized asset...`);
    await updateShopifyFile(admin, targetFileId, resourceUrl, null);

    console.log(`[Queue] Polling Shopify file status until READY for ${targetFileId}...`);
    const verifiedNode = await pollFileUntilReady(admin, targetFileId);

    if (verifiedNode?.url) {
      finalOptimizedUrl = verifiedNode.url;
    } else {
      finalOptimizedUrl = resourceUrl;
    }
    if (verifiedNode?.width) finalWidth = verifiedNode.width;
    if (verifiedNode?.height) finalHeight = verifiedNode.height;

    // 4. Update Job and Image status to COMPLETED
    await prisma.$transaction([
      prisma.optimizationJob.updateMany({
        where: { id: jobId, status: { not: "CANCELLED" } },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
          originalSizeBytes: optResult.originalSize,
          optimizedSizeBytes: optResult.optimizedSize,
          savedBytes: optResult.savedBytes,
          compressionPercent: optResult.savedPercentage,
          errorMessage: null,
        },
      }),
      prisma.image.updateMany({
        where: { id: image.id },
        data: {
          status: "OPTIMIZED",
          optimizedUrl: finalOptimizedUrl,
          originalSizeBytes: optResult.originalSize,
          optimizedSizeBytes: optResult.optimizedSize,
          savedBytes: optResult.savedBytes,
          compressionPercent: optResult.savedPercentage,
          optimizedWidth: finalWidth,
          optimizedHeight: finalHeight,
          optimizedFormat: optResult.optimizedFormat,
          optimizedAt: new Date(),
          lastError: null,
        },
      }),
      prisma.imageOptimization.upsert({
        where: {
          shop_fileId: {
            shop: shop.shopifyDomain,
            fileId: targetFileId,
          },
        },
        create: {
          shop: shop.shopifyDomain,
          fileId: targetFileId,
          originalFileName: optResult.originalFileName || image.originalFileName || product?.title || "image",
          optimizedFileName: optResult.optimizedFileName,
          originalUrl: image.originalUrl,
          optimizedUrl: finalOptimizedUrl,
          originalSize: optResult.originalSize,
          optimizedSize: optResult.optimizedSize,
          savedBytes: optResult.savedBytes,
          savedPercentage: optResult.savedPercentage,
          originalFormat: optResult.originalFormat,
          optimizedFormat: optResult.optimizedFormat,
          originalWidth: optResult.originalWidth,
          originalHeight: optResult.originalHeight,
          optimizedWidth: finalWidth,
          optimizedHeight: finalHeight,
          status: "COMPLETED",
          errorMessage: null,
        },
        update: {
          originalFileName: optResult.originalFileName || image.originalFileName || product?.title || "image",
          optimizedFileName: optResult.optimizedFileName,
          optimizedUrl: finalOptimizedUrl,
          originalSize: optResult.originalSize,
          optimizedSize: optResult.optimizedSize,
          savedBytes: optResult.savedBytes,
          savedPercentage: optResult.savedPercentage,
          originalFormat: optResult.originalFormat,
          optimizedFormat: optResult.optimizedFormat,
          originalWidth: optResult.originalWidth,
          originalHeight: optResult.originalHeight,
          optimizedWidth: finalWidth,
          optimizedHeight: finalHeight,
          status: "COMPLETED",
          errorMessage: null,
        },
      }),
    ]);

    console.log("[AUTO-OPTIMIZE] Optimization completed");
    console.log(`[Queue] Job ${jobId} completed successfully! Saved ${optResult.savedBytes} bytes (${optResult.savedPercentage}%)`);
    console.log("[OPTIMIZER] Completed");
    console.log("[QUEUE] COMPLETED");
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Optimization failed.";
    console.error(`[AUTO-OPTIMIZE] Optimization failed\nError: ${errorMsg}`);
    console.error(`[Queue] Job ${jobId} failed:`, errorMsg);

    await prisma.$transaction([
      prisma.optimizationJob.updateMany({
        where: { id: jobId, status: { not: "CANCELLED" } },
        data: {
          status: "FAILED",
          completedAt: new Date(),
          errorMessage: errorMsg,
        },
      }),
      prisma.image.updateMany({
        where: { id: image.id },
        data: {
          status: "FAILED",
          lastError: errorMsg,
        },
      }),
      prisma.imageOptimization.upsert({
        where: {
          shop_fileId: {
            shop: shop.shopifyDomain,
            fileId: image.shopifyImageId,
          },
        },
        create: {
          shop: shop.shopifyDomain,
          fileId: image.shopifyImageId,
          originalFileName: image.originalFileName || product?.title || "image",
          originalUrl: image.originalUrl,
          originalSize: image.originalSizeBytes || 0,
          optimizedSize: image.optimizedSizeBytes || 0,
          savedBytes: 0,
          savedPercentage: 0,
          status: "FAILED",
          errorMessage: errorMsg,
        },
        update: {
          status: "FAILED",
          errorMessage: errorMsg,
        },
      }),
    ]);
  }
}

/**
 * Process single next pending job.
 */
export async function processNextOptimizationJob(shopDomain?: string): Promise<boolean> {
  const job = await prisma.optimizationJob.findFirst({
    where: {
      status: "PENDING",
      id: { notIn: Array.from(activeJobIds) },
      ...(shopDomain ? { shop: { shopifyDomain: shopDomain } } : {}),
    },
    include: {
      image: true,
      product: true,
      shop: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  if (!job) return false;

  activeJobIds.add(job.id);
  try {
    await executeOptimizationJob(job);
    return true;
  } finally {
    activeJobIds.delete(job.id);
  }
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
 * Retries a failed or cancelled OptimizationJob.
 */
export async function retryOptimizationJob(jobId: string, shopDomain: string): Promise<{ success: boolean; error?: string }> {
  try {
    const job = await prisma.optimizationJob.findFirst({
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

    await prisma.optimizationJob.update({
      where: { id: jobId },
      data: {
        status: "PENDING",
        errorMessage: null,
        retryCount: { increment: 1 },
      },
    });

    await prisma.image.update({
      where: { id: job.imageId },
      data: { status: "PENDING", lastError: null },
    });

    triggerOptimizationQueue(shopDomain);
    return { success: true };
  } catch (err: unknown) {
    const error = err instanceof Error ? err.message : "Failed to retry job.";
    return { success: false, error };
  }
}

/**
 * Retries all failed jobs for a shop, optionally filtered by specific jobIds.
 * Automatically excludes jobs that have already reached maximum retry limit (3).
 */
export async function retryFailedJobs(
  shopDomain: string,
  jobIds?: string[]
): Promise<{ success: boolean; retriedCount: number; error?: string }> {
  try {
    const shop = await prisma.shop.findUnique({
      where: { shopifyDomain: shopDomain },
    });

    if (!shop) {
      return { success: false, retriedCount: 0, error: "Shop not found." };
    }

    const failedJobs = await prisma.optimizationJob.findMany({
      where: {
        shopId: shop.id,
        status: "FAILED",
        retryCount: { lt: 3 },
        ...(jobIds && jobIds.length > 0 ? { id: { in: jobIds } } : {}),
      },
    });

    if (failedJobs.length === 0) {
      return { success: true, retriedCount: 0 };
    }

    const failedJobIds = failedJobs.map((j) => j.id);
    const failedImageIds = failedJobs.map((j) => j.imageId);

    await prisma.$transaction([
      prisma.optimizationJob.updateMany({
        where: { id: { in: failedJobIds } },
        data: {
          status: "PENDING",
          errorMessage: null,
          retryCount: { increment: 1 },
        },
      }),
      prisma.image.updateMany({
        where: { id: { in: failedImageIds } },
        data: {
          status: "PENDING",
          lastError: null,
        },
      }),
    ]);

    triggerOptimizationQueue(shopDomain);
    return { success: true, retriedCount: failedJobs.length };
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

    activeJobIds.delete(jobId);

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

    if (jobIds && jobIds.length > 0) {
      for (const id of jobIds) {
        activeJobIds.delete(id);
      }
    }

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

