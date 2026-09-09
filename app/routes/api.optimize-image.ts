import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { optimizeImage } from "../services/imageOptimizer.server";
import type { TargetImageFormat } from "../services/imageOptimizer.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  return Response.json(
    {
      message: "Image Optimizer API is active. Send a POST request with { imageUrl, fileName, format?, quality?, width? } to optimize an image.",
      supportedFormats: ["jpeg", "jpg", "png", "webp"],
      defaultFormat: "webp",
      defaultQuality: 80,
    },
    { status: 200 }
  );
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST") {
    return Response.json(
      { success: false, error: "Method not allowed. Use POST." },
      { status: 405 }
    );
  }

  let body: any;
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = await request.json();
    } else {
      const formData = await request.formData();
      body = Object.fromEntries(formData);
    }
  } catch (err: any) {
    return Response.json(
      {
        success: false,
        error: "Invalid request payload. Expected JSON body or Form data.",
      },
      { status: 400 }
    );
  }

  const { imageUrl, fileName, format, quality, width } = body || {};

  if (!imageUrl || typeof imageUrl !== "string") {
    return Response.json(
      {
        success: false,
        error: "Missing required field: 'imageUrl' must be a valid URL string.",
      },
      { status: 400 }
    );
  }

  const parsedQuality =
    quality !== undefined && quality !== null && !isNaN(Number(quality))
      ? Number(quality)
      : undefined;

  const parsedWidth =
    width !== undefined && width !== null && !isNaN(Number(width))
      ? Number(width)
      : undefined;

  const validFormats: TargetImageFormat[] = ["webp", "jpeg", "png", "avif"];
  const targetFormat: TargetImageFormat | undefined =
    format && validFormats.includes(format.toLowerCase() as TargetImageFormat)
      ? (format.toLowerCase() as TargetImageFormat)
      : undefined;

  const result = await optimizeImage({
    imageUrl,
    fileName: fileName || "image",
    options: {
      format: targetFormat,
      quality: parsedQuality,
      width: parsedWidth,
    },
  });

  if (!result.success) {
    return Response.json(
      {
        success: false,
        error: result.error,
        originalFileName: result.originalFileName,
        originalSize: result.originalSize,
        originalWidth: result.originalWidth,
        originalHeight: result.originalHeight,
        originalFormat: result.originalFormat,
      },
      { status: 200 }
    );
  }

  const mimeType =
    result.optimizedFormat === "webp"
      ? "image/webp"
      : result.optimizedFormat === "png"
        ? "image/png"
        : "image/jpeg";

  const optimizedDataUrl = `data:${mimeType};base64,${result.optimizedBuffer.toString("base64")}`;

  // Success response - return metadata and preview data URL
  return Response.json(
    {
      success: true,
      originalFileName: result.originalFileName,
      optimizedFileName: result.optimizedFileName,
      originalSize: result.originalSize,
      optimizedSize: result.optimizedSize,
      savedBytes: result.savedBytes,
      savedPercentage: result.savedPercentage,
      originalWidth: result.originalWidth,
      originalHeight: result.originalHeight,
      optimizedWidth: result.optimizedWidth,
      optimizedHeight: result.optimizedHeight,
      originalFormat: result.originalFormat,
      optimizedFormat: result.optimizedFormat,
      optimizedDataUrl,
    },
    { status: 200 }
  );
};
