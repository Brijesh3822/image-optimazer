import prisma from "../db.server";
import {
  optimizeImage,
  getImageMimeType,
  type TargetImageFormat,
  type OptimizeImageSuccessResult,
} from "./imageOptimizer.server";
import { getStoreSettings } from "./settings.server";
import { getActivePlanConfig, canUseFormat } from "./billing.server";
import {
  executeShopifyGraphQLWithRetry,
  fetchWithThrottling,
  sleepWithSignal,
} from "./shopifyRetry.server";
import { paginateShopifyConnection } from "../utils/shopifyPagination.server";
import { sanitizeErrorMessage } from "../utils/security.server";
import { ShopifyThrottledError } from "../utils/workerRetry.server";

// Concurrency lock set to prevent concurrent operations on the same file
const activeOptimizations = new Set<string>();

export interface OptimizeAndReplaceInput {
  admin: {
    graphql: (
      query: string,
      options?: { variables?: Record<string, unknown> }
    ) => Promise<Response>;
  };
  shop: string;
  fileId: string;
  imageUrl: string;
  fileName?: string;
  altText?: string | null;
  options?: {
    format?: TargetImageFormat;
    quality?: number;
    width?: number;
  };
}

export interface OptimizeAndReplaceSuccessResult {
  success: true;
  fileId: string;
  originalFileName: string;
  optimizedFileName: string;
  originalUrl: string;
  optimizedUrl: string;
  originalSize: number;
  optimizedSize: number;
  savedBytes: number;
  savedPercentage: number;
  originalWidth: number;
  originalHeight: number;
  optimizedWidth: number;
  optimizedHeight: number;
  originalFormat: string;
  optimizedFormat: string;
  status: "OPTIMIZED";
  shopifyStatus: string;
}

export interface OptimizeAndReplaceFailureResult {
  success: false;
  error: string;
  code?: string;
  requiredScope?: string;
  reason?: string;
  fileId?: string;
  originalSize?: number;
  optimizedSize?: number;
}

export type OptimizeAndReplaceResult =
  | OptimizeAndReplaceSuccessResult
  | OptimizeAndReplaceFailureResult;

interface StagedUploadTarget {
  url: string;
  resourceUrl: string;
  parameters: Array<{ name: string; value: string }>;
}

interface StagedUploadsCreateResponse {
  data?: {
    stagedUploadsCreate?: {
      stagedTargets?: StagedUploadTarget[];
      userErrors?: Array<{ field: string[]; message: string }>;
    };
  };
  errors?: Array<{ message: string }>;
}

interface FileUpdateResponse {
  data?: {
    fileUpdate?: {
      files?: Array<{
        id: string;
        fileStatus?: string;
        alt?: string;
        image?: {
          url?: string;
          width?: number;
          height?: number;
        };
      }>;
      userErrors?: Array<{ field: string[]; message: string }>;
    };
  };
  errors?: Array<{ message: string }>;
}

interface FileStatusQueryResponse {
  data?: {
    node?: {
      id?: string;
      __typename?: string;
      fileStatus?: string;
      alt?: string;
      image?: {
        url?: string;
        width?: number;
        height?: number;
      };
    } | null;
  };
  errors?: Array<{ message: string }>;
}

/**
 * Creates staged upload target on Shopify and uploads optimized image buffer.
 */
