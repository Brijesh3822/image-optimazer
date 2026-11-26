import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { getStoreSettings, saveStoreSettings } from "../services/settings.server";
import { checkRateLimit, createRateLimitResponse } from "../services/rateLimiter.server";
import { sanitizeErrorMessage } from "../utils/security.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    const { session } = await authenticate.admin(request);
    const settings = await getStoreSettings(session.shop);
    return Response.json({ success: true, settings });
  } catch {
    return Response.json(
      { success: false, error: "Authentication failed." },
      { status: 401 }
    );
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method.toUpperCase() !== "POST" && request.method.toUpperCase() !== "PUT") {
    return Response.json(
      { success: false, error: "Method not allowed. Use POST or PUT." },
      { status: 405 }
    );
  }

  let session: { shop: string };
  try {
    const authResult = await authenticate.admin(request);
    session = authResult.session;
  } catch {
    return Response.json(
      { success: false, error: "Shopify authentication expired or invalid." },
      { status: 401 }
    );
  }

  // Rate Limiting (30 req/min per shop)
  const rateLimit = checkRateLimit(`${session.shop}:settings`, {
    maxRequests: 30,
    windowSeconds: 60,
  });
  if (!rateLimit.allowed) {
    return createRateLimitResponse(rateLimit);
  }

  let body: Record<string, unknown>;
  try {
    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = (await request.json()) as Record<string, unknown>;
    } else {
      const formData = await request.formData();
      body = Object.fromEntries(formData) as Record<string, unknown>;
    }
  } catch {
    return Response.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  try {
    const result = await saveStoreSettings(session.shop, body);
    if (!result.success) {
      return Response.json(
        { success: false, error: sanitizeErrorMessage(result.error, "Unable to save settings.") },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      message: "Settings saved successfully",
      settings: result.settings,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to save settings.";
    return Response.json(
      { success: false, error: sanitizeErrorMessage(message, "Failed to save settings.") },
      { status: 500 }
    );
  }
};
