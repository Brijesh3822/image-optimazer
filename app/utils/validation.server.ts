import type { TargetImageFormat } from "../services/imageOptimizer.server";

export const VALID_TARGET_FORMATS: readonly TargetImageFormat[] = [
  "webp",
  "jpeg",
  "png",
  "avif",
  "original",
] as const;

export interface ParsedOptimizationParams {
  valid: true;
  format?: TargetImageFormat;
  quality?: number;
  width?: number;
}

export interface InvalidOptimizationParams {
  valid: false;
  error: string;
}

/**
 * Validates and clamps user-supplied optimization parameters (format, quality, width)
 * consistently across single-file preview, single-file replace, and bulk endpoints.
 *
 * - Unknown/invalid formats are rejected.
 * - Non-finite / non-numeric quality is rejected; finite numeric quality is clamped to 1..100.
 * - Non-finite / non-positive width (<= 0) is rejected; finite positive width is clamped to 1..maxAllowedWidth.
 */
export function parseAndValidateOptimizationParams(
  input: {
    format?: unknown;
    quality?: unknown;
    width?: unknown;
  },
  options?: {
    maxAllowedWidth?: number;
    defaultFormat?: TargetImageFormat;
  }
): ParsedOptimizationParams | InvalidOptimizationParams {
  const maxWidthCeiling = Math.min(10000, Math.max(1, options?.maxAllowedWidth ?? 10000));

  let parsedFormat: TargetImageFormat | undefined = options?.defaultFormat;
  if (input.format !== undefined && input.format !== null && input.format !== "") {
    if (typeof input.format !== "string") {
      return { valid: false, error: "Invalid parameter 'format': must be a string." };
    }
    const normalizedFormat = input.format.toLowerCase().trim();
    if (!VALID_TARGET_FORMATS.includes(normalizedFormat as TargetImageFormat)) {
      return {
        valid: false,
        error: `Unsupported output format '${normalizedFormat}'. Allowed formats: ${VALID_TARGET_FORMATS.join(", ")}.`,
      };
    }
    parsedFormat = normalizedFormat as TargetImageFormat;
  }

  let parsedQuality: number | undefined;
  if (input.quality !== undefined && input.quality !== null && input.quality !== "") {
    const numQuality = Number(input.quality);
    if (!Number.isFinite(numQuality)) {
      return { valid: false, error: "Invalid parameter 'quality': must be a finite number." };
    }
    parsedQuality = Math.min(100, Math.max(1, Math.round(numQuality)));
  }

  let parsedWidth: number | undefined;
  if (input.width !== undefined && input.width !== null && input.width !== "") {
    const numWidth = Number(input.width);
    if (!Number.isFinite(numWidth) || numWidth <= 0) {
      return { valid: false, error: "Invalid parameter 'width': must be a positive number." };
    }
    parsedWidth = Math.min(maxWidthCeiling, Math.max(1, Math.round(numWidth)));
  }

  return {
    valid: true,
    format: parsedFormat,
    quality: parsedQuality,
    width: parsedWidth,
  };
}

/**
 * Resolves the canonical `ImageOptimization.fileId` key consistently across
 * COMPLETED, SKIPPED, and FAILED optimization outcomes (preferring MediaImage GID).
 */
export function resolveCanonicalImageOptimizationFileId(image: {
  shopifyImageId: string;
  shopifyMediaId?: string | null;
}): string {
  if (image.shopifyMediaId && image.shopifyMediaId.startsWith("gid://shopify/MediaImage/")) {
    return image.shopifyMediaId;
  }
  if (
    image.shopifyMediaId &&
    image.shopifyMediaId.startsWith("gid://shopify/") &&
    !image.shopifyMediaId.includes("ProductImage")
  ) {
    return image.shopifyMediaId;
  }
  return image.shopifyImageId;
}
