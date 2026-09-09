import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { getGrantedShopifyScopes } from "../services/shopifyFileOptimizer.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    const { admin, session } = await authenticate.admin(request);

    const liveScopes = await getGrantedShopifyScopes(admin);
    const hasReadFiles = liveScopes.includes("read_files");
    const hasWriteFiles = liveScopes.includes("write_files");

    return Response.json(
      {
        shop: session.shop,
        scopes: liveScopes,
        hasReadFiles,
        hasWriteFiles,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("[DiagnosticsAPI] Error fetching diagnostics:", error?.message);
    return Response.json(
      {
        error: "Unable to retrieve diagnostics. Ensure valid Shopify authentication.",
        message: error?.message || "Unknown error",
      },
      { status: 500 }
    );
  }
};
