import React, { useState, useEffect, useCallback } from "react";
import type {
  AnalyticsResponse,
  DateRangePreset,
  AnalyticsOverview,
  ActivityPoint,
  StorageSavingsPoint,
  RecentOptimization,
  TopSavingImage,
} from "../services/analytics.server";
import {
  OptimizationActivityChart,
  StorageSavingsBarChart,
  ImageStatusDonutChart,
  CompressionPerformanceCard,
} from "./AnalyticsCharts";
import { MetricCard } from "./ui/MetricCard";
import { ChartCard } from "./ui/ChartCard";
import { DateRangeSelector } from "./ui/DateRangeSelector";
import { formatBytes, formatPercentage, formatDate } from "../utils/formatters";
import {
  Images,
  ShieldCheck,
  HardDrive,
  TrendingUp,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "./ui/Icons";
import { Button } from "./ui/Button";

interface AnalyticsDashboardProps {
  initialAnalytics?: AnalyticsResponse | null;
  shopDomain: string;
  isQueueRunning?: boolean;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  initialAnalytics,
  shopDomain: _shopDomain,
  isQueueRunning = false,
}) => {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(initialAnalytics || null);
  const [selectedRange, setSelectedRange] = useState<DateRangePreset>(
    initialAnalytics?.range || "30d"
  );
  const [loading, setLoading] = useState<boolean>(!initialAnalytics);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Synchronize when parent loader passes updated analytics
  useEffect(() => {
    if (initialAnalytics) {
      setAnalytics(initialAnalytics);
      setLoading(false);
    }
  }, [initialAnalytics]);

  const fetchAnalytics = useCallback(
    async (range: DateRangePreset, from?: string, to?: string, silent = false) => {
      if (!silent) {
        setLoading((prev) => (!analytics ? true : prev));
        setIsRefreshing(true);
      }
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("range", range);
        if (range === "custom" && from) {
          params.set("from", from);
          if (to) params.set("to", to);
        }

        const res = await fetch(`/api/analytics?${params.toString()}`);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `HTTP error ${res.status}`);
        }

        const data: AnalyticsResponse = await res.json();
        if (data.success) {
          setAnalytics(data);
        } else {
          throw new Error(data.error || "Failed to load analytics");
        }
      } catch (err: any) {
        console.error("[AnalyticsDashboard] Fetch failed:", err);
        if (!silent) {
          setError(err?.message || "Unable to load analytics data.");
        }
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [analytics]
  );

  // Initial load only if initialAnalytics was not provided at all
  useEffect(() => {
    if (!initialAnalytics && !analytics) {
      fetchAnalytics(selectedRange, undefined, undefined, false);
    }
  }, [initialAnalytics, analytics, selectedRange, fetchAnalytics]);

  // If queue is actively processing in background, silently refresh every 20s without resetting UI
  useEffect(() => {
    if (!isQueueRunning) return;
    const interval = setInterval(() => {
      fetchAnalytics(selectedRange, undefined, undefined, true);
    }, 20000);
    return () => clearInterval(interval);
  }, [isQueueRunning, selectedRange, fetchAnalytics]);

  const overview: AnalyticsOverview = analytics?.overview || {
    totalImages: 0,
    optimizedImages: 0,
    pendingImages: 0,
    processingImages: 0,
    failedImages: 0,
    totalOriginalBytes: 0,
    totalOptimizedBytes: 0,
    bytesSaved: 0,
    percentageSaved: 0,
    averageCompression: 0,
    successRate: 0,
    formattedTotalStorage: "0 B",
    formattedOptimizedStorage: "0 B",
    formattedBytesSaved: "0 B",
  };

  const activityData: ActivityPoint[] = analytics?.activity || [];
  const savingsData: StorageSavingsPoint[] = analytics?.storageSavings || [];
  const recentOptimizations: RecentOptimization[] = analytics?.recentOptimizations || [];
  const topSavings: TopSavingImage[] = analytics?.topSavings || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      {/* Top Controls: Date Range Selector & Refresh */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "14px 20px",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Date Filter:
          </span>
          <DateRangeSelector
            selectedRange={selectedRange}
            onRangeChange={(range, from, to) => {
              setSelectedRange(range);
              fetchAnalytics(range, from, to, false);
            }}
            loading={isRefreshing}
          />
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => fetchAnalytics(selectedRange, undefined, undefined, false)}
          loading={isRefreshing}
          loadingText="Updating..."
          icon={<RefreshCw size={14} />}
        >
          Refresh Data
        </Button>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            padding: "14px 18px",
            borderRadius: "12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <AlertCircle size={18} color="#dc2626" />
            <div>
              <strong>Unable to load analytics:</strong> {error}
            </div>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => fetchAnalytics(selectedRange)}
          >
            Retry
          </Button>
        </div>
      )}

      {/* ROW 1: Modern KPI Metric Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
        }}
      >
        <MetricCard
          label="Total Images"
          value={overview.totalImages}
          icon={<Images size={18} />}
          subtext="Store content & product images"
          tone="neutral"
          loading={loading}
        />

        <MetricCard
          label="Optimized Images"
          value={overview.optimizedImages}
          icon={<ShieldCheck size={18} />}
          subtext={`${overview.totalImages > 0 ? Math.round((overview.optimizedImages / overview.totalImages) * 100) : 0}% store catalog compressed`}
          tone="success"
          loading={loading}
        />

        <MetricCard
          label="Storage Saved"
          value={overview.formattedBytesSaved || formatBytes(overview.bytesSaved)}
          icon={<HardDrive size={18} />}
          subtext={`${formatPercentage(overview.averageCompression || overview.percentageSaved)} average file size reduction`}
          tone="primary"
          loading={loading}
        />

        <MetricCard
          label="Success Rate"
          value={`${formatPercentage(overview.successRate)}`}
          icon={<TrendingUp size={18} />}
          subtext={`${overview.failedImages} failed optimization jobs`}
          tone={overview.successRate >= 90 ? "success" : overview.successRate >= 70 ? "warning" : "danger"}
          loading={loading}
        />
      </div>

      {/* ROW 2: Main Chart — Optimization Activity Line Chart */}
      <ChartCard
        title="Optimization Activity"
        description="Daily trend of successfully compressed vs failed image jobs over the selected time period."
        footer={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <span>
              Total Processed: <strong>{overview.optimizedImages + overview.failedImages} images</strong>
            </span>
            <span>
              Average Compression: <strong>{formatPercentage(overview.averageCompression)}</strong>
            </span>
          </div>
        }
      >
        <OptimizationActivityChart data={activityData} loading={loading} />
      </ChartCard>

      {/* ROW 3: Storage Savings Bar Chart & Image Status Donut Chart */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "18px",
        }}
      >
        {/* Storage Savings Bar Chart */}
        <ChartCard
          title="Storage Savings Timeline"
          description="Volume of disk space and CDN bandwidth saved over the active date range."
          footer={
            <span>
              Net Storage Saved: <strong style={{ color: "#15803d" }}>{formatBytes(overview.bytesSaved)}</strong>
            </span>
          }
        >
          <StorageSavingsBarChart data={savingsData} loading={loading} />
        </ChartCard>

        {/* Image Status Donut Chart */}
        <ChartCard
          title="Image Status Breakdown"
          description="Distribution of all store images by their current optimization lifecycle state."
        >
          <ImageStatusDonutChart
            counts={{
              optimized: overview.optimizedImages,
              processing: overview.processingImages,
              pending: overview.pendingImages,
              failed: overview.failedImages,
            }}
            total={overview.totalImages}
            loading={loading}
          />
        </ChartCard>
      </div>

      {/* ROW 4: Compression Performance Visualization */}
      <ChartCard
        title="Compression Performance Overview"
        description="Comparison of total original storage volume versus optimized payload and net bandwidth saved."
      >
        <CompressionPerformanceCard
          totalOriginalBytes={overview.totalOriginalBytes}
          totalOptimizedBytes={overview.totalOptimizedBytes}
          bytesSaved={overview.bytesSaved}
          percentageSaved={overview.percentageSaved}
          loading={loading}
        />
      </ChartCard>

      {/* ROW 5: Leaderboards — Top Storage Savings & Recent Optimizations */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: "18px",
        }}
      >
        {/* Top Storage Savings Table */}
        <ChartCard
          title="Top Storage Savings"
          description="Images that achieved the highest byte reduction in your Shopify store."
        >
          {topSavings.length === 0 ? (
            <div style={{ textAlign: "center", padding: "36px 10px", color: "#64748b", fontSize: "13px" }}>
              No image compression records available yet.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {topSavings.slice(0, 5).map((img, i) => (
                <div
                  key={img.id || img.fileId || i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    borderRadius: "10px",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#ffffff";
                    e.currentTarget.style.borderColor = "#cbd5e1";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.04)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#f8fafc";
                    e.currentTarget.style.borderColor = "#e2e8f0";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", maxWidth: "68%" }}>
                    {/* Rank Badge */}
                    <div
                      style={{
                        width: "22px",
                        height: "22px",
                        borderRadius: "6px",
                        background: i === 0 ? "#fef3c7" : i === 1 ? "#e2e8f0" : i === 2 ? "#ffedd5" : "#f1f5f9",
                        color: i === 0 ? "#92400e" : i === 1 ? "#475569" : i === 2 ? "#9a3412" : "#64748b",
                        fontSize: "11px",
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      #{i + 1}
                    </div>

                    {img.imageUrl ? (
                      <img
                        src={img.imageUrl}
                        alt=""
                        style={{ width: "36px", height: "36px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "8px",
                          background: "#e2e8f0",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "10px",
                          fontWeight: 700,
                          color: "#64748b",
                          flexShrink: 0,
                        }}
                      >
                        IMG
                      </div>
                    )}
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }} title={img.name}>
                        {img.name}
                      </div>
                      <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                        {formatBytes(img.originalSize)} → {formatBytes(img.optimizedSize)}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: "13px", fontWeight: 800, color: "#15803d" }}>
                      -{formatBytes(img.savedBytes)}
                    </div>
                    <div style={{ fontSize: "10px", color: "#166534", fontWeight: 700 }}>
                      {img.compressionPercent}% saved
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>

        {/* Recent Optimizations Log */}
        <ChartCard
          title="Recent Optimization Activity"
          description="Most recent image processing operations across your store."
        >
          {recentOptimizations.length === 0 ? (
            <div style={{ textAlign: "center", padding: "36px 10px", color: "#64748b", fontSize: "13px" }}>
              No recent optimization logs recorded.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {recentOptimizations.slice(0, 5).map((opt, i) => {
                const isSuccess = opt.status === "COMPLETED";
                return (
                  <div
                    key={opt.id || opt.fileId || i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#ffffff";
                      e.currentTarget.style.borderColor = "#cbd5e1";
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.04)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "#f8fafc";
                      e.currentTarget.style.borderColor = "#e2e8f0";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", maxWidth: "68%" }}>
                      {opt.imageUrl ? (
                        <img
                          src={opt.imageUrl}
                          alt=""
                          style={{ width: "36px", height: "36px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "8px",
                            background: "#e2e8f0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "10px",
                            fontWeight: 700,
                            color: "#64748b",
                            flexShrink: 0,
                          }}
                        >
                          IMG
                        </div>
                      )}
                      <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }} title={opt.name}>
                          {opt.name}
                        </div>
                        <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                          {formatDate(opt.completedAt)}
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 800,
                          padding: "3px 8px",
                          borderRadius: "9999px",
                          background: isSuccess ? "#dcfce7" : "#fee2e2",
                          color: isSuccess ? "#15803d" : "#b91c1c",
                          border: `1px solid ${isSuccess ? "#bbf7d0" : "#fecaca"}`,
                          display: "inline-block",
                        }}
                      >
                        {isSuccess ? `-${formatBytes(opt.savedBytes)}` : "Failed"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
};
