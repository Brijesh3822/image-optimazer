import sharp, { type Metadata } from "sharp";
import path from "node:path";
import {
  validateSafeDownloadUrl,
  validateImageDimensions,
} from "../utils/security.server";

export const SUPPORTED_FORMATS = ["jpeg", "jpg", "png", "webp", "avif"] as const;
export type SupportedImageFormat = (typeof SUPPORTED_FORMATS)[number];
export type TargetImageFormat = "webp" | "jpeg" | "png" | "avif" | "original";

export interface OptimizerConfig {
  defaultFormat: TargetImageFormat;
  defaultQuality: number;
  downloadTimeoutMs: number;
  maxFileSizeBytes: number;
}

export const DEFAULT_OPTIMIZER_CONFIG: OptimizerConfig = {
  defaultFormat: "webp",
  defaultQuality: 80,
  downloadTimeoutMs: 25000,
  maxFileSizeBytes: 50 * 1024 * 1024, // 50MB safety limit
};

export interface OptimizeImageOptions {
  format?: TargetImageFormat;
  quality?: number;
  width?: number;
}

export interface OptimizeImageInput {
  imageUrl: string;
  fileName: string;
  options?: OptimizeImageOptions;
}

export interface OptimizeImageSuccessResult {
  success: true;
  originalFileName: string;
  optimizedFileName: string;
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
  optimizedBuffer: Buffer;
}

export interface OptimizeImageFailureResult {
  success: false;
  error: string;
  originalFileName?: string;
  originalSize?: number;
  originalWidth?: number;
  originalHeight?: number;
  originalFormat?: string;
  optimizedSize?: number;
  optimizedFileName?: string;
}

export type OptimizeImageResult =
  | OptimizeImageSuccessResult
  | OptimizeImageFailureResult;

const IMAGE_MIME_TYPES: Record<string, string> = {
  webp: "image/webp",
  png: "image/png",
  avif: "image/avif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
};

/**
 * Resolves the canonical MIME type for a supported image format.
 */
export function getImageMimeType(format?: string | null): string {
  const normalized = format?.toLowerCase().trim().replace(/^\./, "") || "";
  return IMAGE_MIME_TYPES[normalized] || "image/jpeg";
}

/**
 * Checks if the given format is in our supported list (jpeg, jpg, png, webp, avif).
 */
export function isSupportedImageFormat(format?: string | null): boolean {
  if (!format) return false;
  const normalized = format.toLowerCase().trim().replace(/^\./, "");
  return SUPPORTED_FORMATS.includes(normalized as SupportedImageFormat);
}

/**
 * Transforms a filename to use the new target format extension without chaining.
 * E.g. "hero-banner.png" -> "hero-banner.webp"
 */
export function getOptimizedFileName(
  fileName: string,
  targetFormat: TargetImageFormat
): string {
  const cleanName = path.parse(fileName).name || "image";
  const ext = targetFormat === "jpeg" ? "jpg" : targetFormat;
  return `${cleanName}.${ext}`;
}

/**
 * Downloads an image from a URL with timeout, SSRF validation, and size validation.
 */
