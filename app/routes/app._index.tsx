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
import { getQueueStats, triggerOptimizationQueue, type QueueStatistics } from "../services/queue.server";
import { getAnalyticsData, type AnalyticsResponse } from "../services/analytics.server";
import { AnalyticsDashboard } from "../components/AnalyticsDashboard";
import { getMonthlyUsage, syncSubscription, type MonthlyUsageInfo } from "../services/billing.server";
import { BillingCard } from "../components/BillingCard";
import { formatBytes } from "../utils/formatters";
import { analyzeImageSeo } from "../utils/seoAnalyzer";
import { sanitizeErrorMessage } from "../utils/security.server";
import { MetricCard } from "../components/ui/MetricCard";
import { Sidebar } from "../components/layout/Sidebar";
import { Header } from "../components/layout/Header";
import { HelpModal } from "../components/HelpModal";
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

async function fetchAllShopifyFiles(admin: {
  graphql: (query: string, options?: { variables?: Record<string, unknown> }) => Promise<Response>;
}): Promise<{ files: ShopifyFile[]; filesError: string | null }> {
  const allFiles: ShopifyFile[] = [];
  let hasNextPage = true;
  let after: string | null = null;

  while (hasNextPage) {
    const response = await admin.graphql(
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
      },
    );

    const json = (await response.json()) as GraphqlFilesResponse;

    if (json.errors) {
      console.error("Shopify Files GraphQL errors:", JSON.stringify(json.errors, null, 2));
      return {
        files: [],
        filesError: json.errors.map((error) => error.message).join(", ") || "Unable to load Shopify files.",
      };
    }

    const edges = json.data?.files?.edges ?? [];
    const pageInfo = json.data?.files?.pageInfo;

    for (const edge of edges) {
      const node = edge?.node;
      if (node) {
        allFiles.push(normalizeShopifyFile(node));
      }
    }

    hasNextPage = Boolean(pageInfo?.hasNextPage);
    after = pageInfo?.endCursor ?? null;

    if (!hasNextPage) {
      break;
    }
  }

  return {
    files: allFiles,
    filesError: null,
  };
}