export async function performShopifyStagedUpload(
  admin: OptimizeAndReplaceInput["admin"],
  optimized: OptimizeImageSuccessResult,
  signal?: AbortSignal,
  shopDomain?: string
): Promise<string> {
  const mimeType = getImageMimeType(optimized.optimizedFormat);

  // 1. Request Staged Upload URL from Shopify Admin GraphQL with throttling retry
  const stagedJson = await executeShopifyGraphQLWithRetry<StagedUploadsCreateResponse>(
    () =>
      admin.graphql(
        `#graphql
          mutation stagedUploadsCreate($input: [StagedUploadInput!]!) {
            stagedUploadsCreate(input: $input) {
              stagedTargets {
                url
                resourceUrl
                parameters {
                  name
                  value
                }
              }
              userErrors {
                field
                message
              }
            }
          }
        `,
        {
          variables: {
            input: [
              {
                filename: optimized.optimizedFileName,
                mimeType,
                resource: "IMAGE",
                httpMethod: "POST",
              },
            ],
          },
        }
      ),
    { operation: "stagedUploadsCreate", shopDomain, signal }
  );

  if (stagedJson.errors && stagedJson.errors.length > 0) {
    throw new Error(
      `Shopify staged upload GraphQL error: ${stagedJson.errors.map((e) => e.message).join(", ")}`
    );
  }

  const userErrors = stagedJson.data?.stagedUploadsCreate?.userErrors;
  if (userErrors && userErrors.length > 0) {
    throw new Error(
      `Shopify staged upload rejected: ${userErrors.map((e) => e.message).join(", ")}`
    );
  }

  const target = stagedJson.data?.stagedUploadsCreate?.stagedTargets?.[0];
  if (!target || !target.url || !target.resourceUrl) {
    throw new Error("Shopify did not return a valid staged upload target.");
  }

  // 2. Upload file buffer to Shopify's staging storage with 429/5xx retry support
  const formData = new FormData();
  for (const param of target.parameters) {
    formData.append(param.name, param.value);
  }
  const uint8 = new Uint8Array(optimized.optimizedBuffer);
  const blob = new Blob([uint8], { type: mimeType });
  formData.append("file", blob, optimized.optimizedFileName);

  const uploadResponse = await fetchWithThrottling(
    target.url,
    {
      method: "POST",
      body: formData,
    },
    { operation: "stagedUploadBinaryPost", signal }
  );

  if (!uploadResponse.ok && uploadResponse.status !== 201) {
    throw new Error(
      `Failed to upload optimized image to Shopify storage (HTTP ${uploadResponse.status} ${uploadResponse.statusText})`
    );
  }

  return target.resourceUrl;
}

/**
 * Updates the existing Shopify File record with the new optimized source.
 */
export async function updateShopifyFile(
  admin: OptimizeAndReplaceInput["admin"],
  fileId: string,
  resourceUrl: string,
  altText?: string | null,
  signal?: AbortSignal,
  shopDomain?: string
): Promise<void> {
  const json = await executeShopifyGraphQLWithRetry<FileUpdateResponse>(
    () =>
      admin.graphql(
        `#graphql
          mutation fileUpdate($files: [FileUpdateInput!]!) {
            fileUpdate(files: $files) {
              files {
                id
                fileStatus
                alt
              }
              userErrors {
                field
                message
              }
            }
          }
        `,
        {
          variables: {
            files: [
              {
                id: fileId,
                originalSource: resourceUrl,
                ...(altText ? { alt: altText } : {}),
              },
            ],
          },
        }
      ),
    { operation: "fileUpdate", shopDomain, signal }
  );

  if (json.errors && json.errors.length > 0) {
    const rawMsg = json.errors.map((e) => e.message).join(", ");
    if (/write_files|access denied|access scope/i.test(rawMsg)) {
      throw new Error(
        "Missing 'write_files' access scope in Shopify. Please reload the app or grant permissions to allow updating Shopify files."
      );
    }
    throw new Error(`Shopify fileUpdate GraphQL error: ${rawMsg}`);
  }

  const userErrors = json.data?.fileUpdate?.userErrors;
  if (userErrors && userErrors.length > 0) {
    const rawMsg = userErrors.map((e) => e.message).join(", ");
    if (/write_files|access denied|access scope/i.test(rawMsg)) {
      throw new Error(
        "Missing 'write_files' access scope in Shopify. Please reload the app or grant permissions to allow updating Shopify files."
      );
    }
    throw new Error(`Shopify file update failed: ${rawMsg}`);
  }
}

/**
 * Polls the Shopify File node until status becomes READY or FAILED.
 */
