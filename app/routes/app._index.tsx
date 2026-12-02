import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useRevalidator, useRouteError } from "react-router";
import { useState, useEffect } from "react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { ShopifyFilesGrid, type ShopifyFile, type OptimizedFileInfo } from "../components/ShopifyFilesGrid";
import type { ReplaceSuccessData } from "../components/OptimizationPreviewModal";
import { OptimizationHistoryTable, type HistoryRecord } from "../components/OptimizationHistoryTable";
import { OptimizationSettingsCard } from "../components/OptimizationSettingsCard";
import { checkShopifyFileScopes } from "../services/shopifyFileOptimizer.server";
import { getStoreSettings, type OptimizationSettings } from "../services/settings.server";
import { getQueueStats, type QueueStatistics } from "../services/queue.server";
import { getAnalyticsData, type AnalyticsResponse } from "../services/analytics.server";
import { AnalyticsDashboard } from "../components/AnalyticsDashboard";
import { getMonthlyUsage, syncSubscription, type MonthlyUsageInfo } from "../services/billing.server";
import { getPlanConfig, needsSubscriptionResync } from "../types/billing";
import { BillingCard } from "../components/BillingCard";
import { formatBytes } from "../utils/formatters";
import { analyzeImageSeo } from "../utils/seoAnalyzer";
import { sanitizeErrorMessage, validateSafeDownloadUrl } from "../utils/security.server";
import { executeShopifyGraphQLWithRetry } from "../services/shopifyRetry.server";
import { paginateShopifyConnection } from "../utils/shopifyPagination.server";
import { ShopifyThrottledError } from "../utils/workerRetry.server";
import { MetricCard } from "../components/ui/MetricCard";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";
import { HelpModal } from "../components/HelpModal";
import { Button } from "../components/ui/Button";
import {
  Sparkles,
  Zap,
  ChartNoAxesCombined,
  Images,
  History as HistoryIcon,
  Settings2,
  CreditCard,
  ShieldCheck,
  TrendingUp,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  HardDrive,
} from "../components/ui/Icons";

