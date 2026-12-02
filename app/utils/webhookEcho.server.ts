import path from "node:path";

/**
 * Strips query parameters and lowercases URL for CDN version-tolerant URL comparison.
 */
export function normalizeCdnUrlBase(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== "string") return "";
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.origin}${parsed.pathname}`.toLowerCase();
  } catch {
    return rawUrl.split("?")[0].toLowerCase();
  }
}

/**
 * Detects whether an incoming webhook/sync image URL belongs to an asset that this app
 * already optimized (preventing webhook echo loops after `fileUpdate` alters CDN URLs).
 */
export function shouldSkipWebhookImageUpdate(
  existingImage: {
    status?: string | null;
    originalUrl?: string | null;
    optimizedUrl?: string | null;
    optimizedFileName?: string | null;
    shopifyMediaId?: string | null;
    lastError?: string | null;
  },
  incomingUrl: string,
  incomingMediaId?: string | null
): { skip: boolean; reason?: string } {
  const normIncoming = normalizeCdnUrlBase(incomingUrl);
  const normOriginal = normalizeCdnUrlBase(existingImage.originalUrl);
  const normOptimized = normalizeCdnUrlBase(existingImage.optimizedUrl);

  // 0. Explicit SKIPPED state (larger or animated) on unchanged asset
  if (
    (existingImage.status === "SKIPPED" ||
      (existingImage.status === "OPTIMIZED" && !existingImage.optimizedUrl && Boolean(existingImage.lastError))) &&
    normOriginal &&
    normIncoming === normOriginal
  ) {
    return { skip: true, reason: "already_skipped_same_asset" };
  }

  // 1. Incoming URL matches stored optimizedUrl (ignoring Shopify `?v=...` cache-busters)
  if (normOptimized && normIncoming === normOptimized) {
    return { skip: true, reason: "matches_optimized_url" };
  }

  // 2. Incoming URL basename matches stored optimizedFileName on an already OPTIMIZED record
  //    (e.g., Shopify re-hosted optimized `.webp` / `.avif` under updated CDN path/version)
  if (existingImage.status === "OPTIMIZED" && existingImage.optimizedFileName) {
    const incomingBase = path.basename(normIncoming);
    if (incomingBase && incomingBase === existingImage.optimizedFileName.toLowerCase()) {
      return { skip: true, reason: "matches_optimized_filename" };
    }
  }

  // 3. Same MediaImage GID was already optimized and CDN asset URL reflects optimized state or unchanged asset
  if (
    existingImage.status === "OPTIMIZED" &&
    existingImage.shopifyMediaId &&
    incomingMediaId &&
    existingImage.shopifyMediaId === incomingMediaId &&
    existingImage.optimizedUrl
  ) {
    return { skip: true, reason: "already_optimized_same_media_id" };
  }

  // 4. URL matches originalUrl and record already finished optimization (non-false completion)
  const isFalselyCompleted =
    existingImage.status === "OPTIMIZED" &&
    Boolean(existingImage.optimizedUrl) &&
    existingImage.optimizedUrl === existingImage.originalUrl;

  if (!isFalselyCompleted && normOriginal && normIncoming === normOriginal && existingImage.status === "OPTIMIZED") {
    return { skip: true, reason: "matches_original_already_optimized" };
  }

  return { skip: false };
}
