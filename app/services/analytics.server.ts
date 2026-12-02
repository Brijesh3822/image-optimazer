import prisma from "../db.server";
import { formatBytes } from "../utils/formatters";
import { getQueueStats, type QueueStatistics } from "./queue.server";

export type DateRangePreset = "today" | "7d" | "30d" | "month" | "all" | "custom";

export interface DateRangeFilter {
  range?: DateRangePreset;
  from?: string; // ISO date or YYYY-MM-DD
  to?: string;   // ISO date or YYYY-MM-DD
}

export interface AnalyticsOverview {
  totalImages: number;
  optimizedImages: number;
  pendingImages: number;
  processingImages: number;
  failedImages: number;
  totalOriginalBytes: number;
  totalOptimizedBytes: number;
  bytesSaved: number;
  percentageSaved: number;
  averageCompression: number;
  successRate: number;
  formattedTotalStorage: string;
  formattedOptimizedStorage: string;
  formattedBytesSaved: string;
}

export interface ActivityPoint {
  date: string;
  label: string;
  optimizedCount: number;
  failedCount: number;
  totalJobs: number;
}

export interface StorageSavingsPoint {
  date: string;
  label: string;
  originalBytes: number;
  optimizedBytes: number;
  savedBytes: number;
  formattedSaved: string;
}

export interface RecentOptimization {
  id: string;
  fileId: string;
  name: string;
  imageUrl: string;
  optimizedUrl?: string | null;
  status: "COMPLETED" | "FAILED" | "RESTORED" | "SKIPPED" | "PENDING" | "PROCESSING";
  originalSize: number;
  optimizedSize: number;
  savedBytes: number;
  compressionPercent: number;
  completedAt: string;
  errorMessage?: string | null;
  formattedOriginalSize: string;
  formattedOptimizedSize: string;
  formattedSavedBytes: string;
}

export interface TopSavingImage {
  id: string;
  fileId: string;
  name: string;
  imageUrl: string;
  originalSize: number;
  optimizedSize: number;
  savedBytes: number;
  compressionPercent: number;
  formattedOriginalSize: string;
  formattedOptimizedSize: string;
  formattedSavedBytes: string;
}

export interface AnalyticsResponse {
  success: boolean;
  shop: string;
  range: DateRangePreset;
  dateRange: {
    from: string;
    to: string;
  };
  overview: AnalyticsOverview;
  activity: ActivityPoint[];
  storageSavings: StorageSavingsPoint[];
  recentOptimizations: RecentOptimization[];
  topSavings: TopSavingImage[];
  queueStats: QueueStatistics;
  error?: string;
}

/**
 * Calculates date bounds based on range preset and optional custom dates.
 */
export function calculateDateBounds(
  preset: DateRangePreset = "30d",
  customFrom?: string,
  customTo?: string,
  now: Date = new Date()
): { startDate: Date | null; endDate: Date; activePreset: DateRangePreset } {
  const endDate = new Date(now);

  if (preset === "custom" && customFrom) {
    const fromStr = customFrom.includes("T") ? customFrom : `${customFrom}T00:00:00.000Z`;
    const toStr = customTo
      ? customTo.includes("T")
        ? customTo
        : `${customTo}T23:59:59.999Z`
      : endDate.toISOString();

    const parsedStart = new Date(fromStr);
    const parsedEnd = new Date(toStr);

    if (!isNaN(parsedStart.getTime()) && !isNaN(parsedEnd.getTime())) {
      return {
        startDate: parsedStart,
        endDate: parsedEnd,
        activePreset: "custom",
      };
    }
  }

  if (preset === "today") {
    const start = new Date(endDate);
    start.setUTCHours(0, 0, 0, 0);
    return { startDate: start, endDate, activePreset: "today" };
  }

  if (preset === "7d") {
    const start = new Date(endDate.getTime() - 6 * 24 * 60 * 60 * 1000);
    start.setUTCHours(0, 0, 0, 0);
    return { startDate: start, endDate, activePreset: "7d" };
  }

  if (preset === "month") {
    const start = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), 1, 0, 0, 0, 0));
    return { startDate: start, endDate, activePreset: "month" };
  }

  if (preset === "all") {
    return { startDate: null, endDate, activePreset: "all" };
  }

  // Default: 30d
  const start = new Date(endDate.getTime() - 29 * 24 * 60 * 60 * 1000);
  start.setUTCHours(0, 0, 0, 0);
  return { startDate: start, endDate, activePreset: "30d" };
}

/**
 * Generates discrete UTC time buckets for activity and storage savings charts.
 */