export const loader = async ({ request }: LoaderFunctionArgs): Promise<LoaderData> => {
  const { admin, session } = await authenticate.admin(request);
  let productError: string | null = null;
  let filesError: string | null = null;
  let products: ShopifyProductNode[] = [];
  let files: ShopifyFile[] = [];

  try {
    const productResponse = await admin.graphql(`
      query {
        shop {
          name
          myshopifyDomain
        }
        products(first: 50) {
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
    `);

    const responseJson = (await productResponse.json()) as GraphqlProductsResponse;

    if (responseJson.errors) {
      productError = `Shopify GraphQL error: ${getGraphqlErrorMessage(responseJson)}`;
    } else {
      const shop = responseJson.data?.shop;
      products = responseJson.data?.products?.nodes ?? [];

      if (!shop) {
        productError = "Unable to load Shopify store information.";
      }
    }
  } catch (error) {
    productError = sanitizeErrorMessage(error, "Unable to load Shopify product data.");
  }

  try {
    const filesResult = await fetchAllShopifyFiles(admin);
    files = filesResult.files;
    filesError = filesResult.filesError
      ? sanitizeErrorMessage(filesResult.filesError, "Unable to load Shopify files.")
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
    const optimizations = await prisma.imageOptimization.findMany({
      where: {
        shop: session.shop,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    historyRecords = optimizations.map((opt) => ({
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
      if (opt.status === "COMPLETED") {
        optimizedImages += 1;
        if (opt.savedBytes > 0) {
          totalSavedBytes += opt.savedBytes;
        }
      }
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

  // Ensure every file has real size populated via optimizations or parallel HEAD request
  await Promise.allSettled(
    files.map(async (file) => {
      const opt = optimizationsMap[file.id];
      if (opt && opt.originalSize) {
        file.fileSize = opt.originalSize;
        return;
      }
      if (file.fileSize === null && file.url) {
        try {
          const headRes = await fetch(file.url, {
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
      }
    })
  );

  const spaceSavedText = formatBytes(totalSavedBytes);

  const scopeCheck = await checkShopifyFileScopes(admin, session.shop, session.scope);
  const hasWriteFiles = scopeCheck.hasWriteFiles;
  const hasReadFiles = scopeCheck.hasReadFiles;
  const apiKey = process.env.SHOPIFY_API_KEY || "";
  const reauthUrl =
    scopeCheck.reauthUrl || `https://${session.shop}/admin/oauth/install?client_id=${apiKey}`;

  // Load persisted store settings
  const settings = await getStoreSettings(session.shop);

  // If Automatic Optimization is enabled, auto-queue any unoptimized images in files
  if (settings.autoOptimize && hasWriteFiles) {
    const unoptimizedFiles = files.filter(
      (f) => f.type === "IMAGE" && f.url && (!optimizationsMap[f.id] || optimizationsMap[f.id].status !== "COMPLETED")
    );

    if (unoptimizedFiles.length > 0) {
      try {
        const shopRecord = await prisma.shop.upsert({
          where: { shopifyDomain: session.shop },
          create: { shopifyDomain: session.shop, installed: true },
          update: { installed: true },
        });

        const storeFilesProduct = await prisma.product.upsert({
          where: {
            shopId_shopifyProductId: {
              shopId: shopRecord.id,
              shopifyProductId: "gid://shopify/StoreFiles",
            },
          },
          create: {
            shopId: shopRecord.id,
            shopifyProductId: "gid://shopify/StoreFiles",
            title: "Store Content Files",
            status: "active",
          },
          update: {},
        });

        let queuedCount = 0;
        for (const file of unoptimizedFiles) {
          const imgRecord = await prisma.image.upsert({
            where: {
              shopId_shopifyImageId: {
                shopId: shopRecord.id,
                shopifyImageId: file.id,
              },
            },
            create: {
              shopId: shopRecord.id,
              productId: storeFilesProduct.id,
              shopifyImageId: file.id,
              shopifyMediaId: file.id,
              originalUrl: file.url!,
              originalWidth: file.width || null,
              originalHeight: file.height || null,
              status: "PENDING",
            },
            update: {
              originalUrl: file.url!,
              shopifyMediaId: file.id,
            },
          });

          const activeJob = await prisma.optimizationJob.findFirst({
            where: {
              shopId: shopRecord.id,
              imageId: imgRecord.id,
              status: { in: ["PENDING", "PROCESSING"] },
            },
          });

          if (!activeJob) {
            await prisma.optimizationJob.create({
              data: {
                shopId: shopRecord.id,
                productId: storeFilesProduct.id,
                imageId: imgRecord.id,
                status: "PENDING",
                targetFormat: settings.outputFormat === "avif" ? "avif" : "webp",
                quality: settings.quality || 80,
              },
            });
            queuedCount++;
          }
        }

        if (queuedCount > 0) {
          console.log(`[Loader Auto-Queue] Queued ${queuedCount} unoptimized files for background optimization`);
          triggerOptimizationQueue(session.shop);
        }
      } catch (autoQueueErr) {
        console.warn("[Loader Auto-Queue] Error auto-queuing files:", autoQueueErr);
      }
    }
  }

  // Load real-time optimization queue statistics
  const queueStats = await getQueueStats(session.shop);

  // Load initial analytics dataset
  let analytics: AnalyticsResponse | null = null;
  try {
    analytics = await getAnalyticsData(session.shop, { range: "30d" });
  } catch (analyticsErr) {
    console.warn("[Loader] Failed to fetch initial analytics:", analyticsErr);
  }

  // If returning from Shopify billing confirmation, sync subscription immediately
  const requestUrl = new URL(request.url);
  if (requestUrl.searchParams.get("billing") === "confirmed") {
    try {
      await syncSubscription(admin, session.shop);
    } catch (syncErr) {
      console.warn("[Loader] Subscription confirmation sync warning:", syncErr);
    }
  }

  // Load monthly usage information
  const usage = await getMonthlyUsage(session.shop);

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
  const [activeTab, setActiveTab] = useState<TabType>("DASHBOARD");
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
  const [syncMessage, setSyncMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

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

  // Calculate live statistics dynamically
  const optimizationsMapSafe = optimizationsMap || {};
  const filesSafe = files || [];

  const optimizedCount = Object.values(optimizationsMapSafe).filter(
    (opt) => opt?.status === "COMPLETED"
  ).length;

  const liveSavedBytes = Object.values(optimizationsMapSafe).reduce((sum, opt) => {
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

  const handleRetryHistoryItem = () => {
    setActiveTab("FILES");
  };

  const handleSyncProducts = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch("/api/sync-products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ forceQueue: true }),
      });
      const data = await res.json();
      if (data.success) {
        setSyncMessage({
          type: "success",
          text: data.message || `Synced ${data.productsSynced} products. ${data.jobsQueued} jobs queued.`,
        });
        if (data.queueStats) {
          setQueueStatsState(data.queueStats);
        }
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
          onSync={handleSyncProducts}
          syncing={syncing}
          onToggleMobileMenu={() => setIsMobileSidebarOpen((prev) => !prev)}
          onOpenHelp={() => setIsHelpModalOpen(true)}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebarCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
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
          <main style={{ flex: 1, maxWidth: "1320px", width: "100%", margin: "0 auto", padding: "20px 20px 48px", boxSizing: "border-box" }}>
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
                  alignItems: "center",
                  gap: "10px",
                }}
              >
                <AlertCircle size={18} color="#dc2626" />
                <span>{error}</span>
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
                <button
                  type="button"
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
                  style={{
                    background: "#4f46e5",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "9px 16px",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 2px 4px rgba(79, 70, 229, 0.25)",
                  }}
                >
                  <Zap size={14} />
                  <span>Grant write_files Scope</span>
                </button>
              </div>
            )}

            {/* Sync Status Toast */}
            {syncMessage && (
              <div
                style={{
                  marginBottom: "18px",
                  padding: "12px 18px",
                  borderRadius: "12px",
                  fontSize: "13px",
                  fontWeight: 600,
                  background: syncMessage.type === "success" ? "#f0fdf4" : "#fef2f2",
                  border: syncMessage.type === "success" ? "1px solid #bbf7d0" : "1px solid #fecaca",
                  color: syncMessage.type === "success" ? "#15803d" : "#991b1b",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {syncMessage.type === "success" ? <CheckCircle2 size={16} color="#16a34a" /> : <AlertCircle size={16} color="#dc2626" />}
                  <span>{syncMessage.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSyncMessage(null)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontSize: "14px" }}
                >
                  ✕
                </button>
              </div>
            )}

            {/* TAB VIEW: DASHBOARD */}
            {activeTab === "DASHBOARD" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                {/* Dashboard Hero Banner */}
                <div
                  style={{
                    background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                    borderRadius: "20px",
                    padding: "30px 34px",
                    color: "#ffffff",
                    boxShadow: "0 4px 20px rgba(15, 23, 42, 0.12)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "20px",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#a5b4fc", marginBottom: "6px" }}>
                      Performance Overview
                    </div>
                    <h2 style={{ margin: 0, fontSize: "26px", fontWeight: 800, letterSpacing: "-0.03em" }}>
                      {getGreeting()} 👋
                    </h2>
                    <p style={{ margin: "8px 0 0 0", fontSize: "14px", color: "#94a3b8", maxWidth: "560px", lineHeight: 1.5 }}>
                      Optimize store images and reduce page weight to accelerate storefront loading speeds and boost conversion rates.
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab("FILES")}
                      style={{
                        background: "#4f46e5",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "10px",
                        padding: "11px 20px",
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        boxShadow: "0 2px 8px rgba(79, 70, 229, 0.35)",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <Sparkles size={15} />
                      <span>Optimize Images</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("ANALYTICS")}
                      style={{
                        background: "rgba(255, 255, 255, 0.1)",
                        color: "#ffffff",
                        border: "1px solid rgba(255, 255, 255, 0.2)",
                        borderRadius: "10px",
                        padding: "11px 20px",
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <ChartNoAxesCombined size={15} />
                      <span>View Analytics</span>
                    </button>
                  </div>
                </div>

                {/* Quick Actions Row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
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
                      <div
                        key={act.title}
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveTab(act.tab)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActiveTab(act.tab);
                          }
                        }}
                        style={{
                          background: "#ffffff",
                          border: "1px solid #e2e8f0",
                          borderRadius: "14px",
                          padding: "14px 16px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = "#4f46e5";
                          e.currentTarget.style.transform = "translateY(-1px)";
                          e.currentTarget.style.boxShadow = "0 4px 12px rgba(79, 70, 229, 0.08)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "#e2e8f0";
                          e.currentTarget.style.transform = "none";
                          e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.02)";
                        }}
                      >
                        <div
                          style={{
                            width: "38px",
                            height: "38px",
                            borderRadius: "10px",
                            background: "#f1f5f9",
                            color: "#4f46e5",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <IconComp size={18} />
                        </div>
                        <div>
                          <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>{act.title}</div>
                          <div style={{ fontSize: "11px", color: "#64748b" }}>{act.desc}</div>
                        </div>
                      </div>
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
                  />

                  <MetricCard
                    label="Optimized Images"
                    value={optimizedCount}
                    icon={<ShieldCheck size={18} />}
                    subtext={`${totalImages > 0 ? Math.round((optimizedCount / totalImages) * 100) : 0}% store catalog compressed`}
                    tone="success"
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
                format={settings.outputFormat}
                quality={settings.quality}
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
