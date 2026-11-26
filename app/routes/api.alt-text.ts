import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST" && request.method.toUpperCase() !== "PUT") {
    return Response.json(
      { success: false, error: "Method not allowed. Use POST or PUT." },
      { status: 405 }
    );
  }

  let admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"];
  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch {
    return Response.json(
      {
        success: false,
        code: "SHOPIFY_AUTH_ERROR",
        error: "Shopify authentication expired or invalid. Please refresh the page.",
      },
      { status: 401 }
    );
  }

  // Rate Limiting (60 requests / minute per shop)
  const rateLimit = checkRateLimit(`${session.shop}:alt-text`, {
    maxRequests: 60,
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
    } else {
      const formData = await request.formData();
      body = Object.fromEntries(formData);
    }
  } catch {
    return Response.json(
      { success: false, error: "Invalid JSON request payload." },
      { status: 400 }
    );
  }

  const { fileId, altText, previousAltText } = body || {};

  if (!fileId || typeof fileId !== "string" || !fileId.startsWith("gid://shopify/")) {
    return Response.json(
      { success: false, error: "Invalid or missing Shopify fileId. Must be a valid Shopify GID." },
      { status: 400 }
    );
  }

  const cleanAltText = typeof altText === "string" ? altText.trim().slice(0, 512) : null;

  try {
    const mutationResponse = await admin.graphql(
      `#graphql
        mutation fileUpdate($files: [FileUpdateInput!]!) {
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
              alt: cleanAltText,
            },
          ],
        },
      }
    );

    interface ShopifyGraphQLResponse {
      data?: {
        fileUpdate?: {
          files?: Array<{ alt?: string | null }>;
          userErrors?: Array<{ message: string; field?: string[] }>;
        };
      };
      errors?: Array<{ message: string }>;
    }
    const result = (await mutationResponse.json()) as ShopifyGraphQLResponse;

    if (result.errors && result.errors.length > 0) {
      const errMsg = result.errors.map((e) => e.message).join(", ");
      return Response.json(
        { success: false, error: sanitizeErrorMessage(`Shopify GraphQL error: ${errMsg}`, "Shopify rejected the alt text update.") },
        { status: 400 }
      );
    }

    const userErrors = result.data?.fileUpdate?.userErrors || [];
    if (userErrors.length > 0) {
      const errMsg = userErrors.map((e) => e.message).join(", ");
      return Response.json(
        { success: false, error: sanitizeErrorMessage(errMsg, "Shopify rejected the alt text update.") },
        { status: 400 }
      );
    }

    const updatedFile = result.data?.fileUpdate?.files?.[0];
    const finalAlt = updatedFile?.alt ?? cleanAltText;

    // Record alt text change history in Prisma
    try {
      await prisma.imageAltTextHistory.create({
        data: {
          shop: session.shop,
          fileId,
          previousAltText: typeof previousAltText === "string" ? previousAltText : null,
          newAltText: finalAlt || "",
          source: "MANUAL",
        },
      });
    } catch (historyErr: unknown) {
      const historyMsg = historyErr instanceof Error ? historyErr.message : "History save failed";
      console.warn(`[AltText] Could not save history record for ${fileId}:`, historyMsg);
    }

    return Response.json({
      success: true,
      data: {
        fileId,
        altText: finalAlt,
        updated: true,
      },
    });
  } catch (error: unknown) {
    const rawError = error instanceof Error ? error.message : "Unable to update alt text in Shopify.";
    console.error("[AltText] Failed to update alt text:", rawError);
    return Response.json(
      { success: false, error: sanitizeErrorMessage(rawError, "Unable to update alt text in Shopify.") },
      { status: 500 }
    );
  }
};