export function generateChartBuckets(
  startDate: Date | null,
  endDate: Date,
  preset: DateRangePreset
): Array<{ key: string; label: string; start: Date; end: Date }> {
  const buckets: Array<{ key: string; label: string; start: Date; end: Date }> = [];

  if (preset === "today") {
    // 6 4-hour UTC buckets covering today
    const baseDate = new Date(startDate || new Date());
    baseDate.setUTCHours(0, 0, 0, 0);

    for (let h = 0; h < 24; h += 4) {
      const bStart = new Date(baseDate);
      bStart.setUTCHours(h, 0, 0, 0);
      const bEnd = new Date(baseDate);
      bEnd.setUTCHours(h + 3, 59, 59, 999);

      const hourStr = `${h.toString().padStart(2, "0")}:00`;
      buckets.push({
        key: `${bStart.toISOString().slice(0, 10)}_${hourStr}`,
        label: hourStr,
        start: bStart,
        end: bEnd,
      });
    }
    return buckets;
  }

  if (!startDate) {
    // For "all", generate buckets for the past 30 days in UTC
    const totalDays = 30;
    const start = new Date(endDate.getTime() - (totalDays - 1) * 24 * 60 * 60 * 1000);
    start.setUTCHours(0, 0, 0, 0);
    startDate = start;
  }

  // Daily UTC buckets from startDate to endDate
  const current = new Date(startDate);
  current.setUTCHours(0, 0, 0, 0);
  const endLimit = new Date(endDate);
  endLimit.setUTCHours(23, 59, 59, 999);

  while (current <= endLimit) {
    const bStart = new Date(current);
    bStart.setUTCHours(0, 0, 0, 0);
    const bEnd = new Date(current);
    bEnd.setUTCHours(23, 59, 59, 999);

    const dateKey = bStart.toISOString().slice(0, 10);
    const label = bStart.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

    buckets.push({
      key: dateKey,
      label,
      start: bStart,
      end: bEnd,
    });

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return buckets;
}

/**
 * Retrieves full analytics dataset for an authenticated shop.
 * Guarantees strict shop isolation: only data belonging to `shopDomain` is queried.
 */
export async function getAnalyticsData(
  shopDomain: string,
  filter: DateRangeFilter = {}
): Promise<AnalyticsResponse> {
  const preset: DateRangePreset = filter.range || "30d";
  const { startDate, endDate, activePreset } = calculateDateBounds(preset, filter.from, filter.to);

  // 1. Query queue stats for live pending / processing count
  let queueStats: QueueStatistics = {
    pending: 0,
    processing: 0,
    completed: 0,
    failed: 0,
    cancelled: 0,
    total: 0,
  };
  try {
    queueStats = await getQueueStats(shopDomain);
  } catch (err) {
    console.warn(`[Analytics] Could not fetch queue stats for ${shopDomain}:`, err);
  }

  // 2. Query all ImageOptimization records strictly isolated to this shop
  type ImageOptimizationRecord = Awaited<ReturnType<typeof prisma.imageOptimization.findMany>>[number];
  let allRecords: ImageOptimizationRecord[] = [];
  try {
    allRecords = await prisma.imageOptimization.findMany({
      where: {
        shop: shopDomain,
      },
      orderBy: {
        updatedAt: "desc",
      },
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "DB error";
    console.error(`[Analytics] Error loading imageOptimization records for ${shopDomain}:`, errMsg);
    throw new Error("Unable to load store optimization records from database.");
  }

  // Total images tracked for this shop
  const totalImages = allRecords.length;

  // Filter records within the chosen date range
  const recordsInRange = allRecords.filter((record) => {
    if (!startDate) return true;
    const recordDate = new Date(record.updatedAt || record.createdAt);
    return recordDate >= startDate && recordDate <= endDate;
  });

  // Segregate by status within date range
  const completedRecords = recordsInRange.filter((r) => r.status === "COMPLETED");
  const failedRecords = recordsInRange.filter((r) => r.status === "FAILED");

  const optimizedImages = completedRecords.length;
  const failedImages = failedRecords.length;
  const pendingImages = queueStats.pending;
  const processingImages = queueStats.processing;

  // Storage & Savings Calculations (Handling 0 / division-by-zero safely)
  let totalOriginalBytes = 0;
  let totalOptimizedBytes = 0;
  let totalSavedPercentageSum = 0;
  let validCompressionRecordsCount = 0;

  for (const record of completedRecords) {
    if (record.originalSize && record.originalSize > 0) {
      totalOriginalBytes += record.originalSize;
      const optSize = record.optimizedSize && record.optimizedSize > 0 ? record.optimizedSize : record.originalSize;
      totalOptimizedBytes += optSize;

      if (typeof record.savedPercentage === "number" && !isNaN(record.savedPercentage)) {
        totalSavedPercentageSum += record.savedPercentage;
        validCompressionRecordsCount += 1;
      }
    }
  }

  const bytesSaved = Math.max(0, totalOriginalBytes - totalOptimizedBytes);

  const percentageSaved =
    totalOriginalBytes > 0
      ? Number(((bytesSaved / totalOriginalBytes) * 100).toFixed(1))
      : 0;

  const averageCompression =
    validCompressionRecordsCount > 0
      ? Number((totalSavedPercentageSum / validCompressionRecordsCount).toFixed(1))
      : 0;

  // Success Rate calculation
  const totalFinishedJobs = optimizedImages + failedImages;
  const successRate =
    totalFinishedJobs > 0
      ? Number(((optimizedImages / totalFinishedJobs) * 100).toFixed(1))
      : 0;

  // Overview object
  const overview: AnalyticsOverview = {
    totalImages,
    optimizedImages,
    pendingImages,
    processingImages,
    failedImages,
    totalOriginalBytes,
    totalOptimizedBytes,
    bytesSaved,
    percentageSaved,
    averageCompression,
    successRate,
    formattedTotalStorage: formatBytes(totalOriginalBytes),
    formattedOptimizedStorage: formatBytes(totalOptimizedBytes),
    formattedBytesSaved: formatBytes(bytesSaved),
  };

  // 3. Activity and Storage Savings Chart Data Points
  const buckets = generateChartBuckets(startDate, endDate, activePreset);

  const activity: ActivityPoint[] = buckets.map((bucket) => {
    let optCount = 0;
    let failCount = 0;

    for (const record of allRecords) {
      const recordDate = new Date(record.updatedAt || record.createdAt);
      if (recordDate >= bucket.start && recordDate <= bucket.end) {
        if (record.status === "COMPLETED") {
          optCount++;
        } else if (record.status === "FAILED") {
          failCount++;
        }
      }
    }

    return {
      date: bucket.key,
      label: bucket.label,
      optimizedCount: optCount,
      failedCount: failCount,
      totalJobs: optCount + failCount,
    };
  });

  const storageSavings: StorageSavingsPoint[] = buckets.map((bucket) => {
    let origSum = 0;
    let optSum = 0;

    for (const record of allRecords) {
      if (record.status === "COMPLETED" && record.originalSize > 0) {
        const recordDate = new Date(record.updatedAt || record.createdAt);
        if (recordDate >= bucket.start && recordDate <= bucket.end) {
          origSum += record.originalSize;
          optSum += record.optimizedSize || record.originalSize;
        }
      }
    }

    const saved = Math.max(0, origSum - optSum);

    return {
      date: bucket.key,
      label: bucket.label,
      originalBytes: origSum,
      optimizedBytes: optSum,
      savedBytes: saved,
      formattedSaved: formatBytes(saved),
    };
  });

  // 4. Recent Optimization Activity (Latest 10 records)
  const recentOptimizations: RecentOptimization[] = allRecords.slice(0, 10).map((record) => {
    const rawStatus = record.status || "COMPLETED";
    const status: RecentOptimization["status"] =
      rawStatus === "COMPLETED"
        ? "COMPLETED"
        : rawStatus === "FAILED"
          ? "FAILED"
          : rawStatus === "RESTORED"
            ? "RESTORED"
            : rawStatus === "SKIPPED"
              ? "SKIPPED"
              : rawStatus === "PROCESSING"
                ? "PROCESSING"
                : "PENDING";

    const name = record.originalFileName || record.optimizedFileName || record.fileId || "Image";
    const imageUrl = record.optimizedUrl || record.originalUrl || "";

    return {
      id: record.id,
      fileId: record.fileId,
      name,
      imageUrl,
      optimizedUrl: record.optimizedUrl,
      status,
      originalSize: record.originalSize || 0,
      optimizedSize: record.optimizedSize || 0,
      savedBytes: record.savedBytes || 0,
      compressionPercent: record.savedPercentage || 0,
      completedAt: new Date(record.updatedAt || record.createdAt).toISOString(),
      errorMessage: record.errorMessage,
      formattedOriginalSize: formatBytes(record.originalSize),
      formattedOptimizedSize: formatBytes(record.optimizedSize),
      formattedSavedBytes: formatBytes(record.savedBytes),
    };
  });

  // 5. Top Storage Savings (Top 10 highest savedBytes in date range or all-time)
  const sortedTopRecords = [...(startDate ? recordsInRange : allRecords)]
    .filter((r) => r.status === "COMPLETED" && r.savedBytes > 0)
    .sort((a, b) => (b.savedBytes || 0) - (a.savedBytes || 0))
    .slice(0, 10);

  const topSavings: TopSavingImage[] = sortedTopRecords.map((record) => {
    const name = record.originalFileName || record.optimizedFileName || record.fileId || "Image";
    const imageUrl = record.optimizedUrl || record.originalUrl || "";

    return {
      id: record.id,
      fileId: record.fileId,
      name,
      imageUrl,
      originalSize: record.originalSize || 0,
      optimizedSize: record.optimizedSize || 0,
      savedBytes: record.savedBytes || 0,
      compressionPercent: record.savedPercentage || 0,
      formattedOriginalSize: formatBytes(record.originalSize),
      formattedOptimizedSize: formatBytes(record.optimizedSize),
      formattedSavedBytes: formatBytes(record.savedBytes),
    };
  });

  return {
    success: true,
    shop: shopDomain,
    range: activePreset,
    dateRange: {
      from: startDate ? startDate.toISOString() : new Date(0).toISOString(),
      to: endDate.toISOString(),
    },
    overview,
    activity,
    storageSavings,
    recentOptimizations,
    topSavings,
    queueStats,
  };
}
