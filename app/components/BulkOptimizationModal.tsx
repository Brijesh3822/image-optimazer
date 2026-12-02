import React, { useState, useEffect, useRef, useCallback } from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";
import type { ReplaceSuccessData } from "./OptimizationPreviewModal";
import { formatBytes } from "../utils/formatters";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { ProgressBar } from "./ui/ProgressBar";
import { StatusBadge } from "./ui/StatusBadge";
import { RotateCcw, Sparkles, Zap, ShieldCheck } from "./ui/Icons";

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
  width?: number;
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
  width,
  onClose,
  onItemComplete,
  onAllComplete,
}) => {
  const [phase, setPhase] = useState<"confirm" | "running" | "finished">("confirm");
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  const pollingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const notifiedSuccessFilesRef = useRef<Set<string>>(new Set());
  const prevIsOpenRef = useRef(false);
  const [modalFiles, setModalFiles] = useState<ShopifyFile[]>(files);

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

  const stopPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      clearInterval(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
  }, []);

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

            const isDone = data.summary.pending === 0 && data.summary.processing === 0;
            if (isDone) {
              setPhase("finished");
              stopPolling();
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
    [onItemComplete, onAllComplete, format, stopPolling]
  );

  // Initialize confirmation screen when modal opens cleanly (never fire immediately without user review)
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current && files.length > 0) {
      stopPolling();
      setModalFiles(files);
      setJobIds([]);
      setPhase("confirm");
      setIsSubmitting(false);
      setInitError(null);
      setPermissionError(null);
      setSkippedCount(0);
      setItems(initItemsFromFiles(files));
      setSummary({
        total: files.length,
        pending: 0,
        processing: 0,
        completed: 0,
        failed: 0,
        cancelled: 0,
      });
    }
    prevIsOpenRef.current = isOpen;

    return () => {
      stopPolling();
    };
  }, [isOpen, files, initItemsFromFiles, stopPolling]);

  const startBulkOptimization = useCallback(
    async (targetFiles: ShopifyFile[]) => {
      if (!targetFiles || targetFiles.length === 0) return;

      setPhase("running");
      setIsSubmitting(true);
      setInitError(null);
      setPermissionError(null);
      notifiedSuccessFilesRef.current.clear();

      setItems(initItemsFromFiles(targetFiles));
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
            ...(width && width > 0 ? { width } : {}),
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
            setPhase("finished");
            return;
          }

          setInitError(data.error || "Failed to start bulk optimization.");
          setPhase("finished");
          return;
        }

        setSkippedCount(data.skipped || 0);
        const returnedJobIds: string[] = data.jobIds || [];
        setJobIds(returnedJobIds);

        if (returnedJobIds.length > 0) {
          await pollStatus(returnedJobIds);
          stopPolling();
          pollingTimerRef.current = setInterval(() => {
            pollStatus(returnedJobIds);
          }, 1800);
        } else {
          setPhase("finished");
          if (onAllComplete) onAllComplete();
        }
      } catch (err: unknown) {
        setInitError(
          err instanceof Error ? err.message : "Network error while starting bulk optimization."
        );
        setPhase("finished");
      } finally {
        setIsSubmitting(false);
      }
    },
    [format, quality, width, shopDomain, initItemsFromFiles, pollStatus, onAllComplete, stopPolling]
  );

  const handleRetryFailed = async () => {
    const failedJobIds = items.filter((i) => i.status === "FAILED" && i.id).map((i) => i.id!);
    if (summary.failed === 0 && failedJobIds.length === 0) return;

    try {
      setPhase("running");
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
        setItems((prev) =>
          prev.map((it) =>
            it.status === "FAILED" ? { ...it, status: "PENDING", errorMessage: null } : it
          )
        );
        if (jobIds.length > 0) {
          stopPolling();
          await pollStatus(jobIds);
          pollingTimerRef.current = setInterval(() => {
            pollStatus(jobIds);
          }, 1800);
        }
      }
    } catch (retryErr) {
      console.error("[BulkOptimizationModal] Retry error:", retryErr);
    }
  };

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
    if (phase === "running" && summary.pending > 0) {
      const confirmClose = window.confirm(
        "Optimization jobs are running in the background worker. Close this window? Jobs will continue processing."
      );
      if (!confirmClose) return;
    }

    stopPolling();
    setJobIds([]);
    setPhase("confirm");
    setInitError(null);
    setPermissionError(null);
    setSkippedCount(0);
    onClose();
  };

  const totalCount = modalFiles.length || files.length || items.length;
  const completedCount = summary.completed || items.filter((i) => i.status === "COMPLETED").length;
  const failedCount = summary.failed || items.filter((i) => i.status === "FAILED").length;
  const processingCount = summary.processing || items.filter((i) => i.status === "PROCESSING").length;
  const pendingCount = summary.pending || items.filter((i) => i.status === "PENDING").length;
  const cancelledCount = summary.cancelled || items.filter((i) => i.status === "CANCELLED").length;
  const processedCount = completedCount + failedCount + cancelledCount;
  const progressPercent =
    totalCount > 0 ? Math.min(100, Math.round((processedCount / totalCount) * 100)) : 0;

  const isRunning = phase === "running";
  const isFinished = phase === "finished";
  const hasRateLimitDelay = items.some(
    (it) =>
      it.status === "PENDING" &&
      Boolean(it.errorMessage) &&
      /rate limit|throttl|429/i.test(it.errorMessage || "")
  );

  const modalTitle = permissionError
    ? "Permission Required"
    : initError
      ? "Unable to Start Optimization"
      : phase === "confirm"
        ? `Confirm Bulk Optimization (${totalCount} ${totalCount === 1 ? "image" : "images"})`
        : isFinished
          ? "Bulk Optimization Complete"
          : `Processing ${totalCount} ${totalCount === 1 ? "image" : "images"}...`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      preventClose={isSubmitting}
      maxWidth="840px"
      headerVariant="dark"
      eyebrow="Bulk Optimization Queue"
      title={modalTitle}
      bodyBackground="#f8fafc"
      footer={
        phase === "confirm" ? (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", width: "100%" }}>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              Originals are protected automatically if compressed size exceeds source size.
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <Button variant="secondary" size="md" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                icon={<Sparkles size={14} />}
                onClick={() => void startBulkOptimization(modalFiles)}
              >
                Start Optimization ({totalCount})
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap", width: "100%" }}>
            {failedCount > 0 && (
              <Button
                variant="danger"
                size="md"
                icon={<RotateCcw size={13} />}
                onClick={handleRetryFailed}
              >
                Retry Failed ({failedCount})
              </Button>
            )}

            {pendingCount > 0 && isRunning && (
              <Button variant="secondary" size="md" onClick={handleCancelPending}>
                Cancel Pending
              </Button>
            )}

            <Button
              variant={isFinished && !initError ? "success" : "primary"}
              size="md"
              onClick={handleClose}
            >
              {isFinished ? "Done" : "Close (Run in Background)"}
            </Button>
          </div>
        )
      }
    >
      {/* Pre-Flight Confirmation Phase */}
      {phase === "confirm" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Selected Settings Overview */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "16px 18px",
            }}
          >
            <div style={{ fontSize: "13px", fontWeight: 800, color: "#0f172a", marginBottom: "10px" }}>
              Selected Compression Settings
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "10px",
              }}
            >
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 12px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                  Output Format
                </div>
                <div style={{ fontSize: "14px", fontWeight: 800, color: "#4f46e5", marginTop: "2px" }}>
                  {format === "original" ? "Keep Original" : format.toUpperCase()}
                </div>
              </div>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 12px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                  Quality Level
                </div>
                <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a", marginTop: "2px" }}>
                  {quality}%
                </div>
              </div>
              <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "10px 12px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>
                  Dimensions
                </div>
                <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a", marginTop: "2px" }}>
                  {width && width > 0 ? `Max ${width}px wide` : "Preserve original"}
                </div>
              </div>
            </div>
          </div>

          {/* What will happen */}
          <div
            style={{
              background: "#eef2ff",
              border: "1px solid #c7d2fe",
              borderRadius: "12px",
              padding: "12px 16px",
              fontSize: "12px",
              color: "#312e81",
              display: "flex",
              alignItems: "flex-start",
              gap: "10px",
              lineHeight: 1.5,
            }}
          >
            <ShieldCheck size={16} color="#4f46e5" style={{ flexShrink: 0, marginTop: "2px" }} />
            <span>
              Selected images are queued for persistent background processing. Only compressed assets smaller than the original will replace Shopify files; already-optimized or larger results are skipped cleanly.
            </span>
          </div>

          {/* Selected Images Preview List */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "14px 16px",
            }}
          >
            <div style={{ fontSize: "13px", fontWeight: 800, color: "#0f172a", marginBottom: "10px" }}>
              Selected Images ({modalFiles.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "240px", overflowY: "auto" }}>
              {modalFiles.map((f) => (
                <div
                  key={f.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    padding: "8px 10px",
                    borderRadius: "10px",
                    background: "#f8fafc",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                    {f.url ? (
                      <img
                        src={f.url}
                        alt=""
                        style={{
                          width: "34px",
                          height: "34px",
                          borderRadius: "6px",
                          objectFit: "cover",
                          border: "1px solid #e2e8f0",
                          flexShrink: 0,
                        }}
                      />
                    ) : null}
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        color: "#0f172a",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {f.name}
                    </div>
                  </div>
                  <div style={{ fontSize: "11px", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>
                    {formatBytes(f.fileSize)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Running / Finished Progress Phase */}
      {phase !== "confirm" && (
        <>
          {permissionError && (
            <div
              role="alert"
              style={{
                background: "#fffbeb",
                border: "1px solid #fde68a",
                borderRadius: "14px",
                padding: "18px 20px",
                marginBottom: "18px",
                color: "#92400e",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: "14px", marginBottom: "6px" }}>
                Shopify write_files Permission Required
              </div>
              <div style={{ fontSize: "13px", marginBottom: "14px", color: "#78350f" }}>
                {permissionError.message}
              </div>
              <Button
                variant="primary"
                size="sm"
                icon={<Zap size={13} />}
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
              >
                Grant write_files Permission
              </Button>
            </div>
          )}

          {initError && (
            <div
              role="alert"
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "14px",
                padding: "16px",
                marginBottom: "18px",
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
              {/* Progress Overview Card */}
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "16px",
                  padding: "18px 20px",
                  marginBottom: "18px",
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
                      fontSize: "15px",
                      fontWeight: 800,
                      color: isFinished ? "#15803d" : "#4f46e5",
                    }}
                  >
                    {progressPercent}%
                  </span>
                </div>

                <ProgressBar
                  value={progressPercent}
                  height={10}
                  variant={isFinished ? "success" : "primary"}
                />

                {/* Responsive Status Counters */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(105px, 1fr))",
                    gap: "8px",
                    textAlign: "center",
                    marginTop: "16px",
                  }}
                >
                  <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "10px 8px", borderRadius: "10px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 700, color: "#166534", textTransform: "uppercase" }}>Completed</div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#15803d" }}>{completedCount}</div>
                  </div>
                  <div style={{ background: "#eef2ff", border: "1px solid #c7d2fe", padding: "10px 8px", borderRadius: "10px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 700, color: "#3730a3", textTransform: "uppercase" }}>Processing</div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#4f46e5" }}>{processingCount}</div>
                  </div>
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "10px 8px", borderRadius: "10px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Pending</div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#334155" }}>{pendingCount}</div>
                  </div>
                  <div style={{ background: "#fef2f2", border: "1px solid #fecaca", padding: "10px 8px", borderRadius: "10px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 700, color: "#991b1b", textTransform: "uppercase" }}>Failed</div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#b91c1c" }}>{failedCount}</div>
                  </div>
                  <div style={{ background: "#fffbeb", border: "1px solid #fde68a", padding: "10px 8px", borderRadius: "10px" }}>
                    <div style={{ fontSize: "10px", fontWeight: 700, color: "#92400e", textTransform: "uppercase" }}>Skipped</div>
                    <div style={{ fontSize: "18px", fontWeight: 800, color: "#b45309" }}>{skippedCount}</div>
                  </div>
                </div>

                {isRunning && (
                  <div
                    role="status"
                    aria-live="polite"
                    style={{
                      marginTop: "14px",
                      fontSize: "12px",
                      color: hasRateLimitDelay ? "#b45309" : "#475569",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        display: "inline-block",
                        width: "12px",
                        height: "12px",
                        border: "2px solid #c7d2fe",
                        borderTopColor: "#4f46e5",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                        flexShrink: 0,
                      }}
                    />
                    <span>
                      {hasRateLimitDelay
                        ? "Waiting for Shopify API rate limit cooldown... Remaining jobs will resume automatically."
                        : "Background worker active. Tracking live PostgreSQL job status..."}
                    </span>
                  </div>
                )}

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
                      }}
                    >
                      {failedCount === 0
                        ? `Batch finished (${totalCount} selected)`
                        : `Finished with ${failedCount} failed job(s) — click Retry Failed below`}
                    </div>
                    <div style={{ fontSize: "12px", color: failedCount === 0 ? "#166534" : "#78350f" }}>
                      {completedCount} completed, {failedCount} failed, {skippedCount} skipped
                      {cancelledCount > 0 ? `, ${cancelledCount} cancelled` : ""}.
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
                  maxHeight: "340px",
                  overflowY: "auto",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    marginBottom: "12px",
                  }}
                >
                  Optimization Queue Details ({items.length})
                </div>

                {items.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "20px", color: "#64748b", fontSize: "13px" }}>
                    Initializing optimization queue...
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
                            flexWrap: "wrap",
                            gap: "10px",
                            padding: "10px 14px",
                            borderRadius: "10px",
                            background: isItemCompleted
                              ? "#f0fdf4"
                              : isItemFailed
                                ? "#fef2f2"
                                : isItemProcessing
                                  ? "#eef2ff"
                                  : "#f8fafc",
                            border: isItemCompleted
                              ? "1px solid #bbf7d0"
                              : isItemFailed
                                ? "1px solid #fecaca"
                                : isItemProcessing
                                  ? "1px solid #c7d2fe"
                                  : "1px solid #e2e8f0",
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, flex: "1 1 200px" }}>
                            <StatusBadge status={item.status} size="sm" />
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
                                {formatBytes(item.originalSize || 0)} → {formatBytes(item.optimizedSize)}{" "}
                                <span style={{ background: "#dcfce7", padding: "2px 6px", borderRadius: "4px" }}>
                                  -{item.savedPercentage || 0}%
                                </span>
                              </div>
                            ) : isItemFailed ? (
                              <div style={{ color: "#b91c1c", fontWeight: 600 }}>
                                {item.errorMessage || "Failed"}
                              </div>
                            ) : isItemProcessing ? (
                              <div style={{ color: "#4338ca", fontWeight: 600 }}>
                                Compressing &amp; updating Shopify...
                              </div>
                            ) : isItemCancelled ? (
                              <div style={{ color: "#64748b", fontWeight: 600 }}>
                                Cancelled
                              </div>
                            ) : item.errorMessage ? (
                              <div style={{ color: "#b45309", fontWeight: 600 }}>
                                Retry scheduled: {item.errorMessage}
                              </div>
                            ) : (
                              <div style={{ color: "#64748b", fontWeight: 600 }}>
                                Waiting in queue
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
        </>
      )}
    </Modal>
  );
};
