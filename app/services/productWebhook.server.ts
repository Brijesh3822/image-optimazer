import path from "node:path";
import prisma from "../db.server";
import { unauthenticated } from "../shopify.server";
import { canUseAutomaticOptimization, canUseFormat, getMonthlyUsage, withShopQuotaLock } from "./billing.server";
import { normalizeCdnUrlBase, shouldSkipWebhookImageUpdate } from "../utils/webhookEcho.server";
import { fetchProductMediaFromAdmin, type DetectedCatalogImage } from "./shopifyCatalog.server";
import { productWebhookDeliveryStore } from "../utils/webhookIdempotency.server";

export { normalizeCdnUrlBase, shouldSkipWebhookImageUpdate };

export interface ProductWebhookInput {
  shop: string;
  topic: string;
  payload: Record<string, unknown>;
  admin?: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> };
  session?: unknown;
  webhookId?: string | null;
}

export interface ProductWebhookResult {
  success: boolean;
  skipped?: boolean;
  reason?: string;
  jobsCreated?: number;
  error?: string;
}

type DetectedMediaImage = DetectedCatalogImage;

/**
 * Extracts clean filename and format extension from an image URL.
 */
function extractImageMetadata(url: string, fallbackName: string): { fileName: string; format: string } {
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname;
    const base = pathname.split("/").filter(Boolean).pop() || fallbackName;
    const ext = path.extname(base).replace(/^\./, "").toLowerCase();
    const cleanExt = ext === "jpeg" ? "jpg" : ext;
    return {
      fileName: base,
      format: cleanExt || "jpg",
    };
  } catch {
    return {
      fileName: fallbackName,
      format: "jpg",
    };
  }
}

/**
 * Normalizes an image ID to a Shopify GID.
 */
function normalizeImageGid(rawId: string | number): string {
  const strId = String(rawId || "");
  if (strId.startsWith("gid://")) return strId;
  return `gid://shopify/ProductImage/${strId}`;
}

/**
 * Extracts all image candidates from the webhook payload.
 */
function extractImagesFromPayload(payload: Record<string, unknown>): DetectedMediaImage[] {
  const imagesMap = new Map<string, DetectedMediaImage>();

  // 1. Check payload.images (standard REST product payload)
  if (Array.isArray(payload.images)) {
    for (const img of payload.images) {
      const rawId = img.id || img.admin_graphql_api_id;
      if (!rawId) continue;
      const imageUrl = img.src || img.url || img.originalSrc;
      if (!imageUrl || typeof imageUrl !== "string") continue;

      const shopifyImageId = normalizeImageGid(rawId);
      imagesMap.set(shopifyImageId, {
        shopifyImageId,
        imageUrl,
        width: img.width ? Number(img.width) : null,
        height: img.height ? Number(img.height) : null,
        altText: img.alt || null,
      });
    }
  }

  // 2. Check payload.image (single main product image)
  if (payload.image && typeof payload.image === "object") {
    const img = payload.image as Record<string, unknown>;
    const rawId = (img.id || img.admin_graphql_api_id) as string | number | undefined;
    const imageUrl = (img.src || img.url) as string | undefined;
    if (rawId && imageUrl && typeof imageUrl === "string") {
      const shopifyImageId = normalizeImageGid(rawId);
      if (!imagesMap.has(shopifyImageId)) {
        imagesMap.set(shopifyImageId, {
          shopifyImageId,
          imageUrl,
          width: img.width ? Number(img.width) : null,
          height: img.height ? Number(img.height) : null,
          altText: typeof img.alt === "string" ? img.alt : null,
        });
      }
    }
  }

  // 3. Check payload.media (Media objects)
  if (Array.isArray(payload.media)) {
    for (const media of payload.media) {
      const mediaId = String(media.id || "");
      const previewImg = media.preview_image || media.image;
      const rawImageId = previewImg?.id || media.id;
      const imageUrl = previewImg?.src || previewImg?.url || media.src || media.url;

      if (rawImageId && imageUrl && typeof imageUrl === "string") {
        const shopifyImageId = normalizeImageGid(rawImageId);
        const shopifyMediaId = mediaId.startsWith("gid://") ? mediaId : `gid://shopify/MediaImage/${mediaId}`;
        const existing = imagesMap.get(shopifyImageId);
        if (existing) {
          existing.shopifyMediaId = shopifyMediaId;
        } else {
          imagesMap.set(shopifyImageId, {
            shopifyImageId,
            shopifyMediaId,
            imageUrl,
            width: previewImg?.width ? Number(previewImg.width) : null,
            height: previewImg?.height ? Number(previewImg.height) : null,
            altText: previewImg?.alt || media.alt || null,
          });
        }
      }
    }
  }

  return Array.from(imagesMap.values());
}

