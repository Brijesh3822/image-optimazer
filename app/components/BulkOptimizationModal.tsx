import React, { useState, useEffect, useRef, useCallback } from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";
import type { ReplaceSuccessData } from "./OptimizationPreviewModal";
import { formatBytes } from "../utils/formatters";

export interface BulkOptimizationResultItem {
  id?: string;
  fileId: string;
  name: string;
  originalUrl?: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED" | "SKIPPED";
  originalSize?: number | null;
  optimizedSize?: number | null;
  savedBytes?: number | null;
  savedPercentage?: number | null;
  errorMessage?: string | null;
}

interface BulkOptimizationModalProps {
  isOpen: boolean;
  files: ShopifyFile[];
  shopDomain?: string;
  format?: string;
  quality?: number;
  onClose: () => void;
  onItemComplete: (result: ReplaceSuccessData) => void;
  onAllComplete?: () => void;
}

export const BulkOptimizationModal: React.FC<BulkOptimizationModalProps> = ({
  isOpen,
  files,
  shopDomain,
  format = "webp",
  quality = 80,
  onClose,
  onItemComplete,
  onAllComplete,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [permissionError, setPermissionError] = useState<{
    reauthUrl: string;
    message: string;
  } | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  const [jobIds, setJobIds] = useState<string[]>([]);
  const [skippedCount, setSkippedCount] = useState(0);
  const [items, setItems] = useState<BulkOptimizationResultItem[]>([]);
  const [summary, setSummary] = useState<{
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    cancelled: number;
  }>({
    total: 0,
    pending: 0,
    processing: 0,
    completed: 0,
    failed: 0,
    cancelled: 0,
  });

  const pollingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notifiedSuccessFilesRef = useRef<Set<string>>(new Set());

  // Initialize initial items from selected files
  const initItemsFromFiles = useCallback((selectedFiles: ShopifyFile[]) => {
    return selectedFiles.map((file) => ({
      fileId: file.id,
      name: file.name,
      originalUrl: file.url || undefined,
      status: "PENDING" as const,
      originalSize: file.fileSize,
      optimizedSize: null,
      savedBytes: 0,
      savedPercentage: 0,
    }));
  }, []);

  // Poll job status from API
  const pollStatus = useCallback(
    async (currentJobIds: string[]) => {
      if (currentJobIds.length === 0) return;

      try {
        const queryParams = new URLSearchParams();
        queryParams.set("jobIds", currentJobIds.join(","));

        const response = await fetch(`/api/optimization/bulk?${queryParams.toString()}`);
        if (!response.ok) return;

        const data = await response.json();
        if (data.success && Array.isArray(data.jobs)) {
          interface ServerJobItem {
            id: string;
            imageId?: string;
            shopifyImageId?: string;
            fileName?: string;
            originalUrl?: string;
            status: BulkOptimizationResultItem["status"];
            originalSizeBytes?: number | null;
            optimizedSizeBytes?: number | null;
            savedBytes?: number | null;
            compressionPercent?: number | null;
            errorMessage?: string | null;
            optimizedUrl?: string;
            optimizedFormat?: string;
          }
          const apiJobs: ServerJobItem[] = data.jobs;

          // Update items state
          setItems((prevItems) => {
            const updated = [...prevItems];
            for (const job of apiJobs) {
              const fileKey = job.shopifyImageId || job.id;
              const idx = updated.findIndex(
                (it) => it.fileId === fileKey || it.id === job.id
              );

              const itemData: BulkOptimizationResultItem = {
                id: job.id,
                fileId: fileKey,
                name: job.fileName || "Image",
                originalUrl: job.originalUrl,
                status: job.status || "PENDING",
                originalSize: job.originalSizeBytes,
                optimizedSize: job.optimizedSizeBytes,
                savedBytes: job.savedBytes,
                savedPercentage: job.compressionPercent,
                errorMessage: job.errorMessage,
              };

              if (idx >= 0) {
                updated[idx] = { ...updated[idx], ...itemData };
              } else {
                updated.push(itemData);
              }

              // Notify parent on success
              if (
                job.status === "COMPLETED" &&
                fileKey &&
                !notifiedSuccessFilesRef.current.has(fileKey)
              ) {
                notifiedSuccessFilesRef.current.add(fileKey);
                onItemComplete({
                  success: true,
                  fileId: fileKey,
                  originalFileName: job.fileName || "image",
                  optimizedFileName: job.fileName || "image",
                  originalUrl: job.originalUrl || "",
                  optimizedUrl: job.optimizedUrl || job.originalUrl || "",
                  originalSize: job.originalSizeBytes || 0,
                  optimizedSize: job.optimizedSizeBytes || 0,
                  savedBytes: job.savedBytes || 0,
                  savedPercentage: job.compressionPercent || 0,
                  originalWidth: 0,
                  originalHeight: 0,
                  optimizedWidth: 0,
                  optimizedHeight: 0,
                  originalFormat: "image",
                  optimizedFormat: job.optimizedFormat || format || "webp",
                  shopifyStatus: "OPTIMIZED",
                });
              }
            }
            return updated;
          });

          if (data.summary) {
            setSummary(data.summary);

            // Check if queue has finished processing all jobs
            const isDone =
              data.summary.pending === 0 && data.summary.processing === 0;

            if (isDone) {
              setIsRunning(false);
              setIsFinished(true);
              if (pollingTimerRef.current) {
                clearInterval(pollingTimerRef.current);
                pollingTimerRef.current = null;
              }
              if (onAllComplete) {
                onAllComplete();
              }
            }
          }
        }
      } catch (pollErr) {
        console.warn("[BulkOptimizationModal] Polling error:", pollErr);
      }
    },
    [onItemComplete, onAllComplete, format]
  );

  const prevIsOpenRef = useRef(false);
  const [modalFiles, setModalFiles] = useState<ShopifyFile[]>(files);

  // Start Bulk Optimization
  const startBulkOptimization = useCallback(async (targetFiles: ShopifyFile[]) => {
    if (!targetFiles || targetFiles.length === 0) return;

    console.log("[BULK] Button clicked");
    console.log(`[BULK] Selected count: ${targetFiles.length}`);

    setIsRunning(true);
    setIsFinished(false);
    setInitError(null);
    setPermissionError(null);
    notifiedSuccessFilesRef.current.clear();

    const initialList = initItemsFromFiles(targetFiles);
    setItems(initialList);
    setSummary({
      total: targetFiles.length,
      pending: targetFiles.length,
      processing: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
    });

    try {
      const response = await fetch("/api/optimization/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "optimize",
          imageIds: targetFiles.map((f) => f.id),
          files: targetFiles.map((f) => ({
            id: f.id,
            name: f.name,
            url: f.url,
            width: f.width,
            height: f.height,
            fileSize: f.fileSize,
            alt: f.alt,
          })),
          format,
          quality,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        if (data.code === "MISSING_WRITE_FILES_SCOPE") {
          setPermissionError({
            reauthUrl: data.reauthUrl || `https://${shopDomain}/admin/oauth/install`,
            message:
              data.error ||
              "The app needs the 'write_files' permission to update your Shopify files.",
          });
          setIsRunning(false);
          return;
        }

        setInitError(data.error || "Failed to start bulk optimization.");
        setIsRunning(false);
        return;
      }

      setSkippedCount(data.skipped || 0);
      const returnedJobIds: string[] = data.jobIds || [];
      setJobIds(returnedJobIds);

      if (returnedJobIds.length > 0) {
        // Start polling real status
        await pollStatus(returnedJobIds);

        if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
        pollingTimerRef.current = setInterval(() => {
          pollStatus(returnedJobIds);
        }, 1800);
      } else {
        // All were skipped or already active
        setIsRunning(false);
        setIsFinished(true);
        if (onAllComplete) onAllComplete();
      }
    } catch (err: unknown) {
      setInitError(err instanceof Error ? err.message : "Network error while starting bulk optimization.");
      setIsRunning(false);
    }
  }, [format, quality, shopDomain, initItemsFromFiles, pollStatus, onAllComplete]);

  // Trigger start when modal opens fresh
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current && files.length > 0) {
      setModalFiles(files);
      setJobIds([]);
      setIsRunning(false);
      setIsFinished(false);
      setInitError(null);
      setPermissionError(null);
      setSkippedCount(0);
      startBulkOptimization(files);
    }
    prevIsOpenRef.current = isOpen;

    return () => {
      if (pollingTimerRef.current) {
        clearInterval(pollingTimerRef.current);
        pollingTimerRef.current = null;
      }
    };
  }, [isOpen, files, startBulkOptimization]);

  // Bulk Retry Failed Handler
  const handleRetryFailed = async () => {
    if (summary.failed === 0 && items.filter((i) => i.status === "FAILED").length === 0) return;

    try {
      setIsRunning(true);
      setIsFinished(false);

      const failedJobIds = items.filter((i) => i.status === "FAILED" && i.id).map((i) => i.id!);

      const res = await fetch("/api/optimization/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "retry",
          jobIds: failedJobIds.length > 0 ? failedJobIds : undefined,
        }),
      });

      const resData = await res.json();
      if (resData.success) {
        // Reset status of failed items to PENDING
        setItems((prev) =>
          prev.map((it) => (it.status === "FAILED" ? { ...it, status: "PENDING", errorMessage: null } : it))
        );
        // Resume polling
        if (jobIds.length > 0) {
          if (pollingTimerRef.current) clearInterval(pollingTimerRef.current);
          pollingTimerRef.current = setInterval(() => {
            pollStatus(jobIds);
          }, 1800);
        }
      }
    } catch (retryErr) {
      console.error("[BulkOptimizationModal] Retry error:", retryErr);
    }
  };

  // Bulk Cancel Pending Handler
  const handleCancelPending = async () => {
    try {
      const pendingJobIds = items.filter((i) => i.status === "PENDING" && i.id).map((i) => i.id!);

      const res = await fetch("/api/optimization/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancel",
          jobIds: pendingJobIds.length > 0 ? pendingJobIds : undefined,
        }),
      });

      const resData = await res.json();
      if (resData.success) {
        // Mark pending items as CANCELLED
        setItems((prev) =>
          prev.map((it) => (it.status === "PENDING" ? { ...it, status: "CANCELLED" } : it))
        );
        if (jobIds.length > 0) {
          await pollStatus(jobIds);
        }
      }
    } catch (cancelErr) {
      console.error("[BulkOptimizationModal] Cancel error:", cancelErr);
    }
  };

  const handleClose = () => {
    if (isRunning && summary.pending > 0) {
      const confirmClose = window.confirm(
        "Optimization jobs are currently running in the background. Do you want to close this window? The jobs will continue processing in the background."
      );
      if (!confirmClose) return;
    }

    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }

    setJobIds([]);
    setIsRunning(false);
    setIsFinished(false);
    setInitError(null);
    setPermissionError(null);
    setSkippedCount(0);

    onClose();
  };

  if (!isOpen) return null;

  // Real progress metrics
  const totalCount = modalFiles.length || files.length || items.length;
  const completedCount = summary.completed || items.filter((i) => i.status === "COMPLETED").length;
  const failedCount = summary.failed || items.filter((i) => i.status === "FAILED").length;
  const processingCount = summary.processing || items.filter((i) => i.status === "PROCESSING").length;
  const pendingCount = summary.pending || items.filter((i) => i.status === "PENDING").length;
  const processedCount = completedCount + failedCount;
  const progressPercent = totalCount > 0 ? Math.min(100, Math.round((processedCount / totalCount) * 100)) : 0;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Backdrop */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Close modal"
        onClick={handleClose}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") handleClose();
        }}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.65)",
          backdropFilter: "blur(4px)",
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: "relative",
          zIndex: 10000,
          background: "#ffffff",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "820px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #e5e7eb",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            color: "#ffffff",
            borderRadius: "20px 20px 0 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "#93c5fd",
              }}
            >
              Bulk Image Optimization
            </div>
            <div style={{ fontSize: "20px", fontWeight: 800, marginTop: "2px" }}>
              {permissionError
                ? "Permission Required"
                : initError
                  ? "Optimization Error"
                  : isFinished
                    ? "Optimization Complete"
                    : `Optimizing ${totalCount} images...`}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "none",
              color: "#ffffff",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: "24px", background: "#f8fafc", flexGrow: 1 }}>
          {/* Permission Warning Banner */}
          {permissionError && (
            <div
              style={{
                background: "#fffbeb",
                border: "1px solid #fde68a",
                borderRadius: "14px",
                padding: "18px 20px",
                marginBottom: "20px",
                color: "#92400e",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: "14px", marginBottom: "6px" }}>
                ⚡ Shopify write_files Permission Required
              </div>
              <div style={{ fontSize: "13px", marginBottom: "14px", color: "#78350f" }}>
                {permissionError.message}
              </div>
              <button
                type="button"
                onClick={() => {
                  try {
                    if (window.top && window.top !== window) {
                      window.top.location.href = permissionError.reauthUrl;
                    } else {
                      window.location.href = permissionError.reauthUrl;
                    }
                  } catch {
                    window.open(permissionError.reauthUrl, "_top");
                  }
                }}
                style={{
                  background: "#047857",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px 18px",
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ⚡ Grant write_files Permission
              </button>
            </div>
          )}

          {/* Initial Error Message */}
          {initError && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "14px",
                padding: "16px",
                marginBottom: "20px",
                color: "#991b1b",
                fontSize: "13px",
                fontWeight: 700,
              }}
            >
              {initError}
            </div>
          )}

          {!permissionError && !initError && (
            <>
              {/* Progress Overview Banner */}
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "16px",
                  padding: "20px",
                  marginBottom: "20px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.04)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "8px",
                  }}
                >
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b" }}>
                    Progress: {processedCount} / {totalCount}
                  </span>
                  <span
                    style={{
                      fontSize: "16px",
                      fontWeight: 800,
                      color: isFinished ? "#059669" : "#2563eb",
                    }}
                  >
                    {progressPercent}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div
                  style={{
                    width: "100%",
                    height: "12px",
                    backgroundColor: "#e2e8f0",
                    borderRadius: "999px",
                    overflow: "hidden",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      width: `${progressPercent}%`,
                      height: "100%",
                      background: isFinished
                        ? "linear-gradient(90deg, #10b981, #059669)"
                        : "linear-gradient(90deg, #3b82f6, #2563eb)",
                      borderRadius: "999px",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>

                {/* Real-time Status Counters */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                    gap: "8px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      padding: "10px",
                      borderRadius: "10px",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#166534", textTransform: "uppercase" }}>
                      Completed
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#15803d" }}>
                      {completedCount}
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#eff6ff",
                      border: "1px solid #bfdbfe",
                      padding: "10px",
                      borderRadius: "10px",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#1e40af", textTransform: "uppercase" }}>
                      Processing
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#2563eb" }}>
                      {processingCount}
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      padding: "10px",
                      borderRadius: "10px",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>
                      Pending
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#334155" }}>
                      {pendingCount}
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      padding: "10px",
                      borderRadius: "10px",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#991b1b", textTransform: "uppercase" }}>
                      Failed
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#b91c1c" }}>
                      {failedCount}
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#fffbeb",
                      border: "1px solid #fde68a",
                      padding: "10px",
                      borderRadius: "10px",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: 700, color: "#92400e", textTransform: "uppercase" }}>
                      Skipped
                    </div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#b45309" }}>
                      {skippedCount}
                    </div>
                  </div>
                </div>

                {/* Currently Processing Status */}
                {isRunning && (
                  <div
                    style={{
                      marginTop: "14px",
                      fontSize: "12px",
                      color: "#64748b",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        width: "12px",
                        height: "12px",
                        border: "2px solid #93c5fd",
                        borderTopColor: "#2563eb",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    />
                    <style>{`
                      @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                    `}</style>
                    <span>
                      Queue worker active. Processing pending image optimizations in background...
                    </span>
                  </div>
                )}

                {/* Finished Result Summary (Requirement 13) */}
                {isFinished && (
                  <div
                    style={{
                      marginTop: "16px",
                      padding: "12px 16px",
                      borderRadius: "10px",
                      background: failedCount === 0 ? "#f0fdf4" : "#fffbeb",
                      border: failedCount === 0 ? "1px solid #bbf7d0" : "1px solid #fde68a",
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 800,
                        fontSize: "13px",
                        color: failedCount === 0 ? "#15803d" : "#92400e",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span>{failedCount === 0 ? "✓" : "⚡"}</span>
                      <span>Optimization completed ({totalCount} selected)</span>
                    </div>
                    <div style={{ fontSize: "12px", color: failedCount === 0 ? "#166534" : "#78350f" }}>
                      {failedCount === 0 && skippedCount === 0
                        ? `${completedCount} / ${totalCount} images optimized successfully.`
                        : `${completedCount} completed, ${failedCount} failed, ${skippedCount} skipped.`}
                    </div>
                  </div>
                )}
              </div>

              {/* Per-File Results List */}
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "16px",
                  padding: "16px",
                  maxHeight: "280px",
                  overflowY: "auto",
                }}
              >
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: 800,
                    color: "#1e293b",
                    marginBottom: "12px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>Processed Items ({items.length})</span>
                  {pendingCount > 0 && isRunning && (
                    <button
                      type="button"
                      onClick={handleCancelPending}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#b91c1c",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                    >
                      Cancel Pending ({pendingCount})
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "20px",
                      color: "#94a3b8",
                      fontSize: "13px",
                    }}
                  >
                    Starting optimization tasks...
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {items.map((item, idx) => {
                      const isItemCompleted = item.status === "COMPLETED";
                      const isItemFailed = item.status === "FAILED";
                      const isItemProcessing = item.status === "PROCESSING";
                      const isItemCancelled = item.status === "CANCELLED";

                      return (
                        <div
                          key={item.fileId || item.id || idx}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "10px 14px",
                            borderRadius: "10px",
                            background: isItemCompleted
                              ? "#f0fdf4"
                              : isItemFailed
                                ? "#fef2f2"
                                : isItemProcessing
                                  ? "#eff6ff"
                                  : "#f8fafc",
                            border: isItemCompleted
                              ? "1px solid #bbf7d0"
                              : isItemFailed
                                ? "1px solid #fecaca"
                                : isItemProcessing
                                  ? "1px solid #bfdbfe"
                                  : "1px solid #e2e8f0",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                              maxWidth: "60%",
                            }}
                          >
                            <span
                              style={{
                                fontWeight: 800,
                                color: isItemCompleted
                                  ? "#15803d"
                                  : isItemFailed
                                    ? "#b91c1c"
                                    : isItemProcessing
                                      ? "#2563eb"
                                      : "#64748b",
                                fontSize: "14px",
                              }}
                            >
                              {isItemCompleted
                                ? "✓"
                                : isItemFailed
                                  ? "✕"
                                  : isItemProcessing
                                    ? "⏳"
                                    : isItemCancelled
                                      ? "⊘"
                                      : "•"}
                            </span>
                            <span
                              style={{
                                fontSize: "13px",
                                fontWeight: 700,
                                color: "#1e293b",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                              title={item.name}
                            >
                              {item.name}
                            </span>
                          </div>

                          <div style={{ fontSize: "12px", textAlign: "right" }}>
                            {isItemCompleted && item.optimizedSize ? (
                              <div style={{ color: "#15803d", fontWeight: 700 }}>
                                {formatBytes(item.originalSize || 0)} →{" "}
                                {formatBytes(item.optimizedSize)}{" "}
                                <span
                                  style={{
                                    background: "#dcfce7",
                                    padding: "2px 6px",
                                    borderRadius: "4px",
                                  }}
                                >
                                  -{item.savedPercentage || 0}%
                                </span>
                              </div>
                            ) : isItemFailed ? (
                              <div style={{ color: "#b91c1c", fontWeight: 600 }}>
                                {item.errorMessage || "Failed"}
                              </div>
                            ) : isItemProcessing ? (
                              <div style={{ color: "#2563eb", fontWeight: 600 }}>
                                Compressing & updating Shopify...
                              </div>
                            ) : isItemCancelled ? (
                              <div style={{ color: "#64748b", fontWeight: 600 }}>
                                Cancelled
                              </div>
                            ) : (
                              <div style={{ color: "#64748b", fontWeight: 600 }}>
                                Queued in queue
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            background: "#ffffff",
            borderRadius: "0 0 20px 20px",
          }}
        >
          {failedCount > 0 && (
            <button
              type="button"
              onClick={handleRetryFailed}
              style={{
                padding: "10px 18px",
                borderRadius: "8px",
                border: "1px solid #f87171",
                background: "#fef2f2",
                color: "#991b1b",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <span>🔄</span> Retry Failed ({failedCount})
            </button>
          )}

          {pendingCount > 0 && isRunning && (
            <button
              type="button"
              onClick={handleCancelPending}
              style={{
                padding: "10px 18px",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                background: "#ffffff",
                color: "#475569",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Cancel Pending
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            style={{
              padding: "10px 22px",
              borderRadius: "8px",
              border: "none",
              background: isFinished ? "#047857" : "#334155",
              color: "#ffffff",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {isFinished ? "Done" : "Close"}
          </button>
        </div>
      </div>
    </div>
  );
};
