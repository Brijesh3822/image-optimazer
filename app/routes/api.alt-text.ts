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

  let admin: any;
  let session: any;
  try {
    const authResult = await authenticate.admin(request);
    admin = authResult.admin;
    session = authResult.session;
  } catch (error: any) {
    return Response.json(
      { success: false, code: "SHOPIFY_AUTH_ERROR", error: "Shopify authentication expired or invalid." },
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

    const result = await mutationResponse.json();

    if (result.errors && result.errors.length > 0) {
      const errMsg = result.errors.map((e: any) => e.message).join(", ");
      return Response.json(
        { success: false, error: `Shopify GraphQL error: ${errMsg}` },
        { status: 400 }
      );
    }

    const userErrors = result.data?.fileUpdate?.userErrors || [];
    if (userErrors.length > 0) {
      const errMsg = userErrors.map((e: any) => e.message).join(", ");
      return Response.json(
        { success: false, error: errMsg || "Shopify rejected the alt text update." },
        { status: 400 }
      );
    }

    const updatedFile = result.data?.fileUpdate?.files?.[0];
    const finalAlt = updatedFile?.alt ?? cleanAltText;

    // Record alt text change history in Prisma
    try {
      if ((prisma as any).imageAltTextHistory) {
        await (prisma as any).imageAltTextHistory.create({
          data: {
            shop: session.shop,
            fileId,
            previousAltText: previousAltText || null,
            newAltText: finalAlt || "",
            source: "MANUAL",
          },
        });
      }
    } catch (historyErr: any) {
      console.warn(`[AltText] Could not save history record for ${fileId}:`, historyErr?.message);
    }

    return Response.json({
      success: true,
      data: {
        fileId,
        altText: finalAlt,
        updated: true,
      },
    });
  } catch (error: any) {
    console.error("[AltText] Failed to update alt text:", error);
    return Response.json(
      { success: false, error: sanitizeErrorMessage(error?.message, "Unable to update alt text in Shopify.") },
      { status: 500 }
    );
  }
};
