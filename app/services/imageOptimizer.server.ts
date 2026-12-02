import sharp, { type Metadata } from "sharp";
import path from "node:path";
import {
  validateSafeDownloadUrl,
  validateImageDimensions,
} from "../utils/security.server";
import {
  ShopifyThrottledError,
  TransientJobError,
  parseRetryAfterHeader,
} from "../utils/workerRetry.server";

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
  maxFileSizeBytes?: number;
  maxDimensions?: number;
  signal?: AbortSignal;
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
  reason?: string;
  retryable?: boolean;
  retryAfterMs?: number;
  statusCode?: number;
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

const BLOCKED_CONTENT_TYPE_SUBSTRINGS = [
  "text/html",
  "application/json",
  "application/pdf",
  "application/xml",
  "text/xml",
  "text/plain",
  "image/svg+xml",
  "video/",
  "model/",
  "audio/",
];

function isSvgBuffer(inputBuffer: Buffer): boolean {
  const prefix = inputBuffer
    .subarray(0, Math.min(512, inputBuffer.length))
    .toString("utf8")
    .trimStart()
    .toLowerCase();
  return (
    prefix.startsWith("<svg") ||
    (prefix.startsWith("<?xml") && prefix.includes("<svg"))
  );
}

/**
 * Downloads an image from a URL with timeout, SSRF validation, and streaming size bounds
 * so oversized payloads are aborted before buffering the full response into RAM.
 */
