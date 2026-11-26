import prisma from "../db.server";
import { triggerOptimizationQueue } from "./queue.server";
import { unauthenticated } from "../shopify.server";
import { canUseAutomaticOptimization, getMonthlyUsage } from "./billing.server";
import path from "node:path";

export interface ProductWebhookInput {
  shop: string;
  topic: string;
  payload: Record<string, unknown>;
  admin?: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> };
  session?: unknown;
}

export interface ProductWebhookResult {
  success: boolean;
  skipped?: boolean;
  reason?: string;
  jobsCreated?: number;
  error?: string;
}

interface DetectedMediaImage {
  shopifyImageId: string;
  shopifyMediaId?: string | null;
  imageUrl: string;
  width?: number | null;
  height?: number | null;
  altText?: string | null;
}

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
 * Queries Shopify Admin GraphQL for current product media and images when payload data is incomplete.
 */
async function fetchProductMediaFromAdmin(
  adminClient: { graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response> },
  shopifyProductId: string
): Promise<DetectedMediaImage[]> {
  const imagesMap = new Map<string, DetectedMediaImage>();

  try {
    const response = await adminClient.graphql(
      `#graphql
      query getProductMediaAndImages($id: ID!) {
        product(id: $id) {
          id
          title
          handle
          status
          vendor
          productType
          images(first: 50) {
            nodes {
              id
              url
              width
              height
              altText
            }
          }
          media(first: 50) {
            nodes {
              ... on MediaImage {
                id
                image {
                  id
                  url
                  width
                  height
                  altText
                }
              }
            }
          }
        }
      }
      `,
      {
        variables: { id: shopifyProductId },
      }
    );

    interface ProductMediaGraphQLResponse {
      data?: {
        product?: {
          images?: {
            nodes?: Array<{
              id: string;
              url: string;
              width?: number | null;
              height?: number | null;
              altText?: string | null;
            }>;
          };
          media?: {
            nodes?: Array<{
              id: string;
              image?: {
                id?: string;
                url?: string;
                width?: number | null;
                height?: number | null;
                altText?: string | null;
              };
            }>;
          };
        };
      };
    }
    const json = (await response.json()) as ProductMediaGraphQLResponse;
    const product = json.data?.product;
    if (!product) return [];

    // Parse product.images
    if (product.images?.nodes) {
      for (const node of product.images.nodes) {
        if (node.id && node.url) {
          imagesMap.set(node.id, {
            shopifyImageId: node.id,
            imageUrl: node.url,
            width: node.width,
            height: node.height,
            altText: node.altText,
          });
        }
      }
    }

    // Parse product.media
    if (product.media?.nodes) {
      for (const node of product.media.nodes) {
        if (node.id && node.image?.url) {
          const imgId = node.image.id || node.id;
          if (!imagesMap.has(imgId)) {
            imagesMap.set(imgId, {
              shopifyImageId: imgId,
              shopifyMediaId: node.id,
              imageUrl: node.image.url,
              width: node.image.width,
              height: node.image.height,
              altText: node.image.altText,
            });
          }
        }
      }
    }
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Admin GraphQL fetch error";
    console.warn(`[AUTO-OPTIMIZE] Admin GraphQL fetch for ${shopifyProductId} skipped/failed:`, errMsg);
  }

  return Array.from(imagesMap.values());
}

/**
 * Handles incoming Shopify product webhooks (products/create, products/update).
 * Idempotent, safe against duplicates, and respects ShopSettings.autoOptimize.
 */