export async function pollFileUntilReady(
  admin: OptimizeAndReplaceInput["admin"],
  fileId: string,
  maxAttempts = 30,
  intervalMs = 1000,
  signal?: AbortSignal,
  shopDomain?: string
): Promise<{ url: string; width: number; height: number; fileStatus: string }> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await sleepWithSignal(intervalMs, signal);

    const json = await executeShopifyGraphQLWithRetry<
      FileStatusQueryResponse & { errors?: Array<{ message: string }> }
    >(
      () =>
        admin.graphql(
          `#graphql
            query getShopifyFileStatus($id: ID!) {
              node(id: $id) {
                id
                __typename
                ... on MediaImage {
                  fileStatus
                  alt
                  image {
                    url
                    width
                    height
                  }
                }
              }
            }
          `,
          {
            variables: { id: fileId },
          }
        ),
      { operation: "getShopifyFileStatus", shopDomain, signal }
    );

    if (json.errors && json.errors.length > 0) {
      throw new Error(`Shopify file status GraphQL error: ${json.errors.map((e) => e.message).join(", ")}`);
    }
    const node = json.data?.node;

    if (!node) {
      throw new Error(`File with ID '${fileId}' was not found in Shopify.`);
    }

    const fileStatus = node.fileStatus?.toUpperCase() || "UNKNOWN";

    if (fileStatus === "READY") {
      return {
        url: node.image?.url || "",
        width: node.image?.width || 0,
        height: node.image?.height || 0,
        fileStatus: "READY",
      };
    }

    if (fileStatus === "FAILED") {
      throw new Error(
        "Shopify image processing failed during file update."
      );
    }
  }

  throw new Error("shopify_processing_timeout");
}

interface ProductMediaGraphQLNode {
  id: string;
  mediaContentType?: string;
  image?: {
    id: string;
    url: string;
  } | null;
}

interface ProductMediaGraphQLResponse {
  data?: {
    product?: {
      id: string;
      media?: {
        pageInfo?: {
          hasNextPage?: boolean;
          endCursor?: string | null;
        };
        nodes: ProductMediaGraphQLNode[];
      };
    };
  };
}

/**
 * Resolves the underlying MediaImage GID (gid://shopify/MediaImage/...) for a product image.
 * Matches by ProductImage GID, Media ID, or normalized CDN URL with cursor pagination.
 */
export async function resolveShopifyMediaId(
  admin: OptimizeAndReplaceInput["admin"],
  productId: string,
  shopifyImageId?: string | null,
  imageUrl?: string | null,
  signal?: AbortSignal,
  shopDomain?: string
): Promise<string | null> {
  if (!productId) return null;

  const normalizedProductId = productId.startsWith("gid://")
    ? productId
    : `gid://shopify/Product/${productId}`;

  const cleanInputUrl = imageUrl ? imageUrl.split("?")[0].toLowerCase() : "";
  const cleanImageId = shopifyImageId ? String(shopifyImageId).trim() : "";

  try {
    const paginated = await paginateShopifyConnection<ProductMediaGraphQLNode>({
      maxPages: 10,
      maxItems: 500,
      signal,
      fetchPage: async (cursor) => {
        const json = await executeShopifyGraphQLWithRetry<
          ProductMediaGraphQLResponse & { errors?: Array<{ message: string }> }
        >(
          () =>
            admin.graphql(
              `#graphql
                query getProductMediaForResolution($id: ID!, $after: String) {
                  product(id: $id) {
                    id
                    media(first: 50, after: $after) {
                      pageInfo {
                        hasNextPage
                        endCursor
                      }
                      nodes {
                        id
                        mediaContentType
                        ... on MediaImage {
                          id
                          image {
                            id
                            url
                          }
                        }
                      }
                    }
                  }
                }
              `,
              {
                variables: { id: normalizedProductId, after: cursor },
              }
            ),
          { operation: "getProductMediaForResolution", shopDomain, signal }
        );

        if (json.errors && json.errors.length > 0) {
          throw new Error(json.errors.map((e) => e.message).join(", "));
        }

        const media = json?.data?.product?.media;
        return {
          items: Array.isArray(media?.nodes) ? media.nodes : [],
          pageInfo: media?.pageInfo,
        };
      },
      stopWhen: (pageNodes) => {
        for (const node of pageNodes) {
          if (!node.id || (node.mediaContentType !== "IMAGE" && !node.image)) continue;
          if (cleanImageId && (node.image?.id === cleanImageId || node.id === cleanImageId)) {
            return true;
          }
          if (cleanInputUrl) {
            const nodeUrl = (node.image?.url || "").split("?")[0].toLowerCase();
            if (nodeUrl && (nodeUrl === cleanInputUrl || nodeUrl.endsWith(cleanInputUrl.split("/").pop() || ""))) {
              return true;
            }
          }
        }
        return false;
      },
    });

    const nodes = paginated.items;
    if (paginated.errorCode === "THROTTLED" || paginated.errorCode === "HTTP_429" || paginated.errorCode === "SHOP_COOLDOWN") {
      throw new ShopifyThrottledError(paginated.error || "Rate-limited resolving MediaImage ID.", {
        status: 429,
        retryAfterMs: paginated.retryAfterMs,
        code: paginated.errorCode,
      });
    }

    if (nodes.length === 0) {
      return null;
    }

    // 1. Try matching by image.id === shopifyImageId or node.id === shopifyImageId
    for (const node of nodes) {
      if (node.id && (node.mediaContentType === "IMAGE" || node.image)) {
        if (cleanImageId && (node.image?.id === cleanImageId || node.id === cleanImageId)) {
          return node.id;
        }
      }
    }

    // 2. Try matching by URL
    if (cleanInputUrl) {
      for (const node of nodes) {
        const nodeUrl = (node.image?.url || "").split("?")[0].toLowerCase();
        if (nodeUrl && (nodeUrl === cleanInputUrl || nodeUrl.endsWith(cleanInputUrl.split("/").pop() || ""))) {
          return node.id;
        }
      }
    }

    // 3. Fallback: if only one MediaImage node exists on the product, return it
    const imageNodes = nodes.filter(
      (n: ProductMediaGraphQLNode) => n.id && (n.mediaContentType === "IMAGE" || n.image)
    );
    if (imageNodes.length === 1 && imageNodes[0].id) {
      return imageNodes[0].id;
    }

    return null;
  } catch (err: unknown) {
    if (err instanceof ShopifyThrottledError) {
      throw err;
    }
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("[ShopifyFileOptimizer] Failed to resolve MediaImage ID:", msg);
    return null;
  }
}