export async function downloadImage(
  url: string,
  timeoutMs: number = DEFAULT_OPTIMIZER_CONFIG.downloadTimeoutMs,
  maxFileSizeBytes: number = DEFAULT_OPTIMIZER_CONFIG.maxFileSizeBytes,
  externalSignal?: AbortSignal
): Promise<Buffer> {
  if (!Number.isFinite(maxFileSizeBytes) || maxFileSizeBytes <= 0) {
    throw new Error("Invalid maximum file size limit configuration.");
  }

  if (externalSignal?.aborted) {
    throw externalSignal.reason instanceof Error
      ? externalSignal.reason
      : new Error("Image download aborted.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error(`Image download timed out after ${timeoutMs}ms.`)), timeoutMs);
  const onExternalAbort = () => controller.abort(externalSignal?.reason);
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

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
        await response.body?.cancel().catch(() => {});
        const location = response.headers.get("location");
        if (!location) {
          throw new Error(`Redirect response from ${currentUrl} missing Location header.`);
        }
        redirectCount++;
        if (redirectCount > MAX_REDIRECTS) {
          throw new Error(`Too many redirects (limit: ${MAX_REDIRECTS}) while downloading image.`);
        }
        currentUrl = new URL(location, currentUrl).toString();
        continue;
      }

      if (!response.ok) {
        await response.body?.cancel().catch(() => {});
        if (response.status === 404) {
          throw new Error(`Image not found at URL (HTTP 404): ${url}`);
        }
        if (response.status === 429) {
          const retryAfterMs = parseRetryAfterHeader(response.headers.get("retry-after"));
          throw new ShopifyThrottledError(
            `Image download rate-limited by CDN (HTTP 429): ${url}`,
            { status: 429, retryAfterMs, code: "HTTP_429" }
          );
        }
        if (response.status >= 500) {
          const retryAfterMs = parseRetryAfterHeader(response.headers.get("retry-after"));
          throw new TransientJobError(
            `Failed to download image from CDN (HTTP ${response.status} ${response.statusText})`,
            { status: response.status, retryAfterMs }
          );
        }
        throw new Error(
          `Failed to download image from CDN (HTTP ${response.status} ${response.statusText})`
        );
      }

      const contentType = (response.headers.get("content-type") || "").toLowerCase();
      if (BLOCKED_CONTENT_TYPE_SUBSTRINGS.some((blocked) => contentType.includes(blocked))) {
        await response.body?.cancel().catch(() => {});
        throw new Error(
          `Unsupported content-type '${contentType}'. Only images (JPEG, PNG, WEBP, AVIF) are supported.`
        );
      }

      // Check Content-Length header upfront before allocating memory
      const rawContentLength = response.headers.get("content-length");
      if (rawContentLength !== null) {
        const declaredLength = Number(rawContentLength);
        if (Number.isFinite(declaredLength) && declaredLength > maxFileSizeBytes) {
          await response.body?.cancel().catch(() => {});
          throw new Error(
            `Image size (${(declaredLength / 1024 / 1024).toFixed(1)}MB) exceeds maximum limit of ${(maxFileSizeBytes / 1024 / 1024).toFixed(1)}MB.`
          );
        }
      }

      // Enforce streaming byte limit incrementally even when Content-Length is absent
      let buffer: Buffer;
      if (response.body && typeof response.body.getReader === "function") {
        const reader = response.body.getReader();
        const chunks: Uint8Array[] = [];
        let totalBytes = 0;

        try {
          for (
            let chunkResult = await reader.read();
            !chunkResult.done;
            chunkResult = await reader.read()
          ) {
            const { value } = chunkResult;
            if (!value) continue;

            totalBytes += value.byteLength;
            if (totalBytes > maxFileSizeBytes) {
              await reader.cancel().catch(() => {});
              throw new Error(
                `Image size (${(totalBytes / 1024 / 1024).toFixed(1)}MB) exceeds maximum limit of ${(maxFileSizeBytes / 1024 / 1024).toFixed(1)}MB.`
              );
            }
            chunks.push(value);
          }
        } finally {
          reader.releaseLock();
        }

        buffer = Buffer.concat(chunks, totalBytes);
      } else {
        const arrayBuffer = await response.arrayBuffer();
        buffer = Buffer.from(arrayBuffer);
      }

      if (buffer.length === 0) {
        throw new Error("Downloaded image buffer is empty (0 bytes).");
      }

      if (buffer.length > maxFileSizeBytes) {
        throw new Error(
          `Image size (${(buffer.length / 1024 / 1024).toFixed(1)}MB) exceeds maximum limit of ${(maxFileSizeBytes / 1024 / 1024).toFixed(1)}MB.`
        );
      }

      return buffer;
    }

    throw new Error(`Too many redirects (limit: ${MAX_REDIRECTS}) while downloading image.`);
  } catch (error: unknown) {
    if (externalSignal?.aborted) {
      throw externalSignal.reason instanceof Error
        ? externalSignal.reason
        : new Error("Image download aborted.");
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new TransientJobError(`Image download timed out after ${timeoutMs}ms.`);
    }
    if (error instanceof ShopifyThrottledError || error instanceof TransientJobError) {
      throw error;
    }
    if (error instanceof TypeError || (error instanceof Error && /fetch|econnreset|etimedout|enotfound|network/i.test(error.message))) {
      throw new TransientJobError(error.message);
    }
    throw error;
  } finally {
    externalSignal?.removeEventListener("abort", onExternalAbort);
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
  const maxFileSizeBytes = options?.maxFileSizeBytes ?? DEFAULT_OPTIMIZER_CONFIG.maxFileSizeBytes;
  const maxDimensions = options?.maxDimensions ?? 10000;

  if (options?.quality !== undefined && !Number.isFinite(options.quality)) {
    return {
      success: false,
      error: "Invalid quality parameter: must be a finite number between 1 and 100.",
      originalFileName: fileName,
      originalSize: inputBuffer.length,
    };
  }

  if (options?.width !== undefined && (!Number.isFinite(options.width) || options.width <= 0)) {
    return {
      success: false,
      error: "Invalid width parameter: must be a positive number.",
      originalFileName: fileName,
      originalSize: inputBuffer.length,
    };
  }

  const targetFormat: TargetImageFormat =
    options?.format || DEFAULT_OPTIMIZER_CONFIG.defaultFormat;
  const targetQuality = Math.min(
    100,
    Math.max(1, Math.round(options?.quality ?? DEFAULT_OPTIMIZER_CONFIG.defaultQuality))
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

  if (originalSize > maxFileSizeBytes) {
    return {
      success: false,
      reason: "file_size_exceeded",
      error: `Image size (${(originalSize / 1024 / 1024).toFixed(1)}MB) exceeds maximum plan limit of ${(maxFileSizeBytes / 1024 / 1024).toFixed(1)}MB.`,
      originalFileName: fileName,
      originalSize,
    };
  }

  if (isSvgBuffer(inputBuffer)) {
    return {
      success: false,
      reason: "unsupported_svg",
      error: "Unsupported image format 'svg'. SVG vector graphics cannot be lossy-compressed safely.",
      originalFileName: fileName,
      originalSize,
      originalFormat: "svg",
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
  // Account for EXIF orientations 5-8 where pixel display width & height swap upon auto-rotate
  const swapsOrientation = typeof metadata.orientation === "number" && metadata.orientation >= 5 && metadata.orientation <= 8;
  const rawWidth = metadata.width ?? 0;
  const rawHeight = metadata.height ?? 0;
  const originalWidth = swapsOrientation ? rawHeight : rawWidth;
  const originalHeight = swapsOrientation ? rawWidth : rawHeight;

  if (!isSupportedImageFormat(originalFormat)) {
    return {
      success: false,
      reason: originalFormat === "svg" ? "unsupported_svg" : "unsupported_format",
      error: `Unsupported image format '${originalFormat}'. Supported formats: JPEG, PNG, WEBP, AVIF.`,
      originalFileName: fileName,
      originalSize,
      originalWidth,
      originalHeight,
      originalFormat,
    };
  }

  // Reject multi-frame animated WebP/PNG before single-frame decode strips animation
  if ((metadata.pages ?? 1) > 1) {
    return {
      success: false,
      reason: "animated_image",
      error: `Animated ${originalFormat.toUpperCase()} image (${metadata.pages} frames) skipped to avoid dropping animation frames.`,
      originalFileName: fileName,
      originalSize,
      originalWidth,
      originalHeight,
      originalFormat,
    };
  }

  // Decompression bomb & tier dimension validation
  const dimensionCheck = validateImageDimensions(originalWidth, originalHeight, maxDimensions);
  if (!dimensionCheck.valid) {
    return {
      success: false,
      reason: "dimension_limit_exceeded",
      error: dimensionCheck.error || `Invalid image dimensions (${originalWidth}x${originalHeight}).`,
      originalFileName: fileName,
      originalSize,
      originalWidth,
      originalHeight,
      originalFormat,
    };
  }

  // 2. Build Sharp processing pipeline (auto-rotate FIRST to preserve visual EXIF orientation)
  try {
    let pipeline = sharp(inputBuffer).rotate();

    // Optional width resize without enlargement (clamped safely to maxDimensions)
    const clampedResizeWidth = options?.width
      ? Math.min(maxDimensions, Math.max(1, Math.round(options.width)))
      : undefined;

    if (clampedResizeWidth && clampedResizeWidth < originalWidth) {
      pipeline = pipeline.resize({
        width: clampedResizeWidth,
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
        reason: "optimized_image_larger",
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
  const maxDownloadBytes = options?.maxFileSizeBytes ?? DEFAULT_OPTIMIZER_CONFIG.maxFileSizeBytes;

  let downloadedBuffer: Buffer;
  try {
    downloadedBuffer = await downloadImage(
      imageUrl,
      DEFAULT_OPTIMIZER_CONFIG.downloadTimeoutMs,
      maxDownloadBytes,
      options?.signal
    );
  } catch (downloadError: unknown) {
    const downloadMsg = downloadError instanceof Error ? downloadError.message : "Failed to download image from the provided URL.";
    const isThrottled = downloadError instanceof ShopifyThrottledError;
    const isTransient = downloadError instanceof TransientJobError;
    const retryAfterMs =
      downloadError &&
      typeof downloadError === "object" &&
      "retryAfterMs" in downloadError &&
      typeof downloadError.retryAfterMs === "number"
        ? downloadError.retryAfterMs
        : undefined;
    const statusCode =
      downloadError &&
      typeof downloadError === "object" &&
      "status" in downloadError &&
      typeof downloadError.status === "number"
        ? downloadError.status
        : undefined;

    console.error(
      `[ImageOptimizer] Download error for URL (${imageUrl}):`,
      downloadMsg
    );
    return {
      success: false,
      error: downloadMsg,
      retryable: isThrottled || isTransient,
      retryAfterMs,
      statusCode,
      originalFileName: safeFileName,
    };
  }

  return optimizeBuffer(downloadedBuffer, safeFileName, options);
}