type ShopifyImageNode = {
  id: string;
  url?: string | null;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

type ShopifyProductNode = {
  id: string;
  title?: string | null;
  handle?: string | null;
  status?: string | null;
  vendor?: string | null;
  productType?: string | null;
  images?: {
    nodes?: ShopifyImageNode[];
  } | null;
};

type ShopifyFileNode = {
  id: string;
  alt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  fileStatus?: string | null;
  __typename?: string | null;
  filename?: string | null;
  image?: {
    url?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  url?: string | null;
  originalFileSize?: number | null;
  mimeType?: string | null;
  originalSource?: {
    url?: string | null;
    fileSize?: number | null;
    width?: number | null;
    height?: number | null;
    format?: string | null;
    mimeType?: string | null;
  } | null;
  preview?: {
    image?: {
      url?: string | null;
      width?: number | null;
      height?: number | null;
    } | null;
  } | null;
};

type ShopifyFileType = "IMAGE" | "VIDEO" | "MODEL_3D" | "FILE";

type GraphqlProductsResponse = {
  data?: {
    shop?: {
      name?: string | null;
      myshopifyDomain?: string | null;
    };
    products?: {
      pageInfo?: {
        hasNextPage?: boolean | null;
        endCursor?: string | null;
      } | null;
      nodes?: ShopifyProductNode[];
    };
  };
  errors?: Array<{ message?: string }>;
};

type GraphqlFilesResponse = {
  data?: {
    files?: {
      edges?: Array<{
        cursor?: string | null;
        node?: ShopifyFileNode | null;
      }> | null;
      pageInfo?: {
        hasNextPage?: boolean | null;
        endCursor?: string | null;
      } | null;
    } | null;
  };
  errors?: Array<{ message?: string }>;
};

type LoaderData = {
  shopName: string;
  shopDomain: string;
  connected: boolean;
  error: string | null;
  filesError: string | null;
  filesTruncated?: boolean;
  productsTruncated?: boolean;
  hasWriteFiles: boolean;
  hasReadFiles: boolean;
  reauthUrl: string;
  totalProducts: number;
  totalFiles: number;
  totalImages: number;
  optimizedImages: number;
  spaceSavedBytes: number;
  spaceSavedText: string;
  products: ShopifyProductNode[];
  files: ShopifyFile[];
  optimizationsMap: Record<string, OptimizedFileInfo>;
  history: HistoryRecord[];
  settings: OptimizationSettings;
  queueStats: QueueStatistics;
  analytics: AnalyticsResponse | null;
  usage: MonthlyUsageInfo;
  billingNotice?: { type: "success" | "warning" | "error"; text: string } | null;
  initialTab?: "DASHBOARD" | "BILLING";
};


function getGraphqlErrorMessage(payload: GraphqlProductsResponse | GraphqlFilesResponse) {
  return payload.errors?.map((error) => error.message).filter(Boolean).join(", ") || "Unknown Shopify GraphQL error";
}

function getFilesAccessErrorMessage(message: string) {
  const normalized = message.toLowerCase();

  if (/read_files|read_media|files.*scope|access scope|missing.*scope|required.*scope/.test(normalized)) {
    return "Shopify file access is unavailable for this app installation. The app needs the read_files scope to load files from Shopify Admin. Reinstall the app or update permissions to include read_files.";
  }

  if (/field 'files'|field "files"|unknown field.*files/i.test(normalized)) {
    return "This Shopify Admin API version does not expose the files field for this app configuration. Please check the current API version and access scopes.";
  }

  return message;
}

function getFileDisplayName(url: string | null, fallback: string = "File") {
  if (!url) {
    return fallback;
  }

  try {
    const pathname = new URL(url).pathname;
    const name = pathname.split("/").filter(Boolean).pop();
    return name || fallback;
  } catch {
    return fallback;
  }
}

function normalizeShopifyFile(node: ShopifyFileNode): ShopifyFile {
  const type: ShopifyFileType =
    node.__typename === "MediaImage"
      ? "IMAGE"
      : node.__typename === "Video"
        ? "VIDEO"
        : node.__typename === "Model3d"
          ? "MODEL_3D"
          : "FILE";

  const width =
    node.__typename === "MediaImage"
      ? node.image?.width ?? null
      : node.__typename === "Video"
        ? node.preview?.image?.width ?? node.originalSource?.width ?? null
        : node.__typename === "Model3d"
          ? node.preview?.image?.width ?? null
          : null;

  const height =
    node.__typename === "MediaImage"
      ? node.image?.height ?? null
      : node.__typename === "Video"
        ? node.preview?.image?.height ?? node.originalSource?.height ?? null
        : node.__typename === "Model3d"
          ? node.preview?.image?.height ?? null
          : null;

  const url =
    node.__typename === "MediaImage"
      ? node.image?.url ?? null
      : node.__typename === "GenericFile"
        ? node.url ?? null
        : node.__typename === "Video"
          ? node.preview?.image?.url ?? node.originalSource?.url ?? null
          : node.__typename === "Model3d"
            ? node.preview?.image?.url ?? null
            : node.url ?? null;

  // Real file size extraction from Shopify GraphQL node
  const fileSize =
    node.__typename === "MediaImage"
      ? node.originalSource?.fileSize ?? null
      : node.__typename === "GenericFile"
        ? node.originalFileSize ?? null
        : node.__typename === "Video"
          ? node.originalSource?.fileSize ?? null
          : null;

  const name =
    node.filename ||
    node.alt ||
    getFileDisplayName(url, "File") ||
    "File";

  return {
    id: node.id,
    alt: node.alt ?? null,
    createdAt: node.createdAt ?? null,
    updatedAt: node.updatedAt ?? null,
    fileStatus: node.fileStatus ?? "UNKNOWN",
    type,
    url,
    width,
    height,
    fileSize,
    name,
    altTextStatus: "SHOPIFY",
  };
}

const MAX_SSR_PRODUCT_PAGES = 10;
const MAX_SSR_PRODUCTS = 500;
const MAX_SSR_FILE_PAGES = 10;
const MAX_SSR_FILES = 1000;
const MAX_SSR_HEAD_PROBES = 25;
const SSR_HEAD_CONCURRENCY = 5;

async function fetchAllShopifyFiles(
  admin: {
    graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response>;
  },
  shopDomain: string,
  signal?: AbortSignal
): Promise<{ files: ShopifyFile[]; filesError: string | null; filesTruncated: boolean }> {
  const result = await paginateShopifyConnection<ShopifyFile>({
    maxPages: MAX_SSR_FILE_PAGES,
    maxItems: MAX_SSR_FILES,
    interPageDelayMs: 50,
    signal,
    fetchPage: async (after) => {
      const json = await executeShopifyGraphQLWithRetry<GraphqlFilesResponse>(
        () =>
          admin.graphql(
            `#graphql
              query GetShopifyFiles($first: Int!, $after: String) {
                files(first: $first, after: $after) {
                  edges {
                    cursor
                    node {
                      id
                      alt
                      createdAt
                      updatedAt
                      fileStatus
                      __typename

                      ... on MediaImage {
                        image {
                          url
                          width
                          height
                        }
                        originalSource {
                          fileSize
                        }
                        mimeType
                      }

                      ... on GenericFile {
                        url
                        originalFileSize
                        mimeType
                      }

                      ... on Video {
                        originalSource {
                          url
                          fileSize
                          width
                          height
                          format
                          mimeType
                        }
                        preview {
                          image {
                            url
                            width
                            height
                          }
                        }
                      }

                      ... on Model3d {
                        preview {
                          image {
                            url
                            width
                            height
                          }
                        }
                      }
                    }
                  }

                  pageInfo {
                    hasNextPage
                    endCursor
                  }
                }
              }
            `,
            {
              variables: {
                first: 100,
                after,
              },
            }
          ),
        {
          operation: "GetShopifyFiles",
          shopDomain,
          maxInlineRetries: 2,
          inlineWaitCapMs: 2500,
          signal,
        }
      );

      if (json.errors && json.errors.length > 0) {
        throw new Error(
          json.errors.map((error) => error.message).join(", ") || "Unable to load Shopify files."
        );
      }

      const edges = json.data?.files?.edges ?? [];
      const pageFiles: ShopifyFile[] = [];
      for (const edge of edges) {
        if (edge?.node) {
          pageFiles.push(normalizeShopifyFile(edge.node));
        }
      }

      return {
        items: pageFiles,
        pageInfo: json.data?.files?.pageInfo,
      };
    },
  });

  if (result.error) {
    const formattedError =
      result.errorCode === "THROTTLED" ||
      result.errorCode === "HTTP_429" ||
      result.errorCode === "SHOP_COOLDOWN"
        ? `Shopify API rate limit reached while loading files${
            result.pagesFetched > 0 ? " (showing partially loaded files)" : ""
          }. Waiting ${Math.max(1, Math.ceil((result.retryAfterMs || 5000) / 1000))}s before retrying.`
        : result.error;
    return {
      files: result.items,
      filesError: formattedError,
      filesTruncated: result.hasMore,
    };
  }

  return {
    files: result.items,
    filesError: null,
    filesTruncated: result.hasMore,
  };
}

async function populateMissingFileSizesBounded(
  files: ShopifyFile[],
  optimizationsMap: Record<string, OptimizedFileInfo>
): Promise<void> {
  const needsHeadProbe: ShopifyFile[] = [];

  for (const file of files) {
    const opt = optimizationsMap[file.id];
    if (opt && opt.originalSize) {
      file.fileSize = opt.originalSize;
      continue;
    }
    if (
      file.fileSize === null &&
      file.url &&
      validateSafeDownloadUrl(file.url).valid &&
      needsHeadProbe.length < MAX_SSR_HEAD_PROBES
    ) {
      needsHeadProbe.push(file);
    }
  }

  for (let i = 0; i < needsHeadProbe.length; i += SSR_HEAD_CONCURRENCY) {
    const batch = needsHeadProbe.slice(i, i + SSR_HEAD_CONCURRENCY);
    await Promise.allSettled(
      batch.map(async (file) => {
        try {
          const headRes = await fetch(file.url!, {
            method: "HEAD",
            signal: AbortSignal.timeout(2500),
          });
          const len = headRes.headers.get("content-length");
          if (len) {
            const bytes = parseInt(len, 10);
            if (!isNaN(bytes) && bytes > 0) {
              file.fileSize = bytes;
            }
          }
        } catch {
          // ignore network timeout
        }
      })
    );
  }
}

export const loader = async ({ request }: LoaderFunctionArgs): Promise<LoaderData> => {
  const { admin, session } = await authenticate.admin(request);
  let productError: string | null = null;
  let filesError: string | null = null;
  let products: ShopifyProductNode[] = [];
  let files: ShopifyFile[] = [];
  let productsTruncated = false;
  let filesTruncated = false;

  try {
    let shopLoaded = false;
    const productsResult = await paginateShopifyConnection<ShopifyProductNode>({
      maxPages: MAX_SSR_PRODUCT_PAGES,
      maxItems: MAX_SSR_PRODUCTS,
      interPageDelayMs: 50,
      signal: request.signal,
      fetchPage: async (after) => {
        const responseJson = await executeShopifyGraphQLWithRetry<GraphqlProductsResponse>(
          () =>
            admin.graphql(
              `#graphql
                query GetDashboardProducts($first: Int!, $after: String) {
                  shop {
                    name
                    myshopifyDomain
                  }
                  products(first: $first, after: $after) {
                    pageInfo {
                      hasNextPage
                      endCursor
                    }
                    nodes {
                      id
                      title
                      handle
                      status
                      vendor
                      productType
                      images(first: 50) {
                        nodes {
                          id
                          url
                          altText
                          width
                          height
                        }
                      }
                    }
                  }
                }
              `,
              { variables: { first: 50, after } }
            ),
          {
            operation: "GetDashboardProducts",
            shopDomain: session.shop,
            maxInlineRetries: 2,
            inlineWaitCapMs: 2500,
            signal: request.signal,
          }
        );

        if (responseJson.errors && responseJson.errors.length > 0) {
          throw new Error(`Shopify GraphQL error: ${getGraphqlErrorMessage(responseJson)}`);
        }

        if (responseJson.data?.shop) {
          shopLoaded = true;
        }

        return {
          items: responseJson.data?.products?.nodes ?? [],
          pageInfo: responseJson.data?.products?.pageInfo,
        };
      },
    });

    products = productsResult.items;
    productsTruncated = productsResult.hasMore;

    if (productsResult.error) {
      if (
        productsResult.errorCode === "THROTTLED" ||
        productsResult.errorCode === "HTTP_429" ||
        productsResult.errorCode === "SHOP_COOLDOWN"
      ) {
        productError = `Shopify API rate limit reached while loading products. Waiting ${Math.max(
          1,
          Math.ceil((productsResult.retryAfterMs || 5000) / 1000)
        )}s before retrying.`;
      } else {
        productError = sanitizeErrorMessage(
          productsResult.error,
          "Unable to load Shopify product data."
        );
      }
    } else if (!shopLoaded && productsResult.pagesFetched === 0) {
      productError = "Unable to load Shopify store information.";
    }
  } catch (error) {
    if (error instanceof ShopifyThrottledError) {
      const retrySec = Math.max(1, Math.ceil((error.retryAfterMs || 5000) / 1000));
      productError = `Shopify API rate limit reached. Waiting ${retrySec}s before retrying.`;
    } else {
      productError = sanitizeErrorMessage(error, "Unable to load Shopify product data.");
    }
  }

  try {
    const filesResult = await fetchAllShopifyFiles(admin, session.shop, request.signal);
    files = filesResult.files;
    filesTruncated = filesResult.filesTruncated;
    filesError = filesResult.filesError
      ? sanitizeErrorMessage(
          getFilesAccessErrorMessage(filesResult.filesError),
          "Unable to load Shopify files."
        )
      : null;
  } catch (error) {
    const fallbackMessage = error instanceof Error ? error.message : "Unable to load Shopify files.";
    filesError = sanitizeErrorMessage(getFilesAccessErrorMessage(fallbackMessage), "Unable to load Shopify files.");
    console.error("Shopify files fetch failed", error);
  }

  const optimizationsMap: Record<string, OptimizedFileInfo> = {};
  let optimizedImages = 0;
  let totalSavedBytes = 0;
  let historyRecords: HistoryRecord[] = [];

  try {
    const [completedAggregates, optimizations] = await Promise.all([
      prisma.imageOptimization.aggregate({
        where: {
          shop: session.shop,
          status: "COMPLETED",
        },
        _count: { id: true },
        _sum: { savedBytes: true },
      }),
      prisma.imageOptimization.findMany({
        where: {
          shop: session.shop,
        },
        orderBy: {
          updatedAt: "desc",
        },
        take: 500,
      }),
    ]);

    optimizedImages = completedAggregates._count?.id ?? 0;
    totalSavedBytes = completedAggregates._sum?.savedBytes ?? 0;

    historyRecords = optimizations.slice(0, 250).map((opt) => ({
      id: opt.id,
      fileId: opt.fileId,
      originalFileName: opt.originalFileName,
      optimizedFileName: opt.optimizedFileName,
      originalUrl: opt.originalUrl,
      optimizedUrl: opt.optimizedUrl,
      originalSize: opt.originalSize,
      optimizedSize: opt.optimizedSize,
      savedBytes: opt.savedBytes,
      savedPercentage: opt.savedPercentage,
      originalFormat: opt.originalFormat,
      optimizedFormat: opt.optimizedFormat,
      originalWidth: opt.originalWidth,
      originalHeight: opt.originalHeight,
      optimizedWidth: opt.optimizedWidth,
      optimizedHeight: opt.optimizedHeight,
      status: opt.status,
      errorMessage: opt.errorMessage,
      createdAt: opt.createdAt,
      updatedAt: opt.updatedAt,
    }));

    for (const opt of optimizations) {
      optimizationsMap[opt.fileId] = {
        savedBytes: opt.savedBytes,
        savedPercentage: opt.savedPercentage,
        originalSize: opt.originalSize,
        optimizedUrl: opt.optimizedUrl,
        optimizedSize: opt.optimizedSize,
        optimizedFormat: opt.optimizedFormat,
        status: opt.status,
      };
    }
  } catch (dbErr) {
    console.error("Prisma error loading optimizations:", dbErr);
  }

  // Populate known sizes first and cap external CDN HEAD checks to avoid SSR connection storms
  await populateMissingFileSizesBounded(files, optimizationsMap);

  const spaceSavedText = formatBytes(totalSavedBytes);

  const scopeCheck = await checkShopifyFileScopes(admin, session.shop, session.scope);
  const hasWriteFiles = scopeCheck.hasWriteFiles;
  const hasReadFiles = scopeCheck.hasReadFiles;
  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const reauthUrl =
    scopeCheck.reauthUrl || `https://${session.shop}/admin/oauth/install?client_id=${apiKey}`;

  // Load persisted store settings (GET /app SSR loader stays strictly read-only; no auto-queue DB writes)
  const settings = await getStoreSettings(session.shop);

  // Load real-time optimization queue statistics
  const queueStats = await getQueueStats(session.shop);

  // Load initial analytics dataset
  let analytics: AnalyticsResponse | null = null;
  try {
    analytics = await getAnalyticsData(session.shop, { range: "30d" });
  } catch (analyticsErr) {
    console.warn("[Loader] Failed to fetch initial analytics:", analyticsErr);
  }

  // Ensure authenticated shop record is marked installed and inspect current subscription state
  let existingSub: { plan: string; status: string; currentPeriodEnd: Date | null } | null = null;
  try {
    const shopWithSub = await prisma.shop.upsert({
      where: { shopifyDomain: session.shop },
      create: { shopifyDomain: session.shop, installed: true },
      update: { installed: true, uninstalledAt: null },
      include: { subscription: true },
    });
    existingSub = shopWithSub.subscription;
  } catch (shopSyncErr) {
    console.warn("[Loader] Could not read/upsert Shop subscription:", shopSyncErr);
  }

  // Reconcile subscription state when returning from Shopify billing confirmation or if local status needs sync
  const requestUrl = new URL(request.url);
  const isBillingReturn =
    requestUrl.searchParams.get("billing") === "confirmed" ||
    requestUrl.searchParams.has("charge_id");
  let billingNotice: LoaderData["billingNotice"] = null;

  if (isBillingReturn || needsSubscriptionResync(existingSub)) {
    try {
      const syncResult = await syncSubscription(admin, session.shop);
      if (isBillingReturn) {
        if (!syncResult.synced) {
          billingNotice = {
            type: "warning",
            text: "Returned from Shopify billing. Could not confirm subscription status right now — please click Re-sync Status.",
          };
        } else if (syncResult.plan !== "FREE" && syncResult.status === "ACTIVE") {
          billingNotice = {
            type: "success",
            text: `${getPlanConfig(syncResult.plan).name} plan confirmed and active (${getPlanConfig(syncResult.plan).monthlyImageLimit.toLocaleString()} images/month).`,
          };
        } else {
          billingNotice = {
            type: "warning",
            text: "No active paid subscription was confirmed by Shopify. Your store remains on the Free plan.",
          };
        }
      }
    } catch (syncErr) {
      console.warn("[Loader] Subscription confirmation sync warning:", syncErr);
      if (isBillingReturn) {
        billingNotice = {
          type: "warning",
          text: "Returned from Shopify billing. Please click Re-sync Status to verify your active plan.",
        };
      }
    }
  }

  // Load monthly usage information safely for dashboard SSR
  let usage: MonthlyUsageInfo;
  try {
    usage = await getMonthlyUsage(session.shop);
  } catch (usageErr) {
    console.warn("[Loader] Monthly usage unavailable during SSR:", usageErr);
    const now = new Date();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59, 999));
    usage = {
      used: 0,
      limit: 100,
      remaining: 0,
      percentage: 0,
      plan: "FREE",
      status: "UNKNOWN",
      isActivePaidPlan: false,
      isPendingConfirmation: false,
      isApproachingLimit: false,
      isNearLimit: false,
      isLimitReached: false,
      periodStart: start,
      periodEnd: end,
      formattedPeriodStart: start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
      formattedPeriodEnd: end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
    };
  }

  const shopName = session.shop;
  const shopDomain = session.shop;
  const totalProducts = products.length;
  const totalFiles = files.length;
  const totalImages = files.filter((file) => file.type === "IMAGE").length;
  const error = productError ?? filesError ?? null;

  return {
    shopName,
    shopDomain,
    connected: true,
    error,
    filesError,
    filesTruncated,
    productsTruncated,
    hasWriteFiles,
    hasReadFiles,
    reauthUrl,
    totalProducts,
    totalFiles,
    totalImages,
    optimizedImages,
    spaceSavedBytes: totalSavedBytes,
    spaceSavedText,
    products,
    files,
    optimizationsMap,
    history: historyRecords,
    settings,
    queueStats,
    analytics,
    usage,
    billingNotice,
    initialTab: isBillingReturn ? "BILLING" : "DASHBOARD",
  };
};