export async function handleProductWebhook(input: ProductWebhookInput): Promise<ProductWebhookResult> {
  const { shop, payload, admin } = input;

  if (!shop || typeof shop !== "string") {
    console.warn("[AUTO-OPTIMIZE] Invalid webhook: missing shop domain");
    return { success: false, reason: "INVALID_SHOP" };
  }

  if (!payload || typeof payload !== "object") {
    console.warn(`[AUTO-OPTIMIZE] Invalid webhook payload for shop: ${shop}`);
    return { success: false, reason: "INVALID_WEBHOOK_PAYLOAD" };
  }

  try {
    // 1. Identify Shopify store in database
    const shopRecord = await prisma.shop.upsert({
      where: { shopifyDomain: shop },
      create: {
        shopifyDomain: shop,
        installed: true,
      },
      update: {
        installed: true,
      },
      include: {
        settings: true,
      },
    });

    if (!shopRecord) {
      console.warn(`[AUTO-OPTIMIZE] Shop record could not be resolved for: ${shop}`);
      return { success: false, reason: "UNKNOWN_SHOP" };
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
      return { success: false, reason: "MISSING_PRODUCT_ID" };
    }

    const shopifyProductId = rawProductId.startsWith("gid://")
      ? rawProductId
      : `gid://shopify/Product/${rawProductId}`;

    console.log(`[AUTO-OPTIMIZE] Product detected\nProduct ID: ${shopifyProductId}`);

    // 4. Extract images from payload
    let detectedImages = extractImagesFromPayload(payload);

    // Enrich with shopifyMediaId from Admin GraphQL if missing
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
        const adminImages = await fetchProductMediaFromAdmin(activeAdmin, shopifyProductId);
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

    // 5. Check Plan Permission and Usage Limits for Automatic Optimization
    const isAutoAllowed = await canUseAutomaticOptimization(shop);
    if (!isAutoAllowed) {
      console.log(`[BILLING] Automatic optimization skipped for ${shop}: Feature not included in current plan.`);
      return { success: true, skipped: true, reason: "auto_optimize_plan_restricted", jobsCreated: 0 };
    }

    const usage = await getMonthlyUsage(shop);
    if (usage.remaining <= 0) {
      console.log(`[BILLING] Automatic optimization skipped for ${shop}: Monthly limit reached (${usage.used}/${usage.limit}).`);
      return { success: true, skipped: true, reason: "monthly_limit_reached", jobsCreated: 0 };
    }

    // 6. Synchronize Images and create OptimizationJobs (up to remaining limit)
    let jobsCreated = 0;

    for (const detected of detectedImages) {
      if (jobsCreated >= usage.remaining) {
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

      // Check if image already exists in database
      const existingImage = await prisma.image.findUnique({
        where: {
          shopId_shopifyImageId: {
            shopId: shopRecord.id,
            shopifyImageId,
          },
        },
      });

      let imageRecord;

      if (!existingImage) {
        console.log(`[AUTO-OPTIMIZE] Active job exists: no`);
        // Create new local Image record
        imageRecord = await prisma.image.create({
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
      } else {
        // Image already exists in database: check if source URL changed
        const urlChanged = existingImage.originalUrl !== imageUrl;

        if (!urlChanged) {
          // 1. Check if an active job (PENDING or PROCESSING) already exists for this image
          const existingActiveJob = await prisma.optimizationJob.findFirst({
            where: {
              shopId: shopRecord.id,
              imageId: existingImage.id,
              status: { in: ["PENDING", "PROCESSING"] },
            },
          });

          console.log(`[AUTO-OPTIMIZE] Active job exists: ${existingActiveJob ? "yes" : "no"}`);

          if (existingActiveJob) {
            console.log(
              `[AUTO-OPTIMIZE] Duplicate job skipped: Active job (${existingActiveJob.status}) already exists for ${shopifyImageId}`
            );
            continue;
          }

          // 2. If already processed/optimized or job exists and URL unchanged, check if it was falsely completed
          const existingJob = await prisma.optimizationJob.findFirst({
            where: {
              shopId: shopRecord.id,
              imageId: existingImage.id,
            },
            orderBy: { createdAt: "desc" },
          });

          // Check if this was a false completed record from previous bug:
          // where status was OPTIMIZED but optimizedUrl was identical to originalUrl
          const isFalselyCompleted =
            existingImage.status === "OPTIMIZED" &&
            Boolean(existingImage.optimizedUrl) &&
            existingImage.optimizedUrl === existingImage.originalUrl;

          if (!isFalselyCompleted && (existingJob || existingImage.status === "OPTIMIZED" || existingImage.status === "FAILED")) {
            console.log(
              `[AUTO-OPTIMIZE] Duplicate job skipped: Image ${shopifyImageId} already exists with status ${existingImage.status}`
            );
            continue;
          }

          if (isFalselyCompleted) {
            console.log(
              `[AUTO-OPTIMIZE] Image ${shopifyImageId} was previously falsely completed (URL unchanged). Re-queuing for real optimization.`
            );
          }
        }

        // Image source URL changed or was falsely completed: update record and reset to PENDING
        imageRecord = await prisma.image.update({
          where: { id: existingImage.id },
          data: {
            originalUrl: imageUrl,
            originalFileName: originalFileName || existingImage.originalFileName,
            originalFormat: originalFormat || existingImage.originalFormat,
            originalWidth: detected.width || existingImage.originalWidth,
            originalHeight: detected.height || existingImage.originalHeight,
            shopifyMediaId: shopifyMediaId || existingImage.shopifyMediaId,
            status: "PENDING",
            optimizedUrl: null,
          },
        });
      }

      console.log(`[AUTO-OPTIMIZE] Local image created/found`);

      // Final check before job creation to avoid duplicate active jobs
      const existingActiveJob = await prisma.optimizationJob.findFirst({
        where: {
          shopId: shopRecord.id,
          imageId: imageRecord.id,
          status: { in: ["PENDING", "PROCESSING"] },
        },
      });

      if (existingActiveJob) {
        console.log(
          `[AUTO-OPTIMIZE] Duplicate job skipped: Active job (${existingActiveJob.status}) already exists for ${shopifyImageId}`
        );
        continue;
      }

      // Create OptimizationJob with status PENDING
      const targetFormat = settings.enableAvif ? "avif" : settings.enableWebP ? "webp" : "original";

      const job = await prisma.optimizationJob.create({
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

      console.log(`[AUTO-OPTIMIZE] Optimization job created\nJob ID: ${job.id}`);
      jobsCreated++;
    }

    // 7. Trigger the existing optimization queue in background
    if (jobsCreated > 0) {
      console.log(`[AUTO-OPTIMIZE] Queue processor triggered`);
      triggerOptimizationQueue(shop);
    }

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
  }
}
