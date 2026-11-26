import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { checkShopifyFileScopes } from "../services/shopifyFileOptimizer.server";
import { getStoreSettings } from "../services/settings.server";
import { getMonthlyUsage } from "../services/billing.server";
import {
  triggerOptimizationQueue,
  retryFailedJobs,
  cancelPendingJobs,
  getJobsStatus,
  getQueueStats,
} from "../services/queue.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { validateSafeDownloadUrl, sanitizeErrorMessage } from "../utils/security.server";

const MAX_BULK_IMAGE_COUNT = 250;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    session = authResult.session;
  } catch (authError: unknown) {
    return Response.json(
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

    return Response.json({
      success: true,
      shop: session.shop,
      queueStats,
      jobs: jobsStatus.jobs,
      summary: jobsStatus.summary,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Failed to retrieve job status.";
    console.error("[BulkOptimizationAPI] Error fetching job status:", errMsg);
    return Response.json(
      { success: false, error: sanitizeErrorMessage(errMsg, "Failed to retrieve job status.") },
      { status: 500 }
    );
  }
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
    return Response.json(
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
    return Response.json(
      {
        success: false,
        code: "MISSING_WRITE_FILES_SCOPE",
        requiredScope: "write_files",
        needsReauth: true,
        reauthUrl,
        error:
          "The app needs the 'write_files' permission to update your Shopify files. Please grant permission to continue.",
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
    return Response.json(
      { success: false, error: "Invalid request payload. Expected JSON." },
      { status: 400 }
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
    return Response.json(retryResult);
  }

  // Action: Cancel Pending Jobs
  if (actionType === "cancel") {
    const targetJobIds = Array.isArray(body.jobIds)
      ? body.jobIds.slice(0, MAX_BULK_IMAGE_COUNT)
      : Array.isArray(body.imageIds)
        ? body.imageIds.slice(0, MAX_BULK_IMAGE_COUNT)
        : undefined;

    const cancelResult = await cancelPendingJobs(session.shop, targetJobIds);
    return Response.json(cancelResult);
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
      return Response.json(
        { success: false, error: "No images selected for optimization." },
        { status: 400 }
      );
    }
  }

  // Reject abusive huge payload requests
  if (rawImageIds.length > MAX_BULK_IMAGE_COUNT * 2) {
    return Response.json(
      {
        success: false,
        code: "BATCH_SIZE_EXCEEDED",
        error: `Request exceeds maximum batch limit of ${MAX_BULK_IMAGE_COUNT} images per bulk request.`,
      },
      { status: 400 }
    );
  }

  // Deduplicate image IDs
  const uniqueImageIds: string[] = Array.from(
    new Set(rawImageIds.filter((id): id is string => typeof id === "string" && id.trim().length > 0))
  ).slice(0, MAX_BULK_IMAGE_COUNT);

  if (uniqueImageIds.length === 0) {
    return Response.json(
      { success: false, error: "No valid image IDs provided." },
      { status: 400 }
    );
  }

  console.log(`[BULK] Selected images: ${rawImageIds.length}`);
  console.log(`[BULK] Valid images: ${uniqueImageIds.length}`);

  try {
    // 1. Get or create shop record and settings
    const shopRecord = await prisma.shop.upsert({
      where: { shopifyDomain: session.shop },
      create: { shopifyDomain: session.shop, installed: true },
      update: { installed: true },
    });

    const storeSettings = await getStoreSettings(session.shop);
    const targetFormat = storeSettings.outputFormat === "avif" ? "avif" : "webp";
    const quality = storeSettings.quality || 80;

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

    // Check monthly plan usage before queuing jobs
    const usage = await getMonthlyUsage(session.shop);
    if (usage.remaining <= 0) {
      console.warn(`[BulkOptimizationAPI] Plan limit reached for ${session.shop}: ${usage.used}/${usage.limit}`);
      return Response.json(
        {
          success: false,
          code: "USAGE_LIMIT_EXCEEDED",
          error: `Monthly optimization limit reached (${usage.used} of ${usage.limit} images used). Please upgrade to Pro or Growth to bulk optimize images.`,
          usage,
        },
        { status: 403 }
      );
    }

    // Restrict processing to available monthly credits
    const allowedImageIds = uniqueImageIds.slice(0, usage.remaining);
    const limitCappedCount = uniqueImageIds.length - allowedImageIds.length;
    if (limitCappedCount > 0) {
      console.log(`[BulkOptimizationAPI] User requested ${uniqueImageIds.length} images, capped to ${usage.remaining} by monthly plan limit.`);
    }

    let createdCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    const createdJobIds: string[] = [];
    const trackedJobIds: string[] = [];

    for (const rawId of allowedImageIds) {
      try {
        const fileMeta = filesMetaMap.get(rawId);

        // Find existing image record for this shop
        let imageRecord = await prisma.image.findFirst({
          where: {
            shopId: shopRecord.id,
            OR: [
              { shopifyImageId: rawId },
              { shopifyMediaId: rawId },
            ],
          },
        });

        // Verify image ownership if found across database
        if (imageRecord && imageRecord.shopId !== shopRecord.id) {
          console.warn(`[BULK] Image ownership mismatch for image ${rawId}. Skipping.`);
          failedCount++;
          continue;
        }

        // If not in DB yet, create it from provided metadata or fetch from Shopify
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
            // Fetch file info from Shopify Admin GraphQL
            try {
              const fileRes = await admin.graphql(
                `#graphql
                  query GetSingleShopifyFile($id: ID!) {
                    node(id: $id) {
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
                { variables: { id: rawId } }
              );
              interface FileNodeResponse {
                data?: {
                  node?: {
                    image?: { url?: string; width?: number; height?: number };
                    originalSource?: { url?: string; fileSize?: number };
                    url?: string;
                    originalFileSize?: number;
                  };
                };
              }
              const fileJson = (await fileRes.json()) as FileNodeResponse;
              const node = fileJson?.data?.node;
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
            } catch (fetchErr) {
              console.warn(`[BulkOptimizationAPI] Could not fetch file node ${rawId}:`, fetchErr);
            }
          }
        }

        if (!imageRecord || !imageRecord.originalUrl) {
          console.warn(`[BulkOptimizationAPI] Image ${rawId} could not be resolved or has no URL. Skipping.`);
          failedCount++;
          continue;
        }

        // Verify shop ownership strictly
        if (imageRecord.shopId !== shopRecord.id) {
          console.warn(`[BULK] Image ${rawId} does not belong to shop ${session.shop}. Rejecting.`);
          failedCount++;
          continue;
        }

        console.log(`[BULK] Image validated: ${imageRecord.shopifyImageId}`);

        // Check if there is already an active job (PENDING or PROCESSING)
        const activeJob = await prisma.optimizationJob.findFirst({
          where: {
            shopId: shopRecord.id,
            imageId: imageRecord.id,
            status: { in: ["PENDING", "PROCESSING"] },
          },
        });

        if (activeJob) {
          console.log(`[BulkOptimizationAPI] Image ${rawId} already has an active job (${activeJob.id}). Skipping duplicate creation.`);
          skippedCount++;
          trackedJobIds.push(activeJob.id);
          continue;
        }

        // Create new OptimizationJob and update Image status atomically
        const [newJob] = await prisma.$transaction([
          prisma.optimizationJob.create({
            data: {
              shopId: shopRecord.id,
              productId: imageRecord.productId,
              imageId: imageRecord.id,
              status: "PENDING",
              targetFormat,
              quality,
            },
          }),
          prisma.image.update({
            where: { id: imageRecord.id },
            data: { status: "PENDING" },
          }),
        ]);

        console.log(`[BULK] Job created: ${newJob.id}`);
        createdJobIds.push(newJob.id);
        trackedJobIds.push(newJob.id);
        createdCount++;
      } catch (itemErr: unknown) {
        const itemErrMsg = itemErr instanceof Error ? itemErr.message : "Item queue failed";
        console.error(`[BulkOptimizationAPI] Error queuing image ${rawId}:`, itemErrMsg);
        failedCount++;
      }
    }

    console.log(`[BULK] Jobs created: ${createdCount}`);
    console.log(`[BULK] Jobs skipped: ${skippedCount}`);

    if (createdCount > 0 || trackedJobIds.length > 0) {
      console.log("[BULK] Starting existing processor");
      triggerOptimizationQueue(session.shop);
    }

    return Response.json({
      success: true,
      created: createdCount,
      skipped: skippedCount,
      failed: failedCount,
      started: true,
      processingStarted: true,
      totalRequested: uniqueImageIds.length,
      jobIds: trackedJobIds,
      createdJobIds,
      message: `Bulk optimization initiated. ${createdCount} images queued, ${skippedCount} skipped.`,
    });
  } catch (error: unknown) {
    const rawError = error instanceof Error ? error.message : "Failed to initiate bulk image optimization.";
    console.error("[BulkOptimizationAPI] Bulk optimization request failed:", error);
    return Response.json(
      {
        success: false,
        error: sanitizeErrorMessage(rawError, "Failed to initiate bulk image optimization."),
      },
      { status: 500 }
    );
  }
};