export interface ScopeCheckResult {
  success: boolean;
  hasWriteFiles: boolean;
  hasReadFiles: boolean;
  scopes: string[];
  requiredScope?: string;
  reauthUrl?: string;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Queries the currently granted access scopes for the installed app via Admin GraphQL.
 */
export async function getGrantedShopifyScopes(
  admin: OptimizeAndReplaceInput["admin"],
  shopDomain?: string
): Promise<string[]> {
  try {
    const json = await executeShopifyGraphQLWithRetry<{
      data?: {
        currentAppInstallation?: {
          accessScopes?: Array<{ handle: string; description?: string }>;
        };
      };
      errors?: Array<{ message: string }>;
    }>(
      () =>
        admin.graphql(
          `#graphql
            query GetGrantedAccessScopes {
              currentAppInstallation {
                accessScopes {
                  handle
                  description
                }
              }
            }
          `
        ),
      {
        operation: "GetGrantedAccessScopes",
        shopDomain,
        maxInlineRetries: 2,
        inlineWaitCapMs: 2500,
      }
    );

    if (json.errors && json.errors.length > 0) {
      console.warn(
        "[ShopifyFileOptimizer] GraphQL error fetching currentAppInstallation accessScopes:",
        json.errors.map((e) => e.message).join(", ")
      );
      return [];
    }

    const scopes = json.data?.currentAppInstallation?.accessScopes || [];
    return scopes.map((s) => s.handle.toLowerCase());
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error(
      "[ShopifyFileOptimizer] Failed to query currentAppInstallation accessScopes:",
      msg
    );
    return [];
  }
}

/**
 * Shared Shopify Admin GraphQL mutation helper for updating file alt text with throttling retry.
 */
export async function updateShopifyFileAltText(
  admin: OptimizeAndReplaceInput["admin"],
  shopDomain: string,
  fileId: string,
  altText: string | null
): Promise<{ altText: string | null }> {
  const json = await executeShopifyGraphQLWithRetry<{
    data?: {
      fileUpdate?: {
        files?: Array<{ id?: string; alt?: string | null; fileStatus?: string }>;
        userErrors?: Array<{ message: string; field?: string[] }>;
      };
    };
    errors?: Array<{ message: string }>;
  }>(
    () =>
      admin.graphql(
        `#graphql
          mutation fileUpdateAltText($files: [FileUpdateInput!]!) {
            fileUpdate(files: $files) {
              files {
                id
                alt
                fileStatus
              }
              userErrors {
                field
                message
              }
            }
          }
        `,
        {
          variables: {
            files: [
              {
                id: fileId,
                alt: altText,
              },
            ],
          },
        }
      ),
    { operation: "fileUpdateAltText", shopDomain, maxInlineRetries: 2, inlineWaitCapMs: 3000 }
  );

  if (json.errors && json.errors.length > 0) {
    throw new Error(`Shopify GraphQL error: ${json.errors.map((e) => e.message).join(", ")}`);
  }

  const userErrors = json.data?.fileUpdate?.userErrors || [];
  if (userErrors.length > 0) {
    throw new Error(userErrors.map((e) => e.message).join(", "));
  }

  const updatedFile = json.data?.fileUpdate?.files?.[0];
  return { altText: updatedFile?.alt ?? altText };
}

/**
 * Comprehensive scope checker for Shopify file read/write permissions.
 * Verifies live store permissions and syncs session storage without destroying active sessions.
 */
export async function checkShopifyFileScopes(
  admin: OptimizeAndReplaceInput["admin"],
  shop: string,
  sessionScope?: string | null
): Promise<ScopeCheckResult> {
  console.log(`[ImageOptimizer] Checking scopes for shop: ${shop}`);

  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const reauthUrl = shop
    ? `https://${shop}/admin/oauth/install?client_id=${apiKey}`
    : `/auth/login`;

  try {
    let grantedScopes = await getGrantedShopifyScopes(admin, shop);

    // If GraphQL returned scopes, keep Prisma session in sync
    if (grantedScopes.length > 0) {
      if (sessionScope && !sessionScope.includes("write_files") && grantedScopes.includes("write_files")) {
        try {
          await prisma.session.updateMany({
            where: { shop },
            data: { scope: grantedScopes.join(",") },
          });
          console.log(`[ImageOptimizer] Updated session scopes in database for ${shop}`);
        } catch (dbErr) {
          console.warn("[ImageOptimizer] Could not update session scope in DB:", dbErr);
        }
      }
    } else if (sessionScope) {
      // Fallback to session.scope if GraphQL query was empty
      grantedScopes = sessionScope.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    }

    const hasWriteFiles = grantedScopes.includes("write_files");
    const hasReadFiles = grantedScopes.includes("read_files");

    console.log(`[ImageOptimizer] write_files: ${hasWriteFiles}, read_files: ${hasReadFiles}`);

    return {
      success: true,
      hasWriteFiles,
      hasReadFiles,
      scopes: grantedScopes,
      ...(!hasWriteFiles
        ? {
            requiredScope: "write_files",
            reauthUrl,
          }
        : {}),
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Failed to check Shopify scopes.";
    console.error("[ImageOptimizer] Error checking scopes:", errorMsg);
    return {
      success: false,
      hasWriteFiles: false,
      hasReadFiles: false,
      scopes: [],
      error: {
        code: "SHOPIFY_API_ERROR",
        message: errorMsg,
      },
      reauthUrl,
    };
  }
}

/**
 * Checks whether a specific scope (e.g. "write_files") is granted to the app installation.
 */
export async function hasShopifyScope(
  admin: OptimizeAndReplaceInput["admin"],
  requiredScope: string
): Promise<boolean> {
  const granted = await getGrantedShopifyScopes(admin);
  return granted.includes(requiredScope.toLowerCase());
}

/**
 * Main Orchestrator: Optimizes image, stage-uploads to Shopify, updates existing file,
 * waits for READY, verifies, and records to Prisma.
 */
export async function optimizeAndReplaceShopifyFile(
  input: OptimizeAndReplaceInput
): Promise<OptimizeAndReplaceResult> {
  const { admin, shop, fileId, imageUrl, fileName, altText, options } = input;

  console.log(`[ImageOptimizer] Loading file: ${fileId}`);

  if (!fileId || !fileId.startsWith("gid://shopify/")) {
    return {
      success: false,
      error: "Invalid Shopify File ID.",
    };
  }

  if (!imageUrl) {
    return {
      success: false,
      error: "Missing image URL.",
    };
  }

  // Pre-check: Verify granted scopes from currentAppInstallation before attempting mutation
  const scopeResult = await checkShopifyFileScopes(admin, shop);
  if (!scopeResult.hasWriteFiles) {
    console.warn(
      `[ImageOptimizer] App installation lacks 'write_files' scope in currentAppInstallation.`
    );
    return {
      success: false,
      code: "MISSING_WRITE_FILES_SCOPE",
      requiredScope: "write_files",
      error: "The app needs the 'write_files' permission to update your Shopify files. Please grant permission in your store.",
      reason: "missing_scope",
      fileId,
    };
  }

  const lockKey = `${shop}:${fileId}`;
  if (activeOptimizations.has(lockKey)) {
    return {
      success: false,
      error: "This file is already currently being optimized. Please wait for the current operation to finish.",
    };
  }

  activeOptimizations.add(lockKey);

  try {
    // 1. Optimize image using store settings, active plan limits & optimizer engine
    const [storeSettings, planConfig] = await Promise.all([
      getStoreSettings(shop),
      getActivePlanConfig(shop),
    ]);
    const targetFormat = (options?.format || storeSettings.outputFormat || "webp") as TargetImageFormat;
    const targetQuality = options?.quality ?? storeSettings.quality ?? 80;

    if (targetFormat === "avif") {
      const avifAllowed = await canUseFormat(shop, "avif");
      if (!avifAllowed) {
        return {
          success: false,
          code: "PLAN_UPGRADE_REQUIRED",
          reason: "plan_upgrade_required",
          error: "AVIF compression is available on the Pro and Growth plans. Please upgrade your plan to use AVIF format.",
          fileId,
        };
      }
    }

    const configuredWidth =
      options?.width !== undefined
        ? options.width
        : !storeSettings.preserveDimensions
          ? storeSettings.maxWidth ?? undefined
          : undefined;

    const targetWidth =
      configuredWidth !== undefined
        ? Math.min(planConfig.maxDimensions, Math.max(1, configuredWidth))
        : undefined;

    console.log(
      `[ImageOptimizer] Using settings for ${shop}: format=${targetFormat}, quality=${targetQuality}, targetWidth=${targetWidth ?? "original"}`
    );
    console.log(`[ImageOptimizer] Downloading original: ${imageUrl}`);
    const optResult = await optimizeImage({
      imageUrl,
      fileName: fileName || "image",
      options: {
        format: targetFormat,
        quality: targetQuality,
        width: targetWidth,
        maxFileSizeBytes: planConfig.maxFileSize,
        maxDimensions: planConfig.maxDimensions,
      },
    });

    if (!optResult.success) {
      console.warn(`[ImageOptimizer] Image optimization skipped/failed: ${optResult.error}`);
      const isLarger = optResult.reason === "optimized_image_larger" || optResult.error === "Optimized image is larger than the original image.";
      const isAnimated = optResult.reason === "animated_image";
      const isSkipped = isLarger || isAnimated;

      if (isSkipped) {
        const skipMessage = isAnimated
          ? optResult.error
          : "Optimized file is not smaller than the original.";
        try {
          await prisma.imageOptimization.upsert({
            where: { shop_fileId: { shop, fileId } },
            create: {
              shop,
              fileId,
              originalFileName: fileName,
              originalUrl: imageUrl,
              originalSize: optResult.originalSize || 0,
              optimizedSize: optResult.optimizedSize || optResult.originalSize || 0,
              savedBytes: 0,
              savedPercentage: 0,
              originalFormat: optResult.originalFormat,
              status: "SKIPPED",
              errorMessage: skipMessage,
            },
            update: {
              originalSize: optResult.originalSize || 0,
              optimizedSize: optResult.optimizedSize || optResult.originalSize || 0,
              savedBytes: 0,
              savedPercentage: 0,
              status: "SKIPPED",
              errorMessage: skipMessage,
            },
          });
        } catch (dbErr) {
          console.error(`[ImageOptimizer] Failed to record skipped status for ${fileId}:`, dbErr);
        }
      }

      if (!isSkipped) {
        try {
          await prisma.imageOptimization.upsert({
            where: { shop_fileId: { shop, fileId } },
            create: {
              shop,
              fileId,
              originalFileName: fileName,
              originalUrl: imageUrl,
              originalSize: optResult.originalSize || 0,
              optimizedSize: 0,
              savedBytes: 0,
              savedPercentage: 0,
              status: "FAILED",
              errorMessage: optResult.error || "Optimization failed.",
            },
            update: {
              status: "FAILED",
              errorMessage: optResult.error || "Optimization failed.",
            },
          });
        } catch (dbErr) {
          console.error(`[ImageOptimizer] Failed to record failure for ${fileId}:`, dbErr);
        }
      }

      return {
        success: false,
        error: isLarger
          ? "Optimization skipped: The optimized image was not smaller than the original."
          : optResult.error,
        code: isSkipped ? "OPTIMIZATION_SKIPPED" : "OPTIMIZATION_FAILED",
        reason: optResult.reason || (isLarger ? "optimized_image_larger" : "optimization_failed"),
        originalSize: optResult.originalSize,
        optimizedSize: optResult.optimizedSize,
        fileId,
      };
    }

    console.log(
      `[ImageOptimizer] Original size: ${optResult.originalSize} bytes, Optimized size: ${optResult.optimizedSize} bytes (Saved ${optResult.savedPercentage}%)`
    );

    // 2. Stage-upload the optimized Buffer to Shopify
    console.log(`[ImageOptimizer] Uploading optimized file to Shopify staged target...`);
    let resourceUrl: string;
    try {
      resourceUrl = await performShopifyStagedUpload(admin, optResult, undefined, shop);
    } catch (uploadErr: unknown) {
      const rawUploadMsg = uploadErr instanceof Error ? uploadErr.message : "Staged upload failed";
      const safeUploadMsg = sanitizeErrorMessage(rawUploadMsg, "Staged upload to Shopify failed.");
      console.error(`[ImageOptimizer] Staged upload error for ${fileId}:`, rawUploadMsg);
      await prisma.imageOptimization.upsert({
        where: { shop_fileId: { shop, fileId } },
        create: {
          shop,
          fileId,
          originalFileName: fileName,
          originalUrl: imageUrl,
          originalSize: optResult.originalSize || 0,
          optimizedSize: 0,
          savedBytes: 0,
          savedPercentage: 0,
          status: "FAILED",
          errorMessage: safeUploadMsg,
        },
        update: {
          status: "FAILED",
          errorMessage: safeUploadMsg,
        },
      }).catch(() => {});

      return {
        success: false,
        error: safeUploadMsg,
        reason: "staged_upload_failed",
      };
    }

    // 3. Update existing Shopify file with originalSource
    console.log(`[ImageOptimizer] Updating Shopify file ${fileId} via fileUpdate mutation...`);
    try {
      await updateShopifyFile(admin, fileId, resourceUrl, altText, undefined, shop);
    } catch (updateErr: unknown) {
      const rawUpdateMsg = updateErr instanceof Error ? updateErr.message : "File update failed";
      const safeUpdateMsg = sanitizeErrorMessage(rawUpdateMsg, "Shopify file update failed.");
      console.error(`[ImageOptimizer] fileUpdate error for ${fileId}:`, rawUpdateMsg);
      await prisma.imageOptimization.upsert({
        where: { shop_fileId: { shop, fileId } },
        create: {
          shop,
          fileId,
          originalFileName: fileName,
          originalUrl: imageUrl,
          originalSize: optResult.originalSize || 0,
          optimizedSize: 0,
          savedBytes: 0,
          savedPercentage: 0,
          status: "FAILED",
          errorMessage: safeUpdateMsg,
        },
        update: {
          status: "FAILED",
          errorMessage: safeUpdateMsg,
        },
      }).catch(() => {});

      return {
        success: false,
        error: safeUpdateMsg,
        reason: "file_update_failed",
      };
    }

    // 4. Poll Shopify until READY status
    console.log(`[ImageOptimizer] Polling Shopify file status until READY...`);
    let verifiedNode: { url: string; width: number; height: number; fileStatus: string };
    try {
      verifiedNode = await pollFileUntilReady(admin, fileId, 30, 1000, undefined, shop);
    } catch (pollErr: unknown) {
      const rawPollMsg = pollErr instanceof Error ? pollErr.message : "Shopify processing failed";
      const safePollMsg = sanitizeErrorMessage(rawPollMsg, "Shopify file processing failed.");
      console.error(`[ImageOptimizer] Processing error for ${fileId}:`, rawPollMsg);
      await prisma.imageOptimization.upsert({
        where: { shop_fileId: { shop, fileId } },
        create: {
          shop,
          fileId,
          originalFileName: fileName,
          originalUrl: imageUrl,
          originalSize: optResult.originalSize || 0,
          optimizedSize: 0,
          savedBytes: 0,
          savedPercentage: 0,
          status: "FAILED",
          errorMessage: safePollMsg,
        },
        update: {
          status: "FAILED",
          errorMessage: safePollMsg,
        },
      }).catch(() => {});

      if (rawPollMsg === "shopify_processing_timeout") {
        return {
          success: false,
          error: "Shopify image processing timed out. The file may still be processing in the background.",
          reason: "shopify_processing_timeout",
        };
      }
      return {
        success: false,
        error: safePollMsg,
        reason: "shopify_processing_failed",
      };
    }

    const verifiedUrl = verifiedNode.url || resourceUrl;

    // 5. Store optimization record in Prisma
    try {
      await prisma.imageOptimization.upsert({
        where: {
          shop_fileId: {
            shop,
            fileId,
          },
        },
        create: {
          shop,
          fileId,
          originalFileName: optResult.originalFileName,
          optimizedFileName: optResult.optimizedFileName,
          originalUrl: imageUrl,
          optimizedUrl: verifiedUrl,
          originalSize: optResult.originalSize,
          optimizedSize: optResult.optimizedSize,
          savedBytes: optResult.savedBytes,
          savedPercentage: optResult.savedPercentage,
          originalFormat: optResult.originalFormat,
          optimizedFormat: optResult.optimizedFormat,
          originalWidth: optResult.originalWidth,
          originalHeight: optResult.originalHeight,
          optimizedWidth: verifiedNode.width || optResult.optimizedWidth,
          optimizedHeight: verifiedNode.height || optResult.optimizedHeight,
          status: "COMPLETED",
          errorMessage: null,
        },
        update: {
          originalFileName: optResult.originalFileName,
          optimizedFileName: optResult.optimizedFileName,
          optimizedUrl: verifiedUrl,
          originalSize: optResult.originalSize,
          optimizedSize: optResult.optimizedSize,
          savedBytes: optResult.savedBytes,
          savedPercentage: optResult.savedPercentage,
          originalFormat: optResult.originalFormat,
          optimizedFormat: optResult.optimizedFormat,
          originalWidth: optResult.originalWidth,
          originalHeight: optResult.originalHeight,
          optimizedWidth: verifiedNode.width || optResult.optimizedWidth,
          optimizedHeight: verifiedNode.height || optResult.optimizedHeight,
          status: "COMPLETED",
          errorMessage: null,
        },
      });
      console.log(`[ImageOptimizer] Recorded optimization to database for ${fileId}`);
    } catch (dbErr: unknown) {
      const dbErrMsg = dbErr instanceof Error ? dbErr.message : "DB error";
      console.error(`[ImageOptimizer] Prisma record saving failed for ${fileId}:`, dbErrMsg);
    }

    console.log(`[ImageOptimizer] Optimization completed successfully for file: ${fileId}`);

    return {
      success: true,
      fileId,
      originalFileName: optResult.originalFileName,
      optimizedFileName: optResult.optimizedFileName,
      originalUrl: imageUrl,
      optimizedUrl: verifiedUrl,
      originalSize: optResult.originalSize,
      optimizedSize: optResult.optimizedSize,
      savedBytes: optResult.savedBytes,
      savedPercentage: optResult.savedPercentage,
      originalWidth: optResult.originalWidth,
      originalHeight: optResult.originalHeight,
      optimizedWidth: verifiedNode.width || optResult.optimizedWidth,
      optimizedHeight: verifiedNode.height || optResult.optimizedHeight,
      originalFormat: optResult.originalFormat,
      optimizedFormat: optResult.optimizedFormat,
      status: "OPTIMIZED",
      shopifyStatus: "OPTIMIZED",
    };
  } finally {
    activeOptimizations.delete(lockKey);
  }
}