export default function Index() {
  const loaderData = (useLoaderData<typeof loader>() || {}) as Partial<LoaderData>;
  const shopDomain = loaderData.shopDomain || "";
  const error = loaderData.error ?? null;
  const totalProducts = loaderData.totalProducts ?? 0;
  const totalImages = loaderData.totalImages ?? 0;
  const initialFiles = loaderData.files || [];
  const initialOptimizationsMap = loaderData.optimizationsMap || {};
  const initialHistory = loaderData.history || [];
  const initialSettings: OptimizationSettings = loaderData.settings || {
    outputFormat: "webp",
    quality: 80,
    autoOptimize: false,
    preserveDimensions: true,
    maxWidth: null,
    skipLargerFiles: true,
  };
  const queueStats: QueueStatistics = loaderData.queueStats || {
    pending: 0,
    processing: 0,
    completed: 0,
    failed: 0,
    cancelled: 0,
    total: 0,
  };

  type TabType = "DASHBOARD" | "FILES" | "HISTORY" | "ANALYTICS" | "SETTINGS" | "BILLING";
  const [activeTab, setActiveTab] = useState<TabType>(
    loaderData.initialTab === "BILLING" ? "BILLING" : "DASHBOARD"
  );
  const [billingBanner, setBillingBanner] = useState(loaderData.billingNotice ?? null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [files, setFiles] = useState<ShopifyFile[]>(initialFiles);
  const [optimizationsMap, setOptimizationsMap] = useState<Record<string, OptimizedFileInfo>>(
    initialOptimizationsMap
  );
  const [history, setHistory] = useState<HistoryRecord[]>(initialHistory);
  const [settings, setSettings] = useState<OptimizationSettings>(initialSettings);
  const [queueStatsState, setQueueStatsState] = useState<QueueStatistics>(queueStats);
  const [syncing, setSyncing] = useState(false);
  const [focusFileId, setFocusFileId] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<{
    text: string;
    type: "success" | "warning" | "error";
    resumeCursors?: {
      productCursor: string | null;
      filesCursor: string | null;
      hasMoreProducts?: boolean;
      hasMoreFiles?: boolean;
    };
  } | null>(null);

  const revalidator = useRevalidator();

  useEffect(() => {
    if (loaderData.files) setFiles(loaderData.files);
  }, [loaderData.files]);

  useEffect(() => {
    if (loaderData.optimizationsMap) setOptimizationsMap(loaderData.optimizationsMap);
  }, [loaderData.optimizationsMap]);

  useEffect(() => {
    if (loaderData.history) setHistory(loaderData.history);
  }, [loaderData.history]);

  useEffect(() => {
    if (loaderData.settings) setSettings(loaderData.settings);
  }, [loaderData.settings]);

  useEffect(() => {
    if (loaderData.queueStats) setQueueStatsState(loaderData.queueStats);
  }, [loaderData.queueStats]);

  const pendingJobs = queueStatsState?.pending ?? 0;
  const processingJobs = queueStatsState?.processing ?? 0;

  // Poll queue stats and live optimizations while jobs are running
  useEffect(() => {
    if (pendingJobs === 0 && processingJobs === 0) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/sync-products");
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            if (data.queueStats) {
              setQueueStatsState(data.queueStats);
            }
            if (data.optimizationsMap) {
              setOptimizationsMap((prev) => ({
                ...prev,
                ...data.optimizationsMap,
              }));
            }
            // When queue completes, refresh files and SEO data from Shopify
            if (data.queueStats?.pending === 0 && data.queueStats?.processing === 0) {
              revalidator.revalidate();
            }
          }
        }
      } catch {
        // silent poll error
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [pendingJobs, processingJobs, revalidator]);

  // When user returns to the app tab, auto-revalidate
  useEffect(() => {
    const handleFocus = () => {
      revalidator.revalidate();
    };

    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [revalidator]);

  // Calculate live statistics accurately, preserving DB aggregates beyond the SSR 500-item map
  const optimizationsMapSafe = optimizationsMap || {};
  const filesSafe = files || [];

  const initialMapCompleted = Object.values(initialOptimizationsMap).filter(
    (opt) => opt?.status === "COMPLETED"
  ).length;
  const initialMapSavedBytes = Object.values(initialOptimizationsMap).reduce(
    (sum, opt) => (opt?.status === "COMPLETED" && opt.savedBytes > 0 ? sum + opt.savedBytes : sum),
    0
  );
  const extraDbCompleted = Math.max(
    0,
    (loaderData.optimizedImages ?? initialMapCompleted) - initialMapCompleted
  );
  const extraDbSavedBytes = Math.max(
    0,
    (loaderData.spaceSavedBytes ?? initialMapSavedBytes) - initialMapSavedBytes
  );

  const optimizedCount =
    extraDbCompleted +
    Object.values(optimizationsMapSafe).filter((opt) => opt?.status === "COMPLETED").length;

  const liveSavedBytes =
    extraDbSavedBytes +
    Object.values(optimizationsMapSafe).reduce((sum, opt) => {
      return opt?.status === "COMPLETED" && opt.savedBytes > 0 ? sum + opt.savedBytes : sum;
    }, 0);

  const liveSpaceSavedText = formatBytes(liveSavedBytes);

  // SEO Dashboard Calculations
  const imageFiles = filesSafe.filter((f) => f.type === "IMAGE");
  const imagesWithAltCount = imageFiles.filter((f) => f.alt && f.alt.trim().length > 0).length;
  const missingAltCount = imageFiles.length - imagesWithAltCount;

  const totalSeoScore = imageFiles.reduce((acc, f) => {
    const isOpt = optimizationsMapSafe[f.id]?.status === "COMPLETED";
    const analysis = analyzeImageSeo({
      name: f.name,
      alt: f.alt,
      url: f.url,
      fileSize: optimizationsMapSafe[f.id]?.optimizedSize || f.fileSize,
      width: f.width,
      height: f.height,
      isOptimized: isOpt,
      format: optimizationsMapSafe[f.id]?.optimizedFormat || f.name,
    });
    return acc + analysis.score;
  }, 0);

  const averageSeoScore = imageFiles.length > 0 ? Math.round(totalSeoScore / imageFiles.length) : 0;

  // Handle successful optimization from single or bulk flow
  const handleOptimizationSuccess = (result: ReplaceSuccessData) => {
    setOptimizationsMap((prev) => ({
      ...prev,
      [result.fileId]: {
        savedBytes: result.savedBytes,
        savedPercentage: result.savedPercentage,
        originalSize: result.originalSize,
        optimizedUrl: result.optimizedUrl,
        optimizedSize: result.optimizedSize,
        optimizedFormat: result.optimizedFormat,
        status: "COMPLETED",
      },
    }));

    setHistory((prev) => {
      const existingIdx = prev.findIndex((h) => h.fileId === result.fileId);
      const newRecord: HistoryRecord = {
        id: result.fileId,
        fileId: result.fileId,
        originalFileName: result.originalFileName,
        optimizedFileName: result.optimizedFileName,
        originalUrl: result.originalUrl,
        optimizedUrl: result.optimizedUrl,
        originalSize: result.originalSize,
        optimizedSize: result.optimizedSize,
        savedBytes: result.savedBytes,
        savedPercentage: result.savedPercentage,
        originalFormat: result.originalFormat,
        optimizedFormat: result.optimizedFormat,
        originalWidth: result.originalWidth,
        originalHeight: result.originalHeight,
        optimizedWidth: result.optimizedWidth,
        optimizedHeight: result.optimizedHeight,
        status: "COMPLETED",
        errorMessage: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = newRecord;
        return updated;
      }
      return [newRecord, ...prev];
    });

    setFiles((prev) =>
      prev.map((f) =>
        f.id === result.fileId
          ? {
            ...f,
            url: result.optimizedUrl || f.url,
            fileSize: result.optimizedSize || f.fileSize,
            fileStatus: "OPTIMIZED",
          }
          : f
      )
    );
  };

  const handleRetryHistoryItem = (record?: HistoryRecord) => {
    if (record?.fileId) {
      setFocusFileId(record.fileId);
    }
    setActiveTab("FILES");
  };

  const handleSyncProducts = async (resume?: {
    productCursor?: string | null;
    filesCursor?: string | null;
  }) => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/sync-products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          forceQueue: true,
          ...(resume?.productCursor ? { productCursor: resume.productCursor } : {}),
          ...(resume?.filesCursor ? { filesCursor: resume.filesCursor } : {}),
        }),
      });
      const data = await res.json();
      if (res.status === 429 || data.code === "SHOPIFY_THROTTLED") {
        const waitSec = data.retryAfterSeconds || 5;
        setSyncMessage({
          type: "warning",
          text:
            data.error ||
            `Waiting for Shopify API rate limit (${waitSec}s)... Please click Sync again shortly.`,
        });
      } else if (data.success) {
        const isPartial =
          data.status === "partial" ||
          data.partialFailure ||
          data.truncated ||
          Boolean(data.resumeCursors?.hasMoreProducts || data.resumeCursors?.hasMoreFiles);
        setSyncMessage({
          type: isPartial ? "warning" : "success",
          text: data.message || `Synced ${data.productsSynced} products. ${data.jobsQueued} jobs queued.`,
          resumeCursors: isPartial ? data.resumeCursors : undefined,
        });
        if (data.queueStats) {
          setQueueStatsState(data.queueStats);
        }
        revalidator.revalidate();
      } else {
        setSyncMessage({
          type: "error",
          text: data.error || "Failed to sync products.",
        });
      }
    } catch (err: unknown) {
      setSyncMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Sync request failed.",
      });
    } finally {
      setSyncing(false);
    }
  };

  const isQueueActive = (queueStatsState?.pending ?? 0) > 0 || (queueStatsState?.processing ?? 0) > 0;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const tabTitles: Record<TabType, string> = {
    DASHBOARD: "Dashboard Overview",
    FILES: "Store Images",
    HISTORY: "Optimization History",
    ANALYTICS: "Performance Analytics",
    SETTINGS: "Optimization Settings",
    BILLING: "Subscription & Billing",
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        maxHeight: "100vh",
        background: "#f8fafc",
        fontFamily: "var(--font-sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif)",
        color: "#0f172a",
        width: "100%",
        maxWidth: "100%",
        overflow: "hidden",
      }}
    >
      {/* Modern Fixed/Drawer Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        filesCount={files.length}
        historyCount={history.length}
        usage={loaderData.usage}
        shopDomain={shopDomain}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        onOpenHelp={() => setIsHelpModalOpen(true)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", minWidth: 0, maxWidth: "100%", overflow: "hidden" }}>
        {/* Top Header */}
        <Header
          activeTabTitle={tabTitles[activeTab]}
          shopDomain={shopDomain}
          autoOptimize={settings.autoOptimize}
          onSync={() => void handleSyncProducts()}
          syncing={syncing}
          onToggleMobileMenu={() => setIsMobileSidebarOpen((prev) => !prev)}
          onOpenHelp={() => setIsHelpModalOpen(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebarCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          queueStats={queueStatsState}
          usagePercentage={loaderData.usage?.percentage ?? 0}
          onNavigateTab={setActiveTab}
        />

        {/* Scrollable Main Content Container */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            WebkitOverflowScrolling: "touch",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <main className="app-container" style={{ flex: 1, boxSizing: "border-box" }}>
            {/* Error Banner */}
            {error && (
              <div
                role="alert"
                style={{
                  marginBottom: "18px",
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#991b1b",
                  padding: "14px 18px",
                  borderRadius: "14px",
                  fontSize: "13px",
                  fontWeight: 600,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                  <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => revalidator.revalidate()}
                  loading={revalidator.state === "loading"}
                >
                  Retry
                </Button>
              </div>
            )}

            {/* Shopify Permission Banner */}
            {loaderData.hasWriteFiles === false && (
              <div
                style={{
                  marginBottom: "20px",
                  background: "#fffbeb",
                  border: "1px solid #fde68a",
                  color: "#92400e",
                  padding: "16px 20px",
                  borderRadius: "14px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "14px",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: "14px", color: "#78350f", marginBottom: "3px" }}>
                    Shopify File Permission Required
                  </div>
                  <div style={{ fontSize: "12px", color: "#92400e" }}>
                    The app requires the <code>write_files</code> permission to replace and optimize store images.
                  </div>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  icon={<Zap size={14} />}
                  onClick={() => {
                    const target = loaderData.reauthUrl || `https://${shopDomain}/admin/oauth/install`;
                    try {
                      if (window.top && window.top !== window) {
                        window.top.location.href = target;
                      } else {
                        window.location.href = target;
                      }
                    } catch {
                      window.open(target, "_top");
                    }
                  }}
                >
                  Grant write_files Scope
                </Button>
              </div>
            )}

            {/* Shopify Billing Confirmation Banner */}
            {billingBanner && (
              <div
                role="status"
                style={{
                  marginBottom: "18px",
                  padding: "12px 18px",
                  borderRadius: "12px",
                  fontSize: "13px",
                  fontWeight: 700,
                  background:
                    billingBanner.type === "success"
                      ? "#f0fdf4"
                      : billingBanner.type === "warning"
                        ? "#fffbeb"
                        : "#fef2f2",
                  border:
                    billingBanner.type === "success"
                      ? "1px solid #bbf7d0"
                      : billingBanner.type === "warning"
                        ? "1px solid #fde68a"
                        : "1px solid #fecaca",
                  color:
                    billingBanner.type === "success"
                      ? "#15803d"
                      : billingBanner.type === "warning"
                        ? "#92400e"
                        : "#991b1b",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <span>{billingBanner.text}</span>
                <Button variant="ghost" size="sm" onClick={() => setBillingBanner(null)}>
                  Dismiss
                </Button>
              </div>
            )}

            {/* Sync Status Toast */}
            {syncMessage && (
              <div
                role="status"
                aria-live="polite"
                style={{
                  marginBottom: "18px",
                  padding: "12px 18px",
                  borderRadius: "12px",
                  fontSize: "13px",
                  fontWeight: 600,
                  background:
                    syncMessage.type === "success"
                      ? "#f0fdf4"
                      : syncMessage.type === "warning"
                        ? "#fffbeb"
                        : "#fef2f2",
                  border:
                    syncMessage.type === "success"
                      ? "1px solid #bbf7d0"
                      : syncMessage.type === "warning"
                        ? "1px solid #fde68a"
                        : "1px solid #fecaca",
                  color:
                    syncMessage.type === "success"
                      ? "#15803d"
                      : syncMessage.type === "warning"
                        ? "#92400e"
                        : "#991b1b",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "12px",
                  flexWrap: "wrap",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
                  {syncMessage.type === "success" ? (
                    <CheckCircle2 size={16} color="#16a34a" />
                  ) : syncMessage.type === "warning" ? (
                    <Clock size={16} color="#d97706" />
                  ) : (
                    <AlertCircle size={16} color="#dc2626" />
                  )}
                  <span>{syncMessage.text}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {(syncMessage.resumeCursors?.hasMoreProducts || syncMessage.resumeCursors?.hasMoreFiles) && (
                    <button
                      type="button"
                      disabled={syncing}
                      onClick={() =>
                        void handleSyncProducts({
                          productCursor: syncMessage.resumeCursors?.productCursor,
                          filesCursor: syncMessage.resumeCursors?.filesCursor,
                        })
                      }
                      style={{
                        background: "#d97706",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        padding: "6px 12px",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: syncing ? "not-allowed" : "pointer",
                      }}
                    >
                      {syncing ? "Syncing..." : "Continue Sync"}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Dismiss sync notice"
                    onClick={() => setSyncMessage(null)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontSize: "14px" }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {/* TAB VIEW: DASHBOARD */}
            {activeTab === "DASHBOARD" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {/* Dashboard Hero Banner */}
                <div
                  style={{
                    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                    borderRadius: "18px",
                    padding: "24px 28px",
                    color: "#ffffff",
                    boxShadow: "0 4px 18px rgba(15, 23, 42, 0.1)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "18px",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a5b4fc", marginBottom: "4px" }}>
                      Performance Overview
                    </div>
                    <h2 style={{ margin: 0, fontSize: "22px", fontWeight: 800, letterSpacing: "-0.025em" }}>
                      {getGreeting()} — Store Image Health
                    </h2>
                    <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: "#cbd5e1", maxWidth: "560px", lineHeight: 1.5 }}>
                      Compress store images safely to WebP or AVIF, monitor SEO alt text coverage, and track real bandwidth savings.
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <Button
                      variant="primary"
                      size="md"
                      icon={<Sparkles size={15} />}
                      onClick={() => setActiveTab("FILES")}
                    >
                      Optimize Images
                    </Button>

                    <Button
                      variant="secondary"
                      size="md"
                      icon={<ChartNoAxesCombined size={15} />}
                      onClick={() => setActiveTab("ANALYTICS")}
                      style={{
                        background: "rgba(255, 255, 255, 0.1)",
                        color: "#ffffff",
                        border: "1px solid rgba(255, 255, 255, 0.22)",
                      }}
                    >
                      View Analytics
                    </Button>
                  </div>
                </div>

                {/* Quick Actions Row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(185px, 1fr))",
                    gap: "12px",
                  }}
                >
                  {[
                    { title: "Optimize Images", desc: "Select & compress files", icon: Images, tab: "FILES" as TabType },
                    { title: "Optimization History", desc: "Audit logs & status", icon: HistoryIcon, tab: "HISTORY" as TabType },
                    { title: "Analytics Overview", desc: "Storage & bandwidth saved", icon: ChartNoAxesCombined, tab: "ANALYTICS" as TabType },
                    { title: "Compression Settings", desc: "Quality & auto-rules", icon: Settings2, tab: "SETTINGS" as TabType },
                    { title: "Plans & Usage", desc: "Manage subscription limit", icon: CreditCard, tab: "BILLING" as TabType },
                  ].map((act) => {
                    const IconComp = act.icon;
                    return (
                      <button
                        key={act.title}
                        type="button"
                        className="s-card-interactive"
                        onClick={() => setActiveTab(act.tab)}
                        style={{
                          padding: "13px 15px",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          textAlign: "left",
                        }}
                      >
                        <div
                          aria-hidden="true"
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "10px",
                            background: "#eef2ff",
                            color: "#4f46e5",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <IconComp size={17} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>{act.title}</div>
                          <div style={{ fontSize: "11px", color: "#64748b" }}>{act.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* KPI Metric Cards */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
                  <MetricCard
                    label="Total Images"
                    value={totalImages}
                    icon={<Images size={18} />}
                    subtext={`Across ${totalProducts} products & store files`}
                    tone="neutral"
                    loading={revalidator.state === "loading"}
                  />

                  <MetricCard
                    label="Optimized Images"
                    value={optimizedCount}
                    icon={<ShieldCheck size={18} />}
                    subtext={`${totalImages > 0 ? Math.min(100, Math.round((optimizedCount / totalImages) * 100)) : 0}% store catalog compressed`}
                    tone="success"
                    loading={revalidator.state === "loading"}
                  />

                  <MetricCard
                    label="Storage Saved"
                    value={liveSpaceSavedText}
                    icon={<HardDrive size={18} />}
                    subtext="Bandwidth & CDN disk reduction"
                    tone="primary"
                  />

                  <MetricCard
                    label="Average SEO Score"
                    value={`${averageSeoScore}/100`}
                    icon={<TrendingUp size={18} />}
                    subtext={missingAltCount > 0 ? `${missingAltCount} missing alt tags` : "All alt tags populated"}
                    tone={averageSeoScore >= 80 ? "success" : averageSeoScore >= 50 ? "warning" : "danger"}
                  />
                </div>

                {/* Optimization Queue Live Status Card */}
                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "16px",
                    padding: "20px 22px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "10px",
                          background: "#eef2ff",
                          color: "#4f46e5",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Zap size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>
                          Live Optimization Queue
                        </div>
                        <div style={{ fontSize: "12px", color: "#64748b" }}>
                          Background worker processing pipeline
                        </div>
                      </div>
                    </div>
                    {isQueueActive && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          border: "1px solid #bfdbfe",
                          padding: "4px 10px",
                          borderRadius: "9999px",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                      >
                        <Loader2 size={12} className="animate-spin" />
                        Worker Active
                      </span>
                    )}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "12px" }}>
                    <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "12px", padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, color: "#92400e", textTransform: "uppercase" }}>
                        <Clock size={12} />
                        <span>Pending</span>
                      </div>
                      <div style={{ fontSize: "22px", fontWeight: 800, color: "#78350f", marginTop: "4px" }}>
                        {queueStatsState?.pending ?? 0}
                      </div>
                    </div>

                    <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: "12px", padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, color: "#1e40af", textTransform: "uppercase" }}>
                        <Loader2 size={12} className={isQueueActive ? "animate-spin" : ""} />
                        <span>Processing</span>
                      </div>
                      <div style={{ fontSize: "22px", fontWeight: 800, color: "#1d4ed8", marginTop: "4px" }}>
                        {queueStatsState?.processing ?? 0}
                      </div>
                    </div>

                    <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: "12px", padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, color: "#166534", textTransform: "uppercase" }}>
                        <CheckCircle2 size={12} />
                        <span>Completed</span>
                      </div>
                      <div style={{ fontSize: "22px", fontWeight: 800, color: "#15803d", marginTop: "4px" }}>
                        {queueStatsState?.completed ?? 0}
                      </div>
                    </div>

                    <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, color: "#991b1b", textTransform: "uppercase" }}>
                        <AlertCircle size={12} />
                        <span>Failed</span>
                      </div>
                      <div style={{ fontSize: "22px", fontWeight: 800, color: "#b91c1c", marginTop: "4px" }}>
                        {queueStatsState?.failed ?? 0}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Analytics Overview embedded in Dashboard */}
                <AnalyticsDashboard
                  initialAnalytics={loaderData.analytics || null}
                  shopDomain={shopDomain}
                  isQueueRunning={isQueueActive}
                />
              </div>
            )}

            {/* TAB VIEW: FILES */}
            {activeTab === "FILES" && (
              <ShopifyFilesGrid
                files={files}
                filesError={loaderData.filesError ?? null}
                shopDomain={shopDomain}
                optimizationsMap={optimizationsMap}
                onOptimizationSuccess={handleOptimizationSuccess}
                onAltTextUpdated={(fileId, newAlt) => {
                  setFiles((prev) =>
                    prev.map((f) => (f.id === fileId ? { ...f, alt: newAlt } : f))
                  );
                }}
                onSync={() => void handleSyncProducts()}
                syncing={syncing}
                focusFileId={focusFileId}
                onClearFocusFileId={() => setFocusFileId(null)}
                format={settings.outputFormat}
                quality={settings.quality}
                preserveDimensions={settings.preserveDimensions}
                maxWidth={settings.maxWidth ?? undefined}
              />
            )}

            {/* TAB VIEW: HISTORY */}
            {activeTab === "HISTORY" && (
              <OptimizationHistoryTable
                history={history}
                onRetry={handleRetryHistoryItem}
              />
            )}

            {/* TAB VIEW: ANALYTICS */}
            {activeTab === "ANALYTICS" && (
              <AnalyticsDashboard
                initialAnalytics={loaderData.analytics || null}
                shopDomain={shopDomain}
                isQueueRunning={isQueueActive}
              />
            )}

            {/* TAB VIEW: BILLING */}
            {activeTab === "BILLING" && loaderData.usage && (
              <BillingCard
                usage={loaderData.usage}
                shopDomain={shopDomain}
                onPlanChanged={() => revalidator.revalidate()}
              />
            )}

            {/* TAB VIEW: SETTINGS */}
            {activeTab === "SETTINGS" && (
              <OptimizationSettingsCard
                settings={settings}
                onChange={setSettings}
                plan={loaderData.usage?.plan}
                onNavigateBilling={() => setActiveTab("BILLING")}
              />
            )}
          </main>
        </div>
      </div>

      {/* Global Help Modal */}
      <HelpModal
        isOpen={isHelpModalOpen}
        onClose={() => setIsHelpModalOpen(false)}
      />
    </div>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
