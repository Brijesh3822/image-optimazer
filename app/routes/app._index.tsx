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
import { formatBytes } from "../utils/formatters";
import { analyzeImageSeo } from "../utils/seoAnalyzer";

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
    productError = error instanceof Error ? error.message : "Unable to load Shopify product data.";
  }

  try {
    const filesResult = await fetchAllShopifyFiles(admin);
    files = filesResult.files;
    filesError = filesResult.filesError;
  } catch (error) {
    const fallbackMessage = error instanceof Error ? error.message : "Unable to load Shopify files.";
    filesError = getFilesAccessErrorMessage(fallbackMessage);
    console.error("Shopify files fetch failed", error);
  }

  let optimizationsMap: Record<string, OptimizedFileInfo> = {};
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
  };
};

export default function Index() {
  const loaderData = (useLoaderData<typeof loader>() || {}) as Partial<LoaderData>;
  const shopName = loaderData.shopName || "Store";
  const shopDomain = loaderData.shopDomain || "";
  const connected = loaderData.connected ?? true;
  const error = loaderData.error ?? null;
  const totalProducts = loaderData.totalProducts ?? 0;
  const totalFiles = loaderData.totalFiles ?? 0;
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

  const [activeTab, setActiveTab] = useState<"FILES" | "HISTORY" | "SETTINGS">("FILES");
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

  // Poll queue stats and live optimizations while jobs are running
  useEffect(() => {
    if (!queueStatsState || (queueStatsState.pending === 0 && queueStatsState.processing === 0)) {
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
  }, [queueStatsState?.pending, queueStatsState?.processing, revalidator]);

  // When user returns to the app tab (e.g. after uploading an image in Shopify Admin),
  // automatically check for new images and trigger auto-optimization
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

  const statusColor = connected ? "#10b981" : "#ef4444";
  const statusText = connected ? "Connected" : "Disconnected";


  // Handle successful optimization from single or bulk flow
  const handleOptimizationSuccess = (result: ReplaceSuccessData) => {
    // 1. Update optimizations map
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

    // 2. Prepend / update history record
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

    // 3. Update files array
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

  const handleRetryHistoryItem = (record: HistoryRecord) => {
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
    } catch (err: any) {
      setSyncMessage({
        type: "error",
        text: err?.message || "Sync request failed.",
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#edf2f7",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif",
        color: "#111827",
      }}
    >
      <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "24px" }}>
        {error && (
          <div
            style={{
              marginBottom: "16px",
              background: "rgba(239, 68, 68, 0.08)",
              border: "1px solid rgba(239, 68, 68, 0.18)",
              color: "#991b1b",
              padding: "12px 14px",
              borderRadius: "12px",
              fontSize: "14px",
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        {loaderData.hasWriteFiles === false && (
          <div
            style={{
              marginBottom: "16px",
              background: "#fffbeb",
              border: "1px solid #fde68a",
              color: "#92400e",
              padding: "16px 18px",
              borderRadius: "12px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: "14px", marginBottom: "4px" }}>
                Optimization Notice: Shopify File Permission Required
              </div>
              <div style={{ fontSize: "13px", color: "#78350f" }}>
                The app needs the <code>write_files</code> permission to update and replace images in your Shopify store.
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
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
                  background: "#047857",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 16px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ⚡ Grant Permission
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #122033 0%, #1b2a3f 100%)",
            borderRadius: "16px 16px 0 0",
            padding: "20px 24px 22px",
            color: "#ffffff",
            boxShadow: "0 12px 22px rgba(15, 23, 42, 0.08)",
          }}
        >
          <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#a5b4fc" }}>
            Dashboard overview
          </div>
          <div style={{ marginTop: "12px", fontSize: "30px", fontWeight: 800, letterSpacing: "-0.04em" }}>Image Optimizer</div>
        </div>

        {/* Store Info Card */}
        <div
          style={{
            background: "#f5f7fa",
            border: "1px solid #e4e7eb",
            borderTop: "none",
            borderRadius: "0 0 16px 16px",
            padding: "18px 20px 20px",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
            <div style={{ fontSize: "11px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#6b7280", fontWeight: 800 }}>
              Store & Automation Status
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              {/* Automatic Optimization Status Indicator */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  background: settings.autoOptimize ? "#f0fdf4" : "#f1f5f9",
                  color: settings.autoOptimize ? "#15803d" : "#64748b",
                  border: settings.autoOptimize ? "1px solid #bbf7d0" : "1px solid #cbd5e1",
                  borderRadius: "999px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: 800,
                }}
              >
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: settings.autoOptimize ? "#16a34a" : "#94a3b8",
                    display: "inline-block",
                  }}
                />
                Automatic Optimization: {settings.autoOptimize ? "ON" : "OFF"}
              </div>

              {/* Store Connection Status */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "#ecfeff",
                  color: "#0f766e",
                  border: "1px solid #a5f3fc",
                  borderRadius: "999px",
                  padding: "6px 10px",
                  fontSize: "12px",
                  fontWeight: 700,
                }}
              >
                <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: statusColor, display: "inline-block" }} />
                {statusText}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "14px" }}>
            <div style={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "14px 16px" }}>
              <div style={{ fontSize: "11px", color: "#6b7280", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px", fontWeight: 700 }}>
                Store name
              </div>
              <div style={{ fontSize: "18px", fontWeight: 700, color: "#111827" }}>{shopName}</div>
            </div>
            <div style={{ background: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "14px 16px" }}>
              <div style={{ fontSize: "11px", color: "#6b7280", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px", fontWeight: 700 }}>
                Myshopifydomain
              </div>
              <div style={{ fontSize: "18px", fontWeight: 700, color: "#111827", wordBreak: "break-word" }}>{shopDomain}</div>
            </div>
          </div>
        </div>

        {/* Dashboard Statistics Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <div style={{ fontSize: "18px", fontWeight: 700, color: "#111827" }}>Dashboard</div>
          <button
            type="button"
            onClick={handleSyncProducts}
            disabled={syncing}
            style={{
              background: syncing ? "#4b5563" : "#047857",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              padding: "10px 18px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: syncing ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 2px 4px rgba(4, 120, 87, 0.2)",
            }}
          >
            <span>{syncing ? "⏳ Syncing Store Images..." : "⚡ Sync & Optimize Products"}</span>
          </button>
        </div>

        {syncMessage && (
          <div
            style={{
              marginBottom: "16px",
              padding: "12px 16px",
              borderRadius: "10px",
              fontSize: "13px",
              fontWeight: 700,
              background: syncMessage.type === "success" ? "#f0fdf4" : "#fef2f2",
              border: syncMessage.type === "success" ? "1px solid #bbf7d0" : "1px solid #fecaca",
              color: syncMessage.type === "success" ? "#15803d" : "#991b1b",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{syncMessage.text}</span>
            <button
              type="button"
              onClick={() => setSyncMessage(null)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontSize: "14px" }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Core & SEO Statistics Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(120px, 1fr))", gap: "14px", marginBottom: "14px" }}>
          {[
            { label: "Total Products", value: totalProducts, tone: "#ffffff" },
            { label: "Total Files", value: totalFiles, tone: "#ffffff" },
            { label: "Total Images", value: totalImages, tone: "#ffffff" },
            { label: "Space Saved", value: liveSpaceSavedText, tone: "#eaf3ff" },
          ].map((stat) => (
            <div key={stat.label} style={{ background: stat.tone, border: "1px solid #e5e7eb", borderRadius: "12px", padding: "16px 14px" }}>
              <div style={{ fontSize: "11px", color: "#6b7280", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px", fontWeight: 700 }}>
                {stat.label}
              </div>
              <div style={{ fontSize: "24px", fontWeight: 800, color: "#111827" }}>{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Optimization Queue Statistics Row */}
        <div style={{ marginBottom: "14px" }}>
          <div style={{ fontSize: "12px", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#475569", marginBottom: "8px" }}>
            Optimization Queue Statistics
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(120px, 1fr))", gap: "14px" }}>
            {[
              { label: "Queue: Pending", value: queueStatsState?.pending ?? 0, tone: "#fffbeb", textTone: "#92400e" },
              { label: "Queue: Processing", value: queueStatsState?.processing ?? 0, tone: "#e0f2fe", textTone: "#0369a1" },
              { label: "Queue: Completed", value: queueStatsState?.completed ?? 0, tone: "#e8fff3", textTone: "#15803d" },
              { label: "Queue: Failed", value: queueStatsState?.failed ?? 0, tone: "#fef2f2", textTone: "#b91c1c" },
            ].map((stat) => (
              <div key={stat.label} style={{ background: stat.tone, border: "1px solid #e5e7eb", borderRadius: "12px", padding: "14px 16px" }}>
                <div style={{ fontSize: "11px", color: stat.textTone, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "6px", fontWeight: 800 }}>
                  {stat.label}
                </div>
                <div style={{ fontSize: "22px", fontWeight: 800, color: "#111827" }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(120px, 1fr))", gap: "14px", marginBottom: "24px" }}>
          {[
            { label: "Optimized Images", value: optimizedCount, tone: "#e8fff3" },
            { label: "Images With Alt Text", value: imagesWithAltCount, tone: "#f0fdf4" },
            { label: "Missing Alt Text", value: missingAltCount, tone: "#fffbeb" },
            { label: "Average SEO Score", value: `${averageSeoScore}/100`, tone: "#f5f3ff" },
          ].map((stat) => (
            <div key={stat.label} style={{ background: stat.tone, border: "1px solid #e5e7eb", borderRadius: "12px", padding: "16px 14px" }}>
              <div style={{ fontSize: "11px", color: "#6b7280", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px", fontWeight: 700 }}>
                {stat.label}
              </div>
              <div style={{ fontSize: "24px", fontWeight: 800, color: "#111827" }}>{stat.value}</div>
            </div>
          ))}
        </div>


        {/* Navigation Tabs */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "18px",
            borderBottom: "2px solid #e2e8f0",
            paddingBottom: "8px",
          }}
        >
          {[
            { id: "FILES", label: "🖼️ Shopify Files", count: files.length },
            { id: "HISTORY", label: "📜 Optimization History", count: history.length },
            { id: "SETTINGS", label: "⚙️ Optimization Settings" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  padding: "10px 18px",
                  borderRadius: "10px",
                  border: "none",
                  background: isActive ? "#047857" : "#ffffff",
                  color: isActive ? "#ffffff" : "#475569",
                  fontWeight: 800,
                  fontSize: "13px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  boxShadow: isActive ? "0 4px 6px -1px rgba(4, 120, 87, 0.2)" : "0 1px 2px rgba(0,0,0,0.05)",
                  transition: "all 0.15s ease",
                }}
              >
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    style={{
                      background: isActive ? "rgba(255,255,255,0.25)" : "#f1f5f9",
                      color: isActive ? "#ffffff" : "#64748b",
                      padding: "2px 6px",
                      borderRadius: "999px",
                      fontSize: "11px",
                      fontWeight: 800,
                    }}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Shopify Files Grid */}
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

        {/* Tab 2: Optimization History Table */}
        {activeTab === "HISTORY" && (
          <OptimizationHistoryTable
            history={history}
            onRetry={handleRetryHistoryItem}
          />
        )}

        {/* Tab 3: Optimization Settings Card */}
        {activeTab === "SETTINGS" && (
          <OptimizationSettingsCard
            settings={settings}
            onChange={setSettings}
          />
        )}
      </div>
    </div>
  );
}

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
