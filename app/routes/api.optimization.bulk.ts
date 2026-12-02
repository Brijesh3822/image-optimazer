import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { checkShopifyFileScopes } from "../services/shopifyFileOptimizer.server";
import { getStoreSettings } from "../services/settings.server";
import {
  canUseFormat,
  getActivePlanConfig,
  getMonthlyUsage,
  withShopQuotaLock,
} from "../services/billing.server";
import {
  retryFailedJobs,
  cancelPendingJobs,
  getJobsStatus,
  getQueueStats,
} from "../services/queue.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { validateSafeDownloadUrl, sanitizeErrorMessage } from "../utils/security.server";
import { parseAndValidateOptimizationParams } from "../utils/validation.server";
import { secureJsonResponse } from "../utils/securityHeaders.server";
import { executeShopifyGraphQLWithRetry } from "../services/shopifyRetry.server";
import { ShopifyThrottledError } from "../utils/workerRetry.server";

const MAX_BULK_IMAGE_COUNT = 250;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    session = authResult.session;
  } catch {
    return secureJsonResponse(
      { success: false, error: "Authentication expired or invalid." },
      { status: 401 }
    );
  }

  const url = new URL(request.url);
  const jobIdsParam = url.searchParams.get("jobIds");
  const jobIds = jobIdsParam
    ? jobIdsParam.split(",").map((s) => s.trim()).filter(Boolean).slice(0, MAX_BULK_IMAGE_COUNT)
    : undefined;

  try {
    const [jobsStatus, queueStats] = await Promise.all([
      getJobsStatus(session.shop, jobIds),
      getQueueStats(session.shop),
    ]);

    return secureJsonResponse(
      {
        success: true,
        shop: session.shop,
        queueStats,
        jobs: jobsStatus.jobs,
        summary: jobsStatus.summary,
      },
      { status: 200 },
      session.shop
    );
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to retrieve job status.";
    console.error("[BulkOptimizationAPI] Error fetching job status:", errMsg);
    return secureJsonResponse(
      { success: false, error: sanitizeErrorMessage(errMsg, "Failed to retrieve job status.") },
      { status: 500 },
      session.shop
    );
  }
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

  // Rate Limiting (10 requests / minute per shop)
  const rateLimit = checkRateLimit(`${session.shop}:bulk-optimize`, {
    maxRequests: 10,
    windowSeconds: 60,
  });
  if (!rateLimit.allowed) {
    return createRateLimitResponse(rateLimit);
  }

  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const reauthUrl = session?.shop
    ? `https://${session.shop}/admin/oauth/install?client_id=${apiKey}`
    : `/auth/login`;

  // Verify live store write_files permission
  const scopeCheck = await checkShopifyFileScopes(admin, session.shop, session.scope);
  if (!scopeCheck.hasWriteFiles) {
    return secureJsonResponse(
      {
        success: false,
        code: "MISSING_WRITE_FILES_SCOPE",
        requiredScope: "write_files",
        needsReauth: true,
        reauthUrl,
        error:
          "The app needs the 'write_files' permission to update your Shopify files. Please grant permission to continue.",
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
      if (typeof body.imageIds === "string") {
        const rawImageIds = body.imageIds;
        try {
          body.imageIds = JSON.parse(rawImageIds);
        } catch {
          body.imageIds = rawImageIds.split(",").map((s: string) => s.trim());
        }
      }
      if (typeof body.files === "string") {
        try {
          body.files = JSON.parse(body.files);
        } catch {
          // ignore
        }
      }
    }
  } catch {
    return secureJsonResponse(
      { success: false, error: "Invalid request payload. Expected JSON." },
      { status: 400 },
      session.shop
    );
  }

  const actionType = String(body.action || "optimize").toLowerCase();

  // Action: Retry Failed Jobs
  if (actionType === "retry") {
    const targetJobIds = Array.isArray(body.jobIds)
      ? body.jobIds.slice(0, MAX_BULK_IMAGE_COUNT)
      : Array.isArray(body.imageIds)
        ? body.imageIds.slice(0, MAX_BULK_IMAGE_COUNT)
        : undefined;

    const retryResult = await retryFailedJobs(session.shop, targetJobIds);
    const retryStatus = retryResult.success
      ? 200
      : retryResult.code === "USAGE_LIMIT_EXCEEDED" || retryResult.code === "PLAN_UPGRADE_REQUIRED"
        ? 403
        : 400;
    return secureJsonResponse(retryResult, { status: retryStatus }, session.shop);
  }

  // Action: Cancel Pending Jobs
  if (actionType === "cancel") {
    const targetJobIds = Array.isArray(body.jobIds)
      ? body.jobIds.slice(0, MAX_BULK_IMAGE_COUNT)
      : Array.isArray(body.imageIds)
        ? body.imageIds.slice(0, MAX_BULK_IMAGE_COUNT)
        : undefined;

    const cancelResult = await cancelPendingJobs(session.shop, targetJobIds);
    return secureJsonResponse(cancelResult, { status: 200 }, session.shop);
  }

  // Action: Bulk Optimize
  const rawImageIds: string[] = Array.isArray(body.imageIds)
    ? (body.imageIds as string[])
    : Array.isArray(body.fileIds)
      ? (body.fileIds as string[])
      : [];
  const requestedFiles: Array<{ id?: string; [key: string]: unknown }> = Array.isArray(body.files)
    ? (body.files as Array<{ id?: string; [key: string]: unknown }>)
    : [];

  if (rawImageIds.length === 0) {
    if (requestedFiles.length > 0) {
      // Extract IDs from files array
      for (const f of requestedFiles) {
        if (f && typeof f.id === "string") {
          rawImageIds.push(f.id);
        }
      }
    } else {
      return secureJsonResponse(
        { success: false, error: "No images selected for optimization." },
        { status: 400 },
        session.shop
      );
    }
  }

  // Reject abusive huge payload requests
  if (rawImageIds.length > MAX_BULK_IMAGE_COUNT * 2) {
    return secureJsonResponse(
      {
        success: false,
        code: "BATCH_SIZE_EXCEEDED",
        error: `Request exceeds maximum batch limit of ${MAX_BULK_IMAGE_COUNT} images per bulk request.`,
      },
      { status: 400 },
      session.shop
    );
  }

  // Deduplicate image IDs
  const uniqueImageIds: string[] = Array.from(
    new Set(rawImageIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0))
  ).slice(0, MAX_BULK_IMAGE_COUNT);

  if (uniqueImageIds.length === 0) {
    return secureJsonResponse(
      { success: false, error: "No valid image IDs provided." },
      { status: 400 },
      session.shop
    );
  }

  console.log(`[BULK] Selected images: ${rawImageIds.length}`);
  console.log(`[BULK] Valid images: ${uniqueImageIds.length}`);

  try {
    // 1. Get or create shop record, settings, and active plan
    const shopRecord = await prisma.shop.upsert({
      where: { shopifyDomain: session.shop },
      create: { shopifyDomain: session.shop, installed: true },
      update: { installed: true },
    });

    const [storeSettings, planConfig] = await Promise.all([
      getStoreSettings(session.shop),
      getActivePlanConfig(session.shop),
    ]);

    const rawFormat =
      typeof body.format === "string" && body.format.trim().length > 0
        ? body.format
        : storeSettings.outputFormat || "webp";
    const parsedParams = parseAndValidateOptimizationParams(
      {
        format: rawFormat,
        quality:
          body.quality !== undefined && body.quality !== null && String(body.quality).trim() !== ""
            ? body.quality
            : storeSettings.quality || 80,
        width:
          body.width !== undefined && body.width !== null && String(body.width).trim() !== ""
            ? body.width
            : !storeSettings.preserveDimensions
              ? storeSettings.maxWidth ?? undefined
              : undefined,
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
    const quality = parsedParams.quality ?? storeSettings.quality ?? 80;

    if (targetFormat === "avif") {
      const avifAllowed = await canUseFormat(session.shop, "avif");
      if (!avifAllowed) {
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

    // 2. Ensure fallback Store Content Files product exists for standalone Shopify files
    const storeFilesProduct = await prisma.product.upsert({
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

    // Map for quick client file lookup
    const filesMetaMap = new Map<string, { id?: string; [key: string]: unknown }>();
    for (const f of requestedFiles) {
      if (f && typeof f.id === "string") filesMetaMap.set(f.id, f);
    }

    // Pre-check monthly usage before resolving GraphQL metadata to fail fast if already exhausted
    const preUsage = await getMonthlyUsage(session.shop);
    if (preUsage.remaining <= 0) {
      console.warn(`[BulkOptimizationAPI] Plan limit reached for ${session.shop}: ${preUsage.used}/${preUsage.limit}`);
      return secureJsonResponse(
        {
          success: false,
          code: "USAGE_LIMIT_EXCEEDED",
          error: `Monthly optimization limit reached (${preUsage.used} of ${preUsage.limit} images used). Please upgrade to Pro or Growth to bulk optimize images.`,
          usage: preUsage,
        },
        { status: 403 },
        session.shop
      );
    }

    let failedCount = 0;
    const resolvedImages: Array<{ id: string; productId: string; shopifyImageId: string }> = [];

    // Preload all matching shop Image rows in a single DB query (eliminates N+1 lookups)
    const preloadedImages = await prisma.image.findMany({
      where: {
        shopId: shopRecord.id,
        OR: [
          { shopifyImageId: { in: uniqueImageIds } },
          { shopifyMediaId: { in: uniqueImageIds } },
        ],
      },
    });
    const existingImageMap = new Map<string, (typeof preloadedImages)[number]>();
    for (const img of preloadedImages) {
      existingImageMap.set(img.shopifyImageId, img);
      if (img.shopifyMediaId) {
        existingImageMap.set(img.shopifyMediaId, img);
      }
    }

    // Batch-fetch missing file nodes from Shopify Admin GraphQL (`nodes(ids: ...)`, up to 50/call)
    const idsNeedingGraphQL = uniqueImageIds.filter((rawId) => {
      if (existingImageMap.has(rawId)) return false;
      const meta = filesMetaMap.get(rawId);
      return !(meta && meta.url);
    });

    interface BatchFileNode {
      id?: string;
      image?: { url?: string; width?: number; height?: number };
      originalSource?: { url?: string; fileSize?: number };
      url?: string;
      originalFileSize?: number;
    }
    const fetchedNodeById = new Map<string, BatchFileNode>();

    for (let i = 0; i < idsNeedingGraphQL.length; i += 50) {
      const chunkIds = idsNeedingGraphQL.slice(i, i + 50);
      try {
        const batchJson = await executeShopifyGraphQLWithRetry<{
          data?: { nodes?: Array<BatchFileNode | null> };
          errors?: Array<{ message: string }>;
        }>(
          () =>
            admin.graphql(
              `#graphql
                query GetShopifyFilesBatch($ids: [ID!]!) {
                  nodes(ids: $ids) {
                    id
                    __typename
                    ... on MediaImage {
                      image {
                        url
                        width
                        height
                      }
                      originalSource {
                        url
                        fileSize
                      }
                      alt
                    }
                    ... on GenericFile {
                      url
                      originalFileSize
                      alt
                    }
                  }
                }
              `,
              { variables: { ids: chunkIds } }
            ),
          {
            operation: "GetShopifyFilesBatch",
            shopDomain: session.shop,
            signal: request.signal,
          }
        );

        if (batchJson.errors && batchJson.errors.length > 0) {
          console.warn(
            `[BulkOptimizationAPI] Batch GraphQL errors: ${batchJson.errors.map((e) => e.message).join(", ")}`
          );
        }
        for (const node of batchJson.data?.nodes ?? []) {
          if (node?.id) {
            fetchedNodeById.set(node.id, node);
          }
        }
      } catch (batchErr: unknown) {
        if (batchErr instanceof ShopifyThrottledError && resolvedImages.length === 0) {
          const retryAfterSec = Math.max(1, Math.ceil((batchErr.retryAfterMs || 5000) / 1000));
          return secureJsonResponse(
            {
              success: false,
              code: "SHOPIFY_THROTTLED",
              retryAfterSeconds: retryAfterSec,
              error: `Shopify API rate limit reached. Waiting ${retryAfterSec}s before retrying.`,
            },
            {
              status: 429,
              headers: { "Retry-After": String(retryAfterSec) },
            },
            session.shop
          );
        }
        const msg = batchErr instanceof Error ? batchErr.message : "Batch lookup failed";
        console.warn("[BulkOptimizationAPI] Batch GraphQL lookup failed:", msg);
      }
    }

    for (const rawId of uniqueImageIds) {
      try {
        const fileMeta = filesMetaMap.get(rawId);
        let imageRecord = existingImageMap.get(rawId);

        if (imageRecord && imageRecord.shopId !== shopRecord.id) {
          console.warn(`[BULK] Image ownership mismatch for image ${rawId}. Skipping.`);
          failedCount++;
          continue;
        }

        if (!imageRecord) {
          if (fileMeta && fileMeta.url) {
            const ssrfCheck = validateSafeDownloadUrl(String(fileMeta.url));
            if (!ssrfCheck.valid) {
              console.warn(`[BulkOptimizationAPI] Ingested URL failed SSRF validation for ${rawId}: ${ssrfCheck.error}`);
              failedCount++;
              continue;
            }

            imageRecord = await prisma.image.create({
              data: {
                shopId: shopRecord.id,
                productId: storeFilesProduct.id,
                shopifyImageId: rawId,
                shopifyMediaId: rawId,
                originalUrl: String(fileMeta.url),
                originalFileName: fileMeta.name ? String(fileMeta.name) : null,
                originalWidth: fileMeta.width ? Number(fileMeta.width) : null,
                originalHeight: fileMeta.height ? Number(fileMeta.height) : null,
                originalSizeBytes: fileMeta.fileSize ? Number(fileMeta.fileSize) : null,
                status: "PENDING",
              },
            });
          } else {
            const node = fetchedNodeById.get(rawId);
            const url = node?.image?.url || node?.originalSource?.url || node?.url;

            if (url) {
              const ssrfCheck = validateSafeDownloadUrl(url);
              if (!ssrfCheck.valid) {
                console.warn(`[BulkOptimizationAPI] GraphQL URL failed SSRF validation for ${rawId}: ${ssrfCheck.error}`);
                failedCount++;
                continue;
              }

              imageRecord = await prisma.image.create({
                data: {
                  shopId: shopRecord.id,
                  productId: storeFilesProduct.id,
                  shopifyImageId: rawId,
                  shopifyMediaId: rawId,
                  originalUrl: url,
                  originalWidth: node?.image?.width || null,
                  originalHeight: node?.image?.height || null,
                  originalSizeBytes:
                    node?.originalSource?.fileSize || node?.originalFileSize || null,
                  status: "PENDING",
                },
              });
            }
          }
        }

        if (!imageRecord || !imageRecord.originalUrl) {
          console.warn(`[BulkOptimizationAPI] Image ${rawId} could not be resolved or has no URL. Skipping.`);
          failedCount++;
          continue;
        }

        if (imageRecord.shopId !== shopRecord.id) {
          console.warn(`[BULK] Image ${rawId} does not belong to shop ${session.shop}. Rejecting.`);
          failedCount++;
          continue;
        }

        existingImageMap.set(rawId, imageRecord);
        console.log(`[BULK] Image validated: ${imageRecord.shopifyImageId}`);
        resolvedImages.push({
          id: imageRecord.id,
          productId: imageRecord.productId,
          shopifyImageId: imageRecord.shopifyImageId,
        });
      } catch (itemErr: unknown) {
        const itemErrMsg = itemErr instanceof Error ? itemErr.message : "Item resolve failed";
        console.error(`[BulkOptimizationAPI] Error resolving image ${rawId}:`, itemErrMsg);
        failedCount++;
      }
    }

    // 3. Atomically check monthly quota and create OptimizationJob rows under per-shop lock
    const lockResult = await withShopQuotaLock(session.shop, async (tx) => {
      const liveUsage = await getMonthlyUsage(session.shop, tx);
      if (liveUsage.remaining <= 0) {
        return {
          limitExceeded: true as const,
          usage: liveUsage,
        };
      }

      let remainingCredits = liveUsage.remaining;
      let createdCount = 0;
      let skippedCount = 0;
      let quotaCappedCount = 0;
      const createdJobIds: string[] = [];
      const trackedJobIds: string[] = [];

      for (const imageRecord of resolvedImages) {
        const activeJob = await tx.optimizationJob.findFirst({
          where: {
            shopId: shopRecord.id,
            imageId: imageRecord.id,
            status: { in: ["PENDING", "PROCESSING"] },
          },
        });

        if (activeJob) {
          console.log(`[BulkOptimizationAPI] Image ${imageRecord.shopifyImageId} already has an active job (${activeJob.id}). Skipping duplicate creation.`);
          skippedCount++;
          trackedJobIds.push(activeJob.id);
          continue;
        }

        if (remainingCredits <= 0) {
          quotaCappedCount++;
          continue;
        }

        const newJob = await tx.optimizationJob.create({
          data: {
            shopId: shopRecord.id,
            productId: imageRecord.productId,
            imageId: imageRecord.id,
            status: "PENDING",
            targetFormat,
            quality,
          },
        });

        await tx.image.update({
          where: { id: imageRecord.id },
          data: { status: "PENDING" },
        });

        remainingCredits--;
        console.log(`[BULK] Job created: ${newJob.id}`);
        createdJobIds.push(newJob.id);
        trackedJobIds.push(newJob.id);
        createdCount++;
      }

      return {
        limitExceeded: false as const,
        usage: liveUsage,
        createdCount,
        skippedCount,
        quotaCappedCount,
        createdJobIds,
        trackedJobIds,
      };
    });

    if (lockResult.limitExceeded) {
      console.warn(
        `[BulkOptimizationAPI] Plan limit reached for ${session.shop}: ${lockResult.usage.used}/${lockResult.usage.limit}`
      );
      return secureJsonResponse(
        {
          success: false,
          code: "USAGE_LIMIT_EXCEEDED",
          error: `Monthly optimization limit reached (${lockResult.usage.used} of ${lockResult.usage.limit} images used). Please upgrade to Pro or Growth to bulk optimize images.`,
          usage: lockResult.usage,
        },
        { status: 403 },
        session.shop
      );
    }

    const { createdCount, skippedCount, quotaCappedCount, createdJobIds, trackedJobIds } = lockResult;

    console.log(`[BULK] Jobs created: ${createdCount}`);
    console.log(`[BULK] Jobs skipped: ${skippedCount}`);

    return secureJsonResponse(
      {
        success: true,
        created: createdCount,
        skipped: skippedCount,
        failed: failedCount,
        quotaCapped: quotaCappedCount,
        queued: createdCount > 0 || trackedJobIds.length > 0,
        started: createdCount > 0 || trackedJobIds.length > 0,
        processingStarted: false,
        totalRequested: uniqueImageIds.length,
        jobIds: trackedJobIds,
        createdJobIds,
        message:
          quotaCappedCount > 0
            ? `Bulk optimization queued for background worker. ${createdCount} images queued, ${skippedCount} skipped, ${quotaCappedCount} deferred due to monthly plan quota.`
            : `Bulk optimization queued for background worker. ${createdCount} images queued, ${skippedCount} skipped.`,
      },
      { status: 200 },
      session.shop
    );
  } catch (error: unknown) {
    const rawError = error instanceof Error ? error.message : "Failed to initiate bulk image optimization.";
    console.error("[BulkOptimizationAPI] Bulk optimization request failed:", error);
    return secureJsonResponse(
      {
        success: false,
        error: sanitizeErrorMessage(rawError, "Failed to initiate bulk image optimization."),
      },
      { status: 500 },
      session.shop
    );
  }
};
