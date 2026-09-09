import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import {
  optimizeAndReplaceShopifyFile,
  checkShopifyFileScopes,
} from "../services/shopifyFileOptimizer.server";
import { getStoreSettings } from "../services/settings.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  return Response.json(
    {
      message: "Shopify File Optimizer API is active.",
      endpoint: "POST /api/optimize-file",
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

  let admin: any;
  let session: any;
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch (authError: any) {
    console.error("[OptimizeFile] Authentication error:", authError?.message);
    return Response.json(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const reauthUrl = session?.shop
    ? `https://${session.shop}/admin/oauth/install?client_id=${apiKey}`
    : `/auth/login`;

  // Check live permissions via Shopify Admin GraphQL
  const scopeCheck = await checkShopifyFileScopes(admin, session.shop, session.scope);

  if (!scopeCheck.hasWriteFiles) {
    console.log(
      `[OptimizeFile] Session for ${session.shop} is missing 'write_files' scope.`
    );
    return Response.json(
      {
        success: false,
        code: "MISSING_WRITE_FILES_SCOPE",
        requiredScope: "write_files",
        needsReauth: true,
        reauthUrl,
        error:
          "The app needs the 'write_files' permission to update your Shopify files. Please click the button below to grant permission in your store.",
      },
      { status: 200 }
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
  } catch {
    return Response.json(
      { success: false, error: "Invalid request payload. Expected JSON." },
      { status: 400 }
    );
  }

  const { fileId, imageUrl, fileName, altText, format, quality, width } =
    body || {};

  if (!fileId || typeof fileId !== "string") {
    return Response.json(
      { success: false, error: "Missing required field: 'fileId'." },
      { status: 400 }
    );
  }

  if (!imageUrl || typeof imageUrl !== "string") {
    return Response.json(
      { success: false, error: "Missing required field: 'imageUrl'." },
      { status: 400 }
    );
  }

  // Retrieve store settings for fallback format & quality
  const storeSettings = await getStoreSettings(session.shop);
  const rawFormat = format || storeSettings.outputFormat || "webp";
  const effectiveFormat = rawFormat === "original" ? "webp" : rawFormat;
  const effectiveQuality = quality ? Number(quality) : storeSettings.quality || 80;

  const result = await optimizeAndReplaceShopifyFile({
    admin,
    shop: session.shop,
    fileId,
    imageUrl,
    fileName,
    altText,
    options: {
      format: effectiveFormat as any,
      quality: effectiveQuality,
      width: width ? Number(width) : undefined,
    },
  });

  if (!result.success) {
    const isLarger = result.reason === "optimized_image_larger";
    return Response.json(
      {
        success: false,
        code: isLarger ? "OPTIMIZATION_SKIPPED" : result.code || "OPTIMIZATION_FAILED",
        error: isLarger
          ? "Optimization skipped: The optimized image was not smaller than the original."
          : result.error || "Image optimization failed.",
        requiredScope: result.requiredScope,
        reauthUrl: result.requiredScope === "write_files" ? reauthUrl : undefined,
        reason: result.reason,
        fileId: result.fileId,
      },
      { status: 200 }
    );
  }

  return Response.json(result, { status: 200 });
};