export async function downloadImage(
  url: string,
  timeoutMs: number = DEFAULT_OPTIMIZER_CONFIG.downloadTimeoutMs
): Promise<Buffer> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let currentUrl = url;
    let redirectCount = 0;
    const MAX_REDIRECTS = 5;

    while (redirectCount <= MAX_REDIRECTS) {
      // 1. SSRF Validation for the current URL (checks every redirect hop)
      const ssrfCheck = validateSafeDownloadUrl(currentUrl);
      if (!ssrfCheck.valid || !ssrfCheck.parsedUrl) {
        throw new Error(ssrfCheck.error || `Invalid or unsafe image URL: ${currentUrl}`);
      }

      const response = await fetch(ssrfCheck.parsedUrl.toString(), {
        signal: controller.signal,
        redirect: "manual",
        headers: {
          "User-Agent": "Shopify-Image-Optimizer/1.0",
          Accept: "image/avif,image/webp,image/png,image/jpeg,image/*;q=0.8",
        },
      });

      // Handle HTTP redirects (301, 302, 303, 307, 308)
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          throw new Error(`Redirect response from ${currentUrl} missing Location header.`);
        }
        redirectCount++;
        if (redirectCount > MAX_REDIRECTS) {
          throw new Error(`Too many redirects (limit: ${MAX_REDIRECTS}) while downloading image.`);
        }
        // Resolve relative redirect against currentUrl
        currentUrl = new URL(location, currentUrl).toString();
        continue;
      }

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`Image not found at URL (HTTP 404): ${url}`);
        }
        throw new Error(
          `Failed to download image from CDN (HTTP ${response.status} ${response.statusText})`
        );
      }

      const contentType = response.headers.get("content-type") || "";
      // If content-type explicitly indicates video, pdf, html, etc., reject early
      if (
        contentType.includes("text/html") ||
        contentType.includes("application/json") ||
        contentType.includes("application/pdf") ||
        contentType.includes("video/") ||
        contentType.includes("model/")
      ) {
        throw new Error(
          `Unsupported content-type '${contentType}'. Only images (JPEG, PNG, WEBP, AVIF) are supported.`
        );
      }

      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (buffer.length === 0) {
        throw new Error("Downloaded image buffer is empty (0 bytes).");
      }

      if (buffer.length > DEFAULT_OPTIMIZER_CONFIG.maxFileSizeBytes) {
        throw new Error(
          `Image size (${(buffer.length / 1024 / 1024).toFixed(1)}MB) exceeds maximum limit of ${DEFAULT_OPTIMIZER_CONFIG.maxFileSizeBytes / 1024 / 1024}MB.`
        );
      }

      return buffer;
    }

    throw new Error(`Too many redirects (limit: ${MAX_REDIRECTS}) while downloading image.`);
  } catch (error: unknown) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Image download timed out after ${timeoutMs}ms.`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Optimizes an image Buffer directly using Sharp.
 */
export async function optimizeBuffer(
  inputBuffer: Buffer,
  fileName: string,
  options?: OptimizeImageOptions
): Promise<OptimizeImageResult> {
  const targetFormat: TargetImageFormat =
    options?.format || DEFAULT_OPTIMIZER_CONFIG.defaultFormat;
  const targetQuality = Math.min(
    100,
    Math.max(1, options?.quality ?? DEFAULT_OPTIMIZER_CONFIG.defaultQuality)
  );

  const originalSize = inputBuffer.length;

  if (originalSize === 0) {
    return {
      success: false,
      error: "Input image buffer is empty.",
      originalFileName: fileName,
      originalSize: 0,
    };
  }

  // 1. Read metadata from original image
  let metadata: Metadata;
  try {
    metadata = await sharp(inputBuffer).metadata();
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Metadata read error";
    console.error(`[ImageOptimizer] Failed to read metadata for ${fileName}:`, errMsg);
    return {
      success: false,
      error: `Invalid or corrupted image format. Could not decode image data.`,
      originalFileName: fileName,
      originalSize,
    };
  }

  const originalFormat = metadata.format?.toLowerCase() || "unknown";
  const originalWidth = metadata.width ?? 0;
  const originalHeight = metadata.height ?? 0;

  if (!isSupportedImageFormat(originalFormat)) {
    return {
      success: false,
      error: `Unsupported image format '${originalFormat}'. Supported formats: JPEG, PNG, WEBP, AVIF.`,
      originalFileName: fileName,
      originalSize,
      originalWidth,
      originalHeight,
      originalFormat,
    };
  }

  // Decompression bomb & dimension validation
  const dimensionCheck = validateImageDimensions(originalWidth, originalHeight);
  if (!dimensionCheck.valid) {
    return {
      success: false,
      error: dimensionCheck.error || `Invalid image dimensions (${originalWidth}x${originalHeight}).`,
      originalFileName: fileName,
      originalSize,
      originalWidth,
      originalHeight,
      originalFormat,
    };
  }

  // 2. Build Sharp processing pipeline
  try {
    let pipeline = sharp(inputBuffer);

    // Optional width resize without enlargement
    if (
      options?.width &&
      typeof options.width === "number" &&
      options.width > 0 &&
      options.width < originalWidth
    ) {
      pipeline = pipeline.resize({
        width: options.width,
        withoutEnlargement: true,
        fit: "inside",
      });
    }

    const effectiveFormat: "webp" | "jpeg" | "png" | "avif" =
      targetFormat === "original"
        ? originalFormat === "jpeg" || originalFormat === "jpg"
          ? "jpeg"
          : originalFormat === "png"
            ? "png"
            : originalFormat === "avif"
              ? "avif"
              : "webp"
        : targetFormat;

    // Apply format-specific compression
    switch (effectiveFormat) {
      case "webp":
        pipeline = pipeline.webp({
          quality: targetQuality,
          effort: 4,
        });
        break;
      case "jpeg":
        pipeline = pipeline.jpeg({
          quality: targetQuality,
          mozjpeg: true,
          progressive: true,
        });
        break;
      case "png":
        pipeline = pipeline.png({
          compressionLevel: 9,
          palette: true,
          quality: targetQuality,
        });
        break;
      case "avif":
        pipeline = pipeline.avif({
          quality: targetQuality,
          effort: 4,
          chromaSubsampling: "4:2:0",
        });
        break;
      default:
        pipeline = pipeline.webp({
          quality: targetQuality,
        });
        break;
    }

    const optimizedBuffer = await pipeline.toBuffer();
    const optimizedSize = optimizedBuffer.length;
    const optimizedFileName = getOptimizedFileName(fileName, effectiveFormat);

    // Read metadata of the generated image
    const optimizedMeta = await sharp(optimizedBuffer).metadata();
    const optimizedWidth = optimizedMeta.width ?? originalWidth;
    const optimizedHeight = optimizedMeta.height ?? originalHeight;
    const optimizedFormat = optimizedMeta.format?.toLowerCase() || targetFormat;

    // Check if optimized image is larger than original
    if (optimizedSize >= originalSize) {
      return {
        success: false,
        error: "Optimized image is larger than the original image.",
        originalFileName: fileName,
        optimizedFileName,
        originalSize,
        optimizedSize,
        originalWidth,
        originalHeight,
        originalFormat,
      };
    }

    const savedBytes = originalSize - optimizedSize;
    const savedPercentage = Number(
      (((savedBytes) / originalSize) * 100).toFixed(2)
    );

    return {
      success: true,
      originalFileName: fileName,
      optimizedFileName,
      originalSize,
      optimizedSize,
      savedBytes,
      savedPercentage,
      originalWidth,
      originalHeight,
      optimizedWidth,
      optimizedHeight,
      originalFormat,
      optimizedFormat,
      optimizedBuffer,
    };
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    console.error(`[ImageOptimizer] Sharp processing error for ${fileName}:`, errorMsg);
    return {
      success: false,
      error: `Sharp image processing failed: ${errorMsg}`,
      originalFileName: fileName,
      originalSize,
      originalWidth,
      originalHeight,
      originalFormat,
    };
  }
}

/**
 * Main entry point: Downloads and optimizes an image from a URL.
 */
export async function optimizeImage(
  input: OptimizeImageInput
): Promise<OptimizeImageResult> {
  const { imageUrl, fileName, options } = input;

  if (!imageUrl || typeof imageUrl !== "string" || !imageUrl.trim()) {
    return {
      success: false,
      error: "Missing or invalid imageUrl parameter.",
      originalFileName: fileName,
    };
  }

  const safeFileName = fileName?.trim() || "image";

  let downloadedBuffer: Buffer;
  try {
    downloadedBuffer = await downloadImage(imageUrl);
  } catch (downloadError: unknown) {
    const downloadMsg = downloadError instanceof Error ? downloadError.message : "Failed to download image from the provided URL.";
    console.error(
      `[ImageOptimizer] Download error for URL (${imageUrl}):`,
      downloadMsg
    );
    return {
      success: false,
      error: downloadMsg,
      originalFileName: safeFileName,
    };
  }

  return optimizeBuffer(downloadedBuffer, safeFileName, options);
}