/**
 * Handles incoming Shopify product webhooks (products/create, products/update).
 * Idempotent, deduplicated by X-Shopify-Webhook-Id + DB constraints, safe against
 * uninstalled shops and webhook echo loops, and respects ShopSettings.autoOptimize.
 */
export async function handleProductWebhook(input: ProductWebhookInput): Promise<ProductWebhookResult> {
  const { shop, topic, payload, admin, webhookId } = input;

  if (!shop || typeof shop !== "string") {
    console.warn("[AUTO-OPTIMIZE] Invalid webhook: missing shop domain");
    return { success: false, reason: "INVALID_SHOP" };
  }

  if (!payload || typeof payload !== "object") {
    console.warn(`[AUTO-OPTIMIZE] Invalid webhook payload for shop: ${shop}`);
    return { success: false, reason: "INVALID_WEBHOOK_PAYLOAD" };
  }

  const dedup = productWebhookDeliveryStore.tryBeginDelivery({
    shop,
    topic: topic || "products",
    webhookId,
  });

  if (!dedup.accepted) {
    console.log(
      `[AUTO-OPTIMIZE] Duplicate webhook delivery skipped (${dedup.reason}) for ${shop} (${topic})`
    );
    return {
      success: true,
      skipped: true,
      reason: dedup.reason || "duplicate_webhook_delivery",
      jobsCreated: 0,
    };
  }

  let finishedCleanly = false;
  try {
    // 1. Identify Shopify store in database without re-marking an uninstalled store as installed
    const shopRecord = await prisma.shop.upsert({
      where: { shopifyDomain: shop },
      create: {
        shopifyDomain: shop,
        installed: true,
      },
      update: {},
      include: {
        settings: true,
      },
    });

    if (!shopRecord) {
      console.warn(`[AUTO-OPTIMIZE] Shop record could not be resolved for: ${shop}`);
      finishedCleanly = true;
      return { success: false, reason: "UNKNOWN_SHOP" };
    }

    if (!shopRecord.installed) {
      console.log(`[AUTO-OPTIMIZE] Skipping webhook for uninstalled shop: ${shop}`);
      finishedCleanly = true;
      return {
        success: true,
        skipped: true,
        reason: "shop_uninstalled",
        jobsCreated: 0,
      };
    }

    // 2. Check ShopSettings.autoOptimize
    const settings =
      shopRecord.settings ||
      (await prisma.shopSettings.create({
        data: {
          shopId: shopRecord.id,
          autoOptimize: false,
          enableWebP: true,
          enableAvif: false,
          compressionQuality: 80,
        },
      }));

    console.log(`[AUTO-OPTIMIZE] Settings loaded\nautoOptimize: ${Boolean(settings.autoOptimize)}`);

    if (!settings.autoOptimize) {
      finishedCleanly = true;
      return {
        success: true,
        skipped: true,
        reason: "Automatic optimization is disabled",
        jobsCreated: 0,
      };
    }

    // 3. Synchronize Product record
    const rawProductId = String(payload.id || "");
    if (!rawProductId) {
      console.warn(`[AUTO-OPTIMIZE] Missing product ID in payload for ${shop}`);
      finishedCleanly = true;
      return { success: false, reason: "MISSING_PRODUCT_ID" };
    }

    const shopifyProductId = rawProductId.startsWith("gid://")
      ? rawProductId
      : `gid://shopify/Product/${rawProductId}`;

    console.log(`[AUTO-OPTIMIZE] Product detected\nProduct ID: ${shopifyProductId}`);

    // 4. Extract images from payload
    let detectedImages = extractImagesFromPayload(payload);

    // Enrich with shopifyMediaId from paginated + retried Admin GraphQL if missing
    const hasMissingMediaId = detectedImages.some((img) => !img.shopifyMediaId);
    if (detectedImages.length === 0 || hasMissingMediaId) {
      let activeAdmin = admin;
      if (!activeAdmin) {
        try {
          const authObj = await unauthenticated.admin(shop);
          activeAdmin = authObj.admin;
        } catch {
          // offline session might not exist yet
        }
      }

      if (activeAdmin) {
        const adminImages = await fetchProductMediaFromAdmin(activeAdmin, shopifyProductId, shop);
        if (detectedImages.length === 0) {
          detectedImages = adminImages;
        } else {
          for (const det of detectedImages) {
            if (!det.shopifyMediaId) {
              const matched = adminImages.find(
                (ai) =>
                  ai.shopifyImageId === det.shopifyImageId ||
                  ai.imageUrl.split("?")[0] === det.imageUrl.split("?")[0]
              );
              if (matched?.shopifyMediaId) {
                det.shopifyMediaId = matched.shopifyMediaId;
              }
            }
          }
        }
      }
    }

    console.log(`[AUTO-OPTIMIZE] Images found: ${detectedImages.length}`);

    const title = typeof payload.title === "string" ? payload.title : "Untitled Product";
    const handle = typeof payload.handle === "string" ? payload.handle : null;
    const status = typeof payload.status === "string" ? payload.status : "active";
    const vendor = typeof payload.vendor === "string" ? payload.vendor : null;
    const productType = typeof payload.product_type === "string" ? payload.product_type : null;

    const productRecord = await prisma.product.upsert({
      where: {
        shopId_shopifyProductId: {
          shopId: shopRecord.id,
          shopifyProductId,
        },
      },
      create: {
        shopId: shopRecord.id,
        shopifyProductId,
        title,
        handle,
        status,
        vendor,
        productType,
        imageCount: detectedImages.length,
        lastSyncedAt: new Date(),
      },
      update: {
        title,
        handle,
        status,
        vendor,
        productType,
        imageCount: detectedImages.length,
        lastSyncedAt: new Date(),
      },
    });

    // 5. Check Plan Permission and Target Format Entitlement for Automatic Optimization
    const isAutoAllowed = await canUseAutomaticOptimization(shop);
    if (!isAutoAllowed) {
      console.log(`[BILLING] Automatic optimization skipped for ${shop}: Feature not included in current plan.`);
      finishedCleanly = true;
      return { success: true, skipped: true, reason: "auto_optimize_plan_restricted", jobsCreated: 0 };
    }

    let targetFormat: "avif" | "webp" | "original" = settings.enableAvif
      ? "avif"
      : settings.enableWebP
        ? "webp"
        : "original";

    if (targetFormat === "avif") {
      const avifAllowed = await canUseFormat(shop, "avif");
      if (!avifAllowed) {
        console.warn(`[BILLING] Shop ${shop} requested AVIF without AVIF plan entitlement; falling back to webp.`);
        targetFormat = "webp";
      }
    }

    // 6. Transaction-safe quota reservation and batched idempotent OptimizationJob creation
    const jobsCreated = await withShopQuotaLock(shop, async (tx) => {
      const usage = await getMonthlyUsage(shop, tx);
      if (usage.remaining <= 0) {
        console.log(`[BILLING] Automatic optimization skipped for ${shop}: Monthly limit reached (${usage.used}/${usage.limit}).`);
        return 0;
      }

      const incomingImageIds = Array.from(
        new Set(detectedImages.map((d) => d.shopifyImageId).filter(Boolean))
      );
      const incomingMediaIds = Array.from(
        new Set(detectedImages.map((d) => d.shopifyMediaId).filter((v): v is string => Boolean(v)))
      );

      const preloadedImages =
        incomingImageIds.length > 0 || incomingMediaIds.length > 0
          ? await tx.image.findMany({
              where: {
                shopId: shopRecord.id,
                OR: [
                  ...(incomingImageIds.length > 0 ? [{ shopifyImageId: { in: incomingImageIds } }] : []),
                  ...(incomingMediaIds.length > 0
                    ? [
                        { shopifyMediaId: { in: incomingMediaIds } },
                        { shopifyImageId: { in: incomingMediaIds } },
                      ]
                    : []),
                ],
              },
            })
          : [];

      const existingImageByKey = new Map<string, (typeof preloadedImages)[number]>();
      for (const img of preloadedImages) {
        existingImageByKey.set(img.shopifyImageId, img);
        if (img.shopifyMediaId) {
          existingImageByKey.set(img.shopifyMediaId, img);
        }
      }

      const preloadedImageIds = preloadedImages.map((img) => img.id);
      const preloadedJobs =
        preloadedImageIds.length > 0
          ? await tx.optimizationJob.findMany({
              where: {
                shopId: shopRecord.id,
                imageId: { in: preloadedImageIds },
              },
              orderBy: { createdAt: "desc" },
            })
          : [];

      const activeJobByImageId = new Map<string, (typeof preloadedJobs)[number]>();
      const latestJobByImageId = new Map<string, (typeof preloadedJobs)[number]>();
      for (const jobRow of preloadedJobs) {
        if (!latestJobByImageId.has(jobRow.imageId)) {
          latestJobByImageId.set(jobRow.imageId, jobRow);
        }
        if (
          (jobRow.status === "PENDING" || jobRow.status === "PROCESSING") &&
          !activeJobByImageId.has(jobRow.imageId)
        ) {
          activeJobByImageId.set(jobRow.imageId, jobRow);
        }
      }

      let createdCount = 0;

      for (const detected of detectedImages) {
        if (createdCount >= usage.remaining) {
          console.log(`[BILLING] Auto-optimization capped by remaining monthly limit (${usage.remaining}).`);
          break;
        }
        const { shopifyImageId, shopifyMediaId, imageUrl } = detected;
        if (!shopifyImageId || !imageUrl) continue;

        console.log(`[AUTO-OPTIMIZE] Checking image: ${shopifyImageId}`);

        const { fileName: originalFileName, format: originalFormat } = extractImageMetadata(
          imageUrl,
          `${productRecord.title || "product"}-${shopifyImageId.split("/").pop()}`
        );

        const existingImage =
          existingImageByKey.get(shopifyImageId) ||
          (shopifyMediaId ? existingImageByKey.get(shopifyMediaId) : undefined);

        let imageRecord;

        if (!existingImage) {
          console.log(`[AUTO-OPTIMIZE] Active job exists: no`);
          imageRecord = await tx.image.create({
            data: {
              shopId: shopRecord.id,
              productId: productRecord.id,
              shopifyImageId,
              shopifyMediaId: shopifyMediaId || null,
              originalUrl: imageUrl,
              originalFileName,
              originalFormat,
              originalWidth: detected.width || null,
              originalHeight: detected.height || null,
              status: "PENDING",
            },
          });
          existingImageByKey.set(shopifyImageId, imageRecord);
          if (shopifyMediaId) {
            existingImageByKey.set(shopifyMediaId, imageRecord);
          }
        } else {
          // 1. Prevent webhook echo loops: ignore URL updates caused by our own fileUpdate optimization
          const echoCheck = shouldSkipWebhookImageUpdate(existingImage, imageUrl, shopifyMediaId);
          if (echoCheck.skip) {
            console.log(
              `[AUTO-OPTIMIZE] Webhook echo / optimized asset skipped (${echoCheck.reason}) for ${shopifyImageId}`
            );
            continue;
          }

          // 2. Skip if an active job (PENDING or PROCESSING) already exists
          const existingActiveJob = activeJobByImageId.get(existingImage.id);
          console.log(`[AUTO-OPTIMIZE] Active job exists: ${existingActiveJob ? "yes" : "no"}`);

          if (existingActiveJob) {
            console.log(
              `[AUTO-OPTIMIZE] Duplicate job skipped: Active job (${existingActiveJob.status}) already exists for ${shopifyImageId}`
            );
            continue;
          }

          // 3. Skip if already processed (COMPLETED / FAILED) and original URL has not legitimately changed
          const existingJob = latestJobByImageId.get(existingImage.id);

          const isFalselyCompleted =
            existingImage.status === "OPTIMIZED" &&
            Boolean(existingImage.optimizedUrl) &&
            existingImage.optimizedUrl === existingImage.originalUrl;

          const normIncoming = normalizeCdnUrlBase(imageUrl);
          const normOriginal = normalizeCdnUrlBase(existingImage.originalUrl);
          const urlChanged = Boolean(normOriginal && normIncoming !== normOriginal);

          if (
            !urlChanged &&
            !isFalselyCompleted &&
            (existingJob || existingImage.status === "OPTIMIZED" || existingImage.status === "FAILED")
          ) {
            console.log(
              `[AUTO-OPTIMIZE] Duplicate job skipped: Image ${shopifyImageId} already exists with status ${existingImage.status}`
            );
            continue;
          }

          // Never overwrite an established originalUrl on updates
          imageRecord = await tx.image.update({
            where: { id: existingImage.id },
            data: {
              ...(existingImage.originalUrl ? {} : { originalUrl: imageUrl }),
              originalFileName: existingImage.originalFileName || originalFileName,
              originalFormat: existingImage.originalFormat || originalFormat,
              originalWidth: existingImage.originalWidth || detected.width || null,
              originalHeight: existingImage.originalHeight || detected.height || null,
              shopifyMediaId: shopifyMediaId || existingImage.shopifyMediaId,
              ...(isFalselyCompleted || urlChanged
                ? { status: "PENDING" }
                : {}),
            },
          });
          existingImageByKey.set(shopifyImageId, imageRecord);
        }

        if (activeJobByImageId.has(imageRecord.id)) {
          continue;
        }

        const job = await tx.optimizationJob.create({
          data: {
            shopId: shopRecord.id,
            productId: productRecord.id,
            imageId: imageRecord.id,
            status: "PENDING",
            targetFormat,
            quality: settings.compressionQuality || 80,
            originalSizeBytes: imageRecord.originalSizeBytes || null,
          },
        });
        activeJobByImageId.set(imageRecord.id, job);
        latestJobByImageId.set(imageRecord.id, job);

        console.log(`[AUTO-OPTIMIZE] Optimization job created\nJob ID: ${job.id}`);
        createdCount++;
      }

      return createdCount;
    });

    if (jobsCreated === 0) {
      const usageAfter = await getMonthlyUsage(shop);
      if (usageAfter.remaining <= 0) {
        finishedCleanly = true;
        return { success: true, skipped: true, reason: "monthly_limit_reached", jobsCreated: 0 };
      }
    }

    // 7. Jobs are persisted in PostgreSQL for execution by the dedicated background worker
    if (jobsCreated > 0) {
      console.log(`[AUTO-OPTIMIZE] Persisted ${jobsCreated} durable job(s) in queue for worker execution (${shop})`);
    }

    finishedCleanly = true;
    return {
      success: true,
      jobsCreated,
    };
  } catch (err: unknown) {
    const safeError = err instanceof Error ? err.message : "WEBHOOK_PROCESSING_FAILED";
    console.error(`[AUTO-OPTIMIZE] Optimization failed\nError: ${safeError}`);
    return {
      success: false,
      error: safeError,
    };
  } finally {
    if (finishedCleanly) {
      productWebhookDeliveryStore.markCompleted(dedup.deliveryKey);
    } else {
      productWebhookDeliveryStore.releaseInFlight(dedup.deliveryKey);
    }
  }
}
