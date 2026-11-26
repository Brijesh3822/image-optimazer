import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { getStoreSettings } from "../services/settings.server";
import { triggerOptimizationQueue, getQueueStats } from "../services/queue.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";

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

    if (stats.pending > 0) {
      triggerOptimizationQueue(shopDomain);
    }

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

    return Response.json({ success: true, queueStats: stats, optimizationsMap });
  } catch {
    return Response.json(
      { success: false, code: "SHOPIFY_AUTH_ERROR", error: "Authentication failed." },
      { status: 401 }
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
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch (authErr: unknown) {
    const message = authErr instanceof Error ? authErr.message : "Shopify authentication expired or invalid.";
    console.error("[SyncProductsAPI] Auth failed:", message);
    return Response.json(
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

  const forceQueue = Boolean(body?.forceQueue ?? true);

  try {
    // 1. Get or create shop record and settings
    const shopRecord = await prisma.shop.upsert({
      where: { shopifyDomain: shopDomain },
      create: { shopifyDomain: shopDomain, installed: true },
      update: { installed: true },
      include: { settings: true },
    });

    const storeSettings = await getStoreSettings(shopDomain);
    const shouldQueue = forceQueue || Boolean(storeSettings.autoOptimize);

    // 2. Fetch all products with their media from Shopify Admin GraphQL
    let hasNextPage = true;
    let endCursor: string | null = null;
    let totalProductsSynced = 0;
    let totalImagesSynced = 0;
    let totalJobsQueued = 0;

    while (hasNextPage) {
      const response = await admin.graphql(
        `#graphql
          query getStoreProductsWithMedia($first: Int!, $after: String) {
            products(first: $first, after: $after) {
              pageInfo {
                hasNextPage
                endCursor
              }
              nodes {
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
                    id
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
          }
        `,
        {
          variables: {
            first: 25,
            after: endCursor,
          },
        }
      );

      interface MediaNodeItem {
        id: string;
        image?: {
          id?: string;
          url?: string;
          width?: number | null;
          height?: number | null;
          altText?: string | null;
        } | null;
      }
      interface ImageNodeItem {
        id: string;
        url: string;
        width?: number | null;
        height?: number | null;
        altText?: string | null;
      }
      interface ProductsGraphQLResponse {
        data?: {
          products?: {
            pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
            nodes?: Array<{
              id: string;
              title: string;
              handle?: string;
              status?: string;
              vendor?: string;
              productType?: string;
              media?: { nodes?: MediaNodeItem[] };
              images?: { nodes?: ImageNodeItem[] };
            }>;
          };
        };
      }
      const json = (await response.json()) as ProductsGraphQLResponse;
      const productsData = json?.data?.products;
      const productNodes = productsData?.nodes || [];

      for (const prod of productNodes) {
        totalProductsSynced++;

        // Map media images
        const mediaNodes = prod.media?.nodes || [];
        const imageNodes = prod.images?.nodes || [];

        // Build list of image candidates with both mediaId and imageId
        const detectedMap = new Map<string, {
          shopifyImageId: string;
          shopifyMediaId?: string;
          imageUrl: string;
          width?: number | null;
          height?: number | null;
          altText?: string | null;
        }>();

        // 1. Media nodes (contain the real MediaImage GID)
        for (const m of mediaNodes) {
          if (m.id && m.image?.url) {
            const imgId = m.image.id || m.id;
            detectedMap.set(imgId, {
              shopifyImageId: imgId,
              shopifyMediaId: m.id,
              imageUrl: m.image.url,
              width: m.image.width,
              height: m.image.height,
              altText: m.image.altText,
            });
          }
        }

        // 2. Fallback to product.images if not present in media
        for (const img of imageNodes) {
          if (img.id && img.url && !detectedMap.has(img.id)) {
            // Check if any media node matches this image's URL
            const matchedMedia = mediaNodes.find(
              (m: MediaNodeItem) => m.image?.url?.split("?")[0] === img.url?.split("?")[0]
            );
            detectedMap.set(img.id, {
              shopifyImageId: img.id,
              shopifyMediaId: matchedMedia?.id,
              imageUrl: img.url,
              width: img.width,
              height: img.height,
              altText: img.altText,
            });
          }
        }

        const imagesList = Array.from(detectedMap.values());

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

        // Upsert Image records and queue optimization jobs if needed
        for (const item of imagesList) {
          totalImagesSynced++;

          const existingImage = await prisma.image.findUnique({
            where: {
              shopId_shopifyImageId: {
                shopId: shopRecord.id,
                shopifyImageId: item.shopifyImageId,
              },
            },
          });

          let imageRecord;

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
          } else {
            imageRecord = await prisma.image.update({
              where: { id: existingImage.id },
              data: {
                shopifyMediaId: item.shopifyMediaId || existingImage.shopifyMediaId,
                originalUrl: item.imageUrl,
                originalWidth: item.width || existingImage.originalWidth,
                originalHeight: item.height || existingImage.originalHeight,
              },
            });
          }

          if (shouldQueue) {
            // Check if already truly optimized
            const isTrulyOptimized =
              imageRecord.status === "OPTIMIZED" &&
              imageRecord.optimizedUrl &&
              imageRecord.optimizedUrl !== imageRecord.originalUrl;

            if (!isTrulyOptimized) {
              // Check if active job exists
              const activeJob = await prisma.optimizationJob.findFirst({
                where: {
                  shopId: shopRecord.id,
                  imageId: imageRecord.id,
                  status: { in: ["PENDING", "PROCESSING"] },
                },
              });

              if (!activeJob) {
                const targetFormat = storeSettings.outputFormat === "avif" ? "avif" : "webp";

                await prisma.optimizationJob.create({
                  data: {
                    shopId: shopRecord.id,
                    productId: productRecord.id,
                    imageId: imageRecord.id,
                    status: "PENDING",
                    targetFormat,
                    quality: storeSettings.quality || 80,
                  },
                });

                // Reset image status to PENDING
                await prisma.image.update({
                  where: { id: imageRecord.id },
                  data: { status: "PENDING", optimizedUrl: null },
                });

                totalJobsQueued++;
              }
            }
          }
        }
      }

      hasNextPage = Boolean(productsData?.pageInfo?.hasNextPage);
      endCursor = productsData?.pageInfo?.endCursor || null;
    }

    // 3. Fetch all Shopify files (Content > Files) to include standalone media files
    try {
      let filesHasNextPage = true;
      let filesEndCursor: string | null = null;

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

      while (filesHasNextPage) {
        const filesResponse = await admin.graphql(
          `#graphql
            query getStoreFilesForSync($first: Int!, $after: String) {
              files(first: $first, after: $after) {
                pageInfo {
                  hasNextPage
                  endCursor
                }
                edges {
                  node {
                    id
                    createdAt
                    alt
                    fileStatus
                    ... on MediaImage {
                      image {
                        url
                        width
                        height
                      }
                      originalSource {
                        fileSize
                      }
                    }
                  }
                }
              }
            }
          `,
          {
            variables: {
              first: 50,
              after: filesEndCursor,
            },
          }
        );

        interface FilesGraphQLResponse {
          data?: {
            files?: {
              pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
              edges?: Array<{
                node?: {
                  id?: string;
                  image?: {
                    url?: string;
                    width?: number | null;
                    height?: number | null;
                  } | null;
                };
              }>;
            };
          };
        }
        const filesJson = (await filesResponse.json()) as FilesGraphQLResponse;
        const fileEdges = filesJson?.data?.files?.edges || [];

        for (const edge of fileEdges) {
          const node = edge?.node;
          if (!node || !node.id || !node.image?.url) continue;

          totalImagesSynced++;

          // Check if already in imageOptimization
          const existingOpt = await prisma.imageOptimization.findUnique({
            where: {
              shop_fileId: {
                shop: shopDomain,
                fileId: node.id,
              },
            },
          });

          const isAlreadyOptimized =
            existingOpt &&
            existingOpt.status === "COMPLETED" &&
            existingOpt.optimizedUrl &&
            existingOpt.optimizedUrl !== existingOpt.originalUrl;

          if (shouldQueue && !isAlreadyOptimized) {
            const existingImg = await prisma.image.upsert({
              where: {
                shopId_shopifyImageId: {
                  shopId: shopRecord.id,
                  shopifyImageId: node.id,
                },
              },
              create: {
                shopId: shopRecord.id,
                productId: storeFilesProduct.id,
                shopifyImageId: node.id,
                shopifyMediaId: node.id,
                originalUrl: node.image.url,
                originalWidth: node.image.width || null,
                originalHeight: node.image.height || null,
                status: "PENDING",
              },
              update: {
                originalUrl: node.image.url,
                shopifyMediaId: node.id,
              },
            });

            const activeJob = await prisma.optimizationJob.findFirst({
              where: {
                shopId: shopRecord.id,
                imageId: existingImg.id,
                status: { in: ["PENDING", "PROCESSING"] },
              },
            });

            if (!activeJob) {
              await prisma.optimizationJob.create({
                data: {
                  shopId: shopRecord.id,
                  productId: storeFilesProduct.id,
                  imageId: existingImg.id,
                  status: "PENDING",
                  targetFormat: storeSettings.outputFormat === "avif" ? "avif" : "webp",
                  quality: storeSettings.quality || 80,
                },
              });
              totalJobsQueued++;
            }
          }
        }

        filesHasNextPage = Boolean(filesJson?.data?.files?.pageInfo?.hasNextPage);
        filesEndCursor = filesJson?.data?.files?.pageInfo?.endCursor || null;
      }
    } catch (filesErr) {
      console.warn("[SyncProductsAPI] Files scan error (non-fatal):", filesErr);
    }

    if (totalJobsQueued > 0) {
      console.log(`[SyncProductsAPI] Queued ${totalJobsQueued} jobs. Triggering queue processing...`);
      triggerOptimizationQueue(shopDomain);
    }

    const updatedStats = await getQueueStats(shopDomain);

    return Response.json({
      success: true,
      message: `Successfully synced ${totalProductsSynced} products and ${totalImagesSynced} images. ${totalJobsQueued} optimization jobs queued.`,
      productsSynced: totalProductsSynced,
      imagesSynced: totalImagesSynced,
      jobsQueued: totalJobsQueued,
      queueStats: updatedStats,
    });
  } catch (err: unknown) {
    const rawError = err instanceof Error ? err.message : "Failed to synchronize store products.";
    console.error("[SyncProductsAPI] Sync failed:", rawError);
    return Response.json(
      { success: false, error: sanitizeErrorMessage(rawError, "Failed to synchronize store products.") },
      { status: 500 }
    );
  }
};
