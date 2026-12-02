import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { getStoreSettings } from "../services/settings.server";
import {
  canUseAutomaticOptimization,
  canUseFormat,
  getMonthlyUsage,
  withShopQuotaLock,
} from "../services/billing.server";
import { shouldSkipWebhookImageUpdate } from "../services/productWebhook.server";
import { getQueueStats } from "../services/queue.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";
import { secureJsonResponse } from "../utils/securityHeaders.server";
import {
  fetchStoreFilesPaginated,
  fetchStoreProductsPaginated,
} from "../services/shopifyCatalog.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    const { session } = await authenticate.admin(request);
    const shopDomain = session.shop;

    // Rate Limiting (60 requests / minute per shop)
    const rateLimit = checkRateLimit(`${shopDomain}:sync-products-loader`, {
      maxRequests: 60,
      windowSeconds: 60,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    const stats = await getQueueStats(shopDomain);

    const optimizations = await prisma.imageOptimization.findMany({
      where: { shop: shopDomain },
    });

    const optimizationsMap: Record<string, {
      savedBytes: number;
      savedPercentage: number;
      originalSize: number;
      optimizedUrl: string | null;
      optimizedSize: number;
      optimizedFormat: string | null;
      status: string;
    }> = {};
    for (const opt of optimizations) {
      optimizationsMap[opt.fileId] = {
        savedBytes: opt.savedBytes,
        savedPercentage: opt.savedPercentage,
        originalSize: opt.originalSize,
        optimizedUrl: opt.optimizedUrl,
        optimizedSize: opt.optimizedSize,
        optimizedFormat: opt.optimizedFormat,
        status: opt.status,
      };
    }

    return secureJsonResponse({ success: true, queueStats: stats, optimizationsMap }, { status: 200 }, shopDomain);
  } catch {
    return secureJsonResponse(
      { success: false, code: "SHOPIFY_AUTH_ERROR", error: "Authentication failed." },
      { status: 401 }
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
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch (authErr: unknown) {
    const message = authErr instanceof Error ? authErr.message : "Shopify authentication expired or invalid.";
    console.error("[SyncProductsAPI] Auth failed:", message);
    return secureJsonResponse(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  const shopDomain = session.shop;

  // Rate Limiting (10 sync actions / minute per shop)
  const rateLimit = checkRateLimit(`${shopDomain}:sync-products-action`, {
    maxRequests: 10,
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
    }
  } catch {
    body = {};
  }

  const forceQueue = body?.forceQueue === true || body?.forceQueue === "true";
  const initialProductCursor =
    typeof body?.productCursor === "string" && body.productCursor.trim().length > 0
      ? body.productCursor.trim()
      : null;
  const initialFilesCursor =
    typeof body?.filesCursor === "string" && body.filesCursor.trim().length > 0
      ? body.filesCursor.trim()
      : null;
  const parsedProductPages = Number(body?.maxProductPages);
  const maxProductPages =
    Number.isFinite(parsedProductPages) && parsedProductPages >= 1
      ? Math.min(25, Math.floor(parsedProductPages))
      : 20;
  const parsedFilePages = Number(body?.maxFilePages);
  const maxFilePages =
    Number.isFinite(parsedFilePages) && parsedFilePages >= 1
      ? Math.min(20, Math.floor(parsedFilePages))
      : 10;

  try {
    // 1. Get or create shop record and settings
    const shopRecord = await prisma.shop.upsert({
      where: { shopifyDomain: shopDomain },
      create: { shopifyDomain: shopDomain, installed: true },
      update: { installed: true },
      include: { settings: true },
    });

    const storeSettings = await getStoreSettings(shopDomain);
    const autoOptAllowed =
      !forceQueue && storeSettings.autoOptimize
        ? await canUseAutomaticOptimization(shopDomain)
        : false;
    const shouldQueue = forceQueue || (Boolean(storeSettings.autoOptimize) && autoOptAllowed);
    const avifAllowed =
      storeSettings.outputFormat === "avif"
        ? await canUseFormat(shopDomain, "avif")
        : true;
    const targetFormat =
      storeSettings.outputFormat === "avif" && avifAllowed
        ? "avif"
        : storeSettings.outputFormat === "original"
          ? "original"
          : "webp";
    const initialUsage = shouldQueue ? await getMonthlyUsage(shopDomain) : null;
    let quotaExhausted = Boolean(initialUsage && initialUsage.remaining <= 0);

    let totalProductsSynced = 0;
    let totalImagesSynced = 0;
    let totalJobsQueued = 0;
    const warnings: string[] = [];
    const failedItems: Array<{ id: string; stage: "products" | "product" | "files" | "file"; message: string }> = [];

    // 2. Paginate Shopify products (including nested >50 image/media continuation)
    const productsResult = await fetchStoreProductsPaginated(admin, shopDomain, {
      pageSize: 25,
      maxPages: maxProductPages,
      maxItems: 500,
      initialCursor: initialProductCursor,
      interPageDelayMs: 75,
      signal: request.signal,
      includeNestedContinuation: true,
    });

    const isProductsThrottled =
      productsResult.errorCode === "THROTTLED" ||
      productsResult.errorCode === "HTTP_429" ||
      productsResult.errorCode === "SHOP_COOLDOWN";

    if (productsResult.pagesFetched === 0 && productsResult.error) {
      if (isProductsThrottled) {
        const retryAfterSec = Math.max(1, Math.ceil((productsResult.retryAfterMs || 5000) / 1000));
        return secureJsonResponse(
          {
            success: false,
            status: "failed",
            code: "SHOPIFY_THROTTLED",
            retryAfterSeconds: retryAfterSec,
            error: `Shopify API rate limit reached while syncing products. Please wait ${retryAfterSec}s before retrying.`,
          },
          {
            status: 429,
            headers: { "Retry-After": String(retryAfterSec) },
          },
          shopDomain
        );
      }
      return secureJsonResponse(
        {
          success: false,
          status: "failed",
          code: "SHOPIFY_SYNC_FAILED",
          error: sanitizeErrorMessage(productsResult.error, "Failed to fetch products from Shopify."),
        },
        { status: 502 },
        shopDomain
      );
    }

    if (productsResult.error) {
      const safeMsg = sanitizeErrorMessage(
        productsResult.error,
        "Product pagination stopped early due to a Shopify API error."
      );
      warnings.push(safeMsg);
      failedItems.push({ id: "products_page", stage: "products", message: safeMsg });
    }

    // Batch-preload existing Image rows across fetched products (eliminates N+1 findUnique)
    const allProductImageIds = Array.from(
      new Set(
        productsResult.items.flatMap((prod) =>
          prod.resolvedImages.map((img) => img.shopifyImageId).filter(Boolean)
        )
      )
    );
    const existingProductImagesByShopifyId = new Map<
      string,
      Awaited<ReturnType<typeof prisma.image.findMany>>[number]
    >();
    for (let i = 0; i < allProductImageIds.length; i += 500) {
      const idChunk = allProductImageIds.slice(i, i + 500);
      const existingRows = await prisma.image.findMany({
        where: {
          shopId: shopRecord.id,
          shopifyImageId: { in: idChunk },
        },
      });
      for (const row of existingRows) {
        existingProductImagesByShopifyId.set(row.shopifyImageId, row);
      }
    }

    for (const prod of productsResult.items) {
      try {
        totalProductsSynced++;
        const imagesList = prod.resolvedImages;

        // Upsert Product record
        const productRecord = await prisma.product.upsert({
          where: {
            shopId_shopifyProductId: {
              shopId: shopRecord.id,
              shopifyProductId: prod.id,
            },
          },
          create: {
            shopId: shopRecord.id,
            shopifyProductId: prod.id,
            title: prod.title || "Untitled Product",
            handle: prod.handle || null,
            status: prod.status || "active",
            vendor: prod.vendor || null,
            productType: prod.productType || null,
            imageCount: imagesList.length,
            lastSyncedAt: new Date(),
          },
          update: {
            title: prod.title || undefined,
            handle: prod.handle || undefined,
            status: prod.status || undefined,
            vendor: prod.vendor || undefined,
            productType: prod.productType || undefined,
            imageCount: imagesList.length,
            lastSyncedAt: new Date(),
          },
        });

        for (const item of imagesList) {
          totalImagesSynced++;

          const existingImage = existingProductImagesByShopifyId.get(item.shopifyImageId);
          let imageRecord;
          let shouldSkipDueToEcho = false;

          if (!existingImage) {
            imageRecord = await prisma.image.create({
              data: {
                shopId: shopRecord.id,
                productId: productRecord.id,
                shopifyImageId: item.shopifyImageId,
                shopifyMediaId: item.shopifyMediaId || null,
                originalUrl: item.imageUrl,
                originalWidth: item.width || null,
                originalHeight: item.height || null,
                status: "PENDING",
              },
            });
            existingProductImagesByShopifyId.set(item.shopifyImageId, imageRecord);
          } else {
            const echoCheck = shouldSkipWebhookImageUpdate(
              existingImage,
              item.imageUrl,
              item.shopifyMediaId
            );
            shouldSkipDueToEcho = echoCheck.skip;

            imageRecord = await prisma.image.update({
              where: { id: existingImage.id },
              data: {
                shopifyMediaId: item.shopifyMediaId || existingImage.shopifyMediaId,
                // P0-04: Never overwrite originalUrl once captured
                ...(!existingImage.originalUrl ? { originalUrl: item.imageUrl } : {}),
                originalWidth: existingImage.originalWidth || item.width || null,
                originalHeight: existingImage.originalHeight || item.height || null,
              },
            });
            existingProductImagesByShopifyId.set(item.shopifyImageId, imageRecord);
          }

          if (shouldQueue && !quotaExhausted && !shouldSkipDueToEcho) {
            const isTrulyOptimized =
              imageRecord.status === "OPTIMIZED" &&
              imageRecord.optimizedUrl &&
              imageRecord.optimizedUrl !== imageRecord.originalUrl;

            if (!isTrulyOptimized) {
              const lockResult = await withShopQuotaLock(shopDomain, async (tx) => {
                const liveUsage = await getMonthlyUsage(shopDomain, tx);
                if (liveUsage.remaining <= 0) {
                  return { queued: false, quotaExhausted: true };
                }

                const activeJob = await tx.optimizationJob.findFirst({
                  where: {
                    shopId: shopRecord.id,
                    imageId: imageRecord.id,
                    status: { in: ["PENDING", "PROCESSING"] },
                  },
                });
                if (activeJob) {
                  return { queued: false, quotaExhausted: false };
                }

                await tx.optimizationJob.create({
                  data: {
                    shopId: shopRecord.id,
                    productId: productRecord.id,
                    imageId: imageRecord.id,
                    status: "PENDING",
                    targetFormat,
                    quality: storeSettings.quality || 80,
                  },
                });

                await tx.image.update({
                  where: { id: imageRecord.id },
                  data: { status: "PENDING" },
                });

                return { queued: true, quotaExhausted: false };
              });

              if (lockResult.quotaExhausted) {
                quotaExhausted = true;
              } else if (lockResult.queued) {
                totalJobsQueued++;
              }
            }
          }
        }
      } catch (prodErr: unknown) {
        const msg = sanitizeErrorMessage(
          prodErr instanceof Error ? prodErr.message : "Product sync error",
          "Product sync failed."
        );
        warnings.push(`Product ${prod.id}: ${msg}`);
        failedItems.push({ id: prod.id, stage: "product", message: msg });
      }
    }

    // 3. Also sync Content > Files (MediaImages) cleanly with cursor pagination and retry
    let filesHasMore = Boolean(initialFilesCursor);
    let nextFilesCursor: string | null = initialFilesCursor;

    if (!isProductsThrottled && !request.signal.aborted) {
      const filesResult = await fetchStoreFilesPaginated(admin, shopDomain, {
        pageSize: 50,
        maxPages: maxFilePages,
        maxItems: 500,
        initialCursor: initialFilesCursor,
        interPageDelayMs: 75,
        signal: request.signal,
        queryFilter: "media_type:IMAGE",
      });

      filesHasMore = filesResult.hasMore;
      nextFilesCursor = filesResult.hasMore ? filesResult.nextCursor : null;

      if (filesResult.error) {
        const safeFileErr = sanitizeErrorMessage(
          filesResult.error,
          "Content > Files sync stopped early due to a Shopify API error."
        );
        warnings.push(safeFileErr);
        failedItems.push({ id: "files_page", stage: "files", message: safeFileErr });
      }

      if (filesResult.items.length > 0) {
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

        const validFileNodes = filesResult.items.filter(
          (node) => Boolean(node?.id && node.image?.url)
        );
        const fileNodeIds = validFileNodes.map((n) => n.id);

        // Batch-preload ImageOptimization and Image rows for all fetched Content > Files
        const existingOptByFileId = new Map<
          string,
          Awaited<ReturnType<typeof prisma.imageOptimization.findMany>>[number]
        >();
        const existingFileImagesByKey = new Map<
          string,
          Awaited<ReturnType<typeof prisma.image.findMany>>[number]
        >();

        if (shouldQueue && !quotaExhausted && fileNodeIds.length > 0) {
          for (let i = 0; i < fileNodeIds.length; i += 500) {
            const idChunk = fileNodeIds.slice(i, i + 500);
            const [optRows, imgRows] = await Promise.all([
              prisma.imageOptimization.findMany({
                where: { shop: shopDomain, fileId: { in: idChunk } },
              }),
              prisma.image.findMany({
                where: {
                  shopId: shopRecord.id,
                  OR: [{ shopifyImageId: { in: idChunk } }, { shopifyMediaId: { in: idChunk } }],
                },
              }),
            ]);
            for (const o of optRows) existingOptByFileId.set(o.fileId, o);
            for (const row of imgRows) {
              existingFileImagesByKey.set(row.shopifyImageId, row);
              if (row.shopifyMediaId) {
                existingFileImagesByKey.set(row.shopifyMediaId, row);
              }
            }
          }
        }

        for (const node of validFileNodes) {
          totalImagesSynced++;
          if (!shouldQueue || quotaExhausted) continue;

          try {
            const existingOpt = existingOptByFileId.get(node.id);
            const isAlreadyOptimized =
              existingOpt &&
              (existingOpt.status === "COMPLETED" || existingOpt.status === "SKIPPED") &&
              (existingOpt.status === "SKIPPED" ||
                (existingOpt.optimizedUrl && existingOpt.optimizedUrl !== existingOpt.originalUrl));

            if (isAlreadyOptimized) {
              continue;
            }

            const existingByMediaOrId = existingFileImagesByKey.get(node.id);
            if (existingByMediaOrId) {
              const echoCheck = shouldSkipWebhookImageUpdate(
                existingByMediaOrId,
                node.image!.url!,
                node.id
              );
              if (echoCheck.skip) {
                continue;
              }
            }

            const existingImg = existingByMediaOrId
              ? await prisma.image.update({
                  where: { id: existingByMediaOrId.id },
                  data: {
                    // P0-04: Preserve originalUrl on existing Image record
                    ...(!existingByMediaOrId.originalUrl ? { originalUrl: node.image!.url! } : {}),
                    shopifyMediaId: existingByMediaOrId.shopifyMediaId || node.id,
                  },
                })
              : await prisma.image.create({
                  data: {
                    shopId: shopRecord.id,
                    productId: storeFilesProduct.id,
                    shopifyImageId: node.id,
                    shopifyMediaId: node.id,
                    originalUrl: node.image!.url!,
                    originalWidth: node.image?.width || null,
                    originalHeight: node.image?.height || null,
                    status: "PENDING",
                  },
                });
            existingFileImagesByKey.set(node.id, existingImg);

            const lockResult = await withShopQuotaLock(shopDomain, async (tx) => {
              const liveUsage = await getMonthlyUsage(shopDomain, tx);
              if (liveUsage.remaining <= 0) {
                return { queued: false, quotaExhausted: true };
              }

              const activeJob = await tx.optimizationJob.findFirst({
                where: {
                  shopId: shopRecord.id,
                  imageId: existingImg.id,
                  status: { in: ["PENDING", "PROCESSING"] },
                },
              });
              if (activeJob) {
                return { queued: false, quotaExhausted: false };
              }

              await tx.optimizationJob.create({
                data: {
                  shopId: shopRecord.id,
                  productId: existingImg.productId,
                  imageId: existingImg.id,
                  status: "PENDING",
                  targetFormat,
                  quality: storeSettings.quality || 80,
                },
              });
              await tx.image.update({
                where: { id: existingImg.id },
                data: { status: "PENDING" },
              });
              return { queued: true, quotaExhausted: false };
            });

            if (lockResult.quotaExhausted) {
              quotaExhausted = true;
            } else if (lockResult.queued) {
              totalJobsQueued++;
            }
          } catch (fileErr: unknown) {
            const msg = sanitizeErrorMessage(
              fileErr instanceof Error ? fileErr.message : "File sync error",
              "File sync failed."
            );
            warnings.push(`File ${node.id}: ${msg}`);
            failedItems.push({ id: node.id, stage: "file", message: msg });
          }
        }
      }
    }

    if (totalJobsQueued > 0) {
      console.log(`[SyncProductsAPI] Persisted ${totalJobsQueued} durable jobs in PostgreSQL for background worker.`);
    }

    const hasMore = Boolean(productsResult.hasMore || filesHasMore);
    const hasPartialError = failedItems.length > 0 || warnings.length > 0;
    const syncStatus: "completed" | "partial" =
      hasPartialError || hasMore ? "partial" : "completed";

    if (hasMore && !productsResult.error && !warnings.length) {
      warnings.push(
        "Sync reached the per-request page batch limit; trigger sync again with resumeCursors to continue remaining items."
      );
    }

    const updatedStats = await getQueueStats(shopDomain);

    let summaryMessage = `Synced ${totalProductsSynced} products and ${totalImagesSynced} images. ${totalJobsQueued} optimization jobs queued.`;
    if (quotaExhausted) {
      summaryMessage = `Synced ${totalProductsSynced} products and ${totalImagesSynced} images. ${totalJobsQueued} optimization jobs queued (monthly plan quota reached).`;
    } else if (syncStatus === "partial") {
      summaryMessage = `Partially synced ${totalProductsSynced} products and ${totalImagesSynced} images (${totalJobsQueued} queued). ${warnings[0] || "Additional pages remain."}`;
    }

    return secureJsonResponse(
      {
        success: true,
        status: syncStatus,
        partialFailure: failedItems.length > 0,
        truncated: hasMore,
        message: summaryMessage,
        productsSynced: totalProductsSynced,
        imagesSynced: totalImagesSynced,
        jobsQueued: totalJobsQueued,
        quotaExhausted,
        resumeCursors: {
          productCursor: productsResult.hasMore ? productsResult.nextCursor : null,
          filesCursor: filesHasMore ? nextFilesCursor : null,
          hasMoreProducts: productsResult.hasMore,
          hasMoreFiles: filesHasMore,
        },
        warnings,
        failedItems,
        queueStats: updatedStats,
      },
      { status: 200 },
      shopDomain
    );
  } catch (err: unknown) {
    const rawError = err instanceof Error ? err.message : "Failed to synchronize store products.";
    console.error("[SyncProductsAPI] Sync failed:", rawError);
    return secureJsonResponse(
      {
        success: false,
        status: "failed",
        error: sanitizeErrorMessage(rawError, "Failed to synchronize store products."),
      },
      { status: 500 },
      shopDomain
    );
  }
};
