import React, { useState, useEffect } from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";
import { formatBytes } from "../utils/formatters";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { CheckCircle2, Clock, RefreshCw, Zap } from "./ui/Icons";

export interface OptimizationPreviewData {
  success: boolean;
  originalFileName?: string;
  optimizedFileName?: string;
  originalSize?: number;
  optimizedSize?: number;
  savedBytes?: number;
  savedPercentage?: number;
  originalWidth?: number;
  originalHeight?: number;
  optimizedWidth?: number;
  optimizedHeight?: number;
  originalFormat?: string;
  optimizedFormat?: string;
  optimizedDataUrl?: string;
  error?: string;
}

export interface ReplaceSuccessData {
  success: true;
  fileId: string;
  originalFileName: string;
  optimizedFileName: string;
  originalUrl: string;
  optimizedUrl: string;
  originalSize: number;
  optimizedSize: number;
  savedBytes: number;
  savedPercentage: number;
  originalWidth: number;
  originalHeight: number;
  optimizedWidth: number;
  optimizedHeight: number;
  originalFormat: string;
  optimizedFormat: string;
  shopifyStatus: string;
}

interface OptimizationPreviewModalProps {
  isOpen: boolean;
  file: ShopifyFile | null;
  shopDomain?: string;
  format?: string;
  quality?: number;
  width?: number;
  loading: boolean;
  data: OptimizationPreviewData | null;
  error: string | null;
  onClose: () => void;
  onOptimizationSuccess?: (result: ReplaceSuccessData) => void;
}

export const OptimizationPreviewModal: React.FC<OptimizationPreviewModalProps> = ({
  isOpen,
  file,
  shopDomain,
  format = "webp",
  quality = 80,
  width,
  loading,
  data,
  error,
  onClose,
  onOptimizationSuccess,
}) => {
  const [replacing, setReplacing] = useState(false);
  const [replaceStep, setReplaceStep] = useState<string>("Optimizing image...");
  const [replaceError, setReplaceError] = useState<string | null>(null);
  const [reauthUrl, setReauthUrl] = useState<string | null>(null);
  const [completedData, setCompletedData] = useState<ReplaceSuccessData | null>(null);
  const [checkingPermissions, setCheckingPermissions] = useState(false);
  const [viewMode, setViewMode] = useState<"slider" | "side_by_side">("slider");
  const [sliderPosition, setSliderPosition] = useState<number>(50);

  // Reset state when modal opens with a new file
  useEffect(() => {
    if (isOpen) {
      setReplacing(false);
      setReplaceStep("Optimizing image...");
      setReplaceError(null);
      setReauthUrl(null);
      setCompletedData(null);
      setCheckingPermissions(false);
      setSliderPosition(50);
    }
  }, [isOpen, file?.id]);

  if (!file) return null;

  const handleVerifyPermissions = async () => {
    setCheckingPermissions(true);
    try {
      const response = await fetch("/api/permissions");
      const result = await response.json();
      if (result.hasWriteFiles || result.success) {
        setReplaceError(null);
        setReauthUrl(null);
      } else {
        setReplaceError(
          result.message ||
            "The app still needs 'write_files' permission. Please approve the permission update in Shopify."
        );
        if (result.reauthUrl) {
          setReauthUrl(result.reauthUrl);
        }
      }
    } catch (err: unknown) {
      setReplaceError(err instanceof Error ? err.message : "Failed to verify permissions.");
    } finally {
      setCheckingPermissions(false);
    }
  };

  const handleOptimizeAndReplace = async () => {
    if (replacing || completedData || !file.url) return;

    setReplacing(true);
    setReplaceError(null);
    setReauthUrl(null);

    setReplaceStep("Compressing image with Sharp...");
    const t1 = setTimeout(() => setReplaceStep("Uploading staged asset to Shopify..."), 700);
    const t2 = setTimeout(() => setReplaceStep("Updating Shopify file record..."), 1500);
    const t3 = setTimeout(() => setReplaceStep("Waiting for Shopify CDN processing..."), 2300);

    try {
      const response = await fetch("/api/optimize-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileId: file.id,
          imageUrl: file.url,
          fileName: file.name,
          altText: file.alt,
          format,
          quality,
          ...(width && width > 0 ? { width } : {}),
        }),
      });

      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);

      setReplaceStep("Verifying updated Shopify file...");

      const result = await response.json();

      if (!result.success) {
        setReplaceError(result.error || "Shopify file update failed.");
        if (result.reauthUrl) {
          setReauthUrl(result.reauthUrl);
        }
        setReplacing(false);
        return;
      }

      setReplaceStep("Optimization complete.");
      setCompletedData(result as ReplaceSuccessData);
      setReplacing(false);

      if (onOptimizationSuccess) {
        onOptimizationSuccess(result as ReplaceSuccessData);
      }
    } catch (err: unknown) {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      setReplaceError(err instanceof Error ? err.message : "Failed to execute optimization and replacement.");
      setReplacing(false);
    }
  };

  const handleClose = () => {
    if (replacing) return;
    onClose();
  };

  const isSkippedNotice = Boolean(data?.error?.includes("larger") || replaceError?.includes("larger"));
  const effectiveError = replaceError || error || (data && !data.success ? data.error : null);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      preventClose={replacing}
      maxWidth="880px"
      headerVariant="dark"
      eyebrow={completedData ? "Optimization Complete" : "Before / After Inspection"}
      title={file.name}
      bodyBackground="#f8fafc"
      footer={
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", width: "100%" }}>
          <div style={{ fontSize: "12px", color: "#64748b" }}>
            {!loading && data?.success && !completedData && (
              <span>
                Target: <strong>{format === "original" ? "Original" : format.toUpperCase()}</strong> • Quality:{" "}
                <strong>{quality}%</strong>
                {width ? ` • Max ${width}px wide` : ""}
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <Button
              variant="secondary"
              size="md"
              onClick={handleClose}
              disabled={replacing}
            >
              {completedData ? "Done" : "Cancel"}
            </Button>

            {!loading && !completedData && data && data.success && (
              <Button
                variant="primary"
                size="md"
                icon={<Zap size={14} />}
                onClick={handleOptimizeAndReplace}
                loading={replacing}
                loadingText={replaceStep}
              >
                Optimize &amp; Replace
              </Button>
            )}
          </div>
        </div>
      }
    >
      {/* Initial Optimization Loading State */}
      {loading && (
        <div style={{ textAlign: "center", padding: "48px 24px", color: "#1e293b" }}>
          <div
            style={{
              display: "inline-block",
              width: "44px",
              height: "44px",
              border: "4px solid #e2e8f0",
              borderTopColor: "#4f46e5",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              marginBottom: "16px",
            }}
          />
          <div style={{ fontSize: "16px", fontWeight: 700 }}>
            Generating Optimization Preview...
          </div>
          <div style={{ fontSize: "13px", color: "#64748b", marginTop: "6px" }}>
            Compressing {format === "original" ? "native format" : format.toUpperCase()} preview at quality {quality}%.
          </div>
        </div>
      )}

      {/* Replacement Processing Overlay State */}
      {replacing && (
        <div
          style={{
            textAlign: "center",
            padding: "48px 24px",
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid #e2e8f0",
          }}
        >
          <div
            style={{
              display: "inline-block",
              width: "48px",
              height: "48px",
              border: "4px solid #e0e7ff",
              borderTopColor: "#4f46e5",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              marginBottom: "16px",
            }}
          />
          <div style={{ fontSize: "17px", fontWeight: 800, color: "#312e81" }}>
            {replaceStep}
          </div>
          <div style={{ fontSize: "13px", color: "#64748b", marginTop: "6px" }}>
            Please keep this dialog open while Shopify processes the updated image asset.
          </div>
        </div>
      )}

      {/* Skipped Output Larger Guard */}
      {!loading && !replacing && isSkippedNotice && (
        <div
          style={{
            background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
            border: "1px solid #fde68a",
            borderRadius: "16px",
            padding: "20px 22px",
            color: "#92400e",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
            <span
              style={{
                background: "#d97706",
                color: "#ffffff",
                borderRadius: "50%",
                width: "28px",
                height: "28px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Clock size={15} />
            </span>
            <div>
              <div style={{ fontSize: "16px", fontWeight: 800, color: "#92400e" }}>
                Optimization Skipped (Original Kept)
              </div>
              <div style={{ fontSize: "13px", color: "#b45309" }}>
                The compressed output was not smaller than the original image, so your Shopify asset was left untouched.
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "10px",
              background: "rgba(255, 255, 255, 0.75)",
              borderRadius: "12px",
              padding: "12px 14px",
              border: "1px solid #fef3c7",
            }}
          >
            <div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#b45309", textTransform: "uppercase" }}>
                Original Size
              </div>
              <div style={{ fontSize: "16px", fontWeight: 800, color: "#78350f" }}>
                {formatBytes(data?.originalSize || file.fileSize)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#b45309", textTransform: "uppercase" }}>
                Preview Size
              </div>
              <div style={{ fontSize: "16px", fontWeight: 800, color: "#78350f" }}>
                {formatBytes(data?.optimizedSize || data?.originalSize)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#b45309", textTransform: "uppercase" }}>
                Space Saved
              </div>
              <div style={{ fontSize: "16px", fontWeight: 800, color: "#78350f" }}>
                0 B (0%)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Standard Error / Permission Recovery Notice */}
      {!loading && !replacing && !isSkippedNotice && effectiveError && (
        <div
          role="alert"
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "14px",
            padding: "20px",
            color: "#991b1b",
          }}
        >
          <div style={{ fontSize: "15px", fontWeight: 800, marginBottom: "6px" }}>
            Unable to Optimize Preview
          </div>
          <div style={{ fontSize: "13px", lineHeight: 1.55, marginBottom: "10px" }}>
            {/write_files|access denied|access scope|permissions|missing_scope/i.test(effectiveError)
              ? "Image replacement requires permission to modify Shopify Files (write_files)."
              : effectiveError}
          </div>

          {/write_files|access denied|access scope|permissions|reauth/i.test(effectiveError) && (
            <div style={{ marginTop: "12px", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <Button
                variant="primary"
                size="sm"
                icon={<Zap size={13} />}
                onClick={() => {
                  const target =
                    reauthUrl ||
                    (shopDomain ? `https://${shopDomain}/admin/oauth/install` : "/auth/login");
                  const absoluteUrl = target.startsWith("http")
                    ? target
                    : `${window.location.origin}${target}`;
                  try {
                    if (window.top && window.top !== window) {
                      window.top.location.href = absoluteUrl;
                    } else {
                      window.location.href = absoluteUrl;
                    }
                  } catch {
                    window.open(absoluteUrl, "_top");
                  }
                }}
              >
                Grant write_files Permission
              </Button>

              <Button
                variant="secondary"
                size="sm"
                icon={<RefreshCw size={13} />}
                loading={checkingPermissions}
                loadingText="Checking..."
                onClick={handleVerifyPermissions}
              >
                Verify Permission
              </Button>
            </div>
          )}
        </div>
      )}

      {/* SUCCESS UI */}
      {!loading && !replacing && completedData && (
        <div
          style={{
            background: "linear-gradient(135deg, #065f46 0%, #047857 100%)",
            borderRadius: "16px",
            padding: "22px 24px",
            color: "#ffffff",
            boxShadow: "0 10px 20px -3px rgba(4, 120, 87, 0.25)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
            <CheckCircle2 size={24} color="#6ee7b7" />
            <div style={{ fontSize: "19px", fontWeight: 800 }}>
              Image optimized and updated in Shopify
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "12px",
              background: "rgba(255, 255, 255, 0.12)",
              borderRadius: "12px",
              padding: "14px 16px",
              border: "1px solid rgba(255, 255, 255, 0.18)",
            }}
          >
            <div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", color: "#a7f3d0", fontWeight: 700 }}>
                Original Size
              </div>
              <div style={{ fontSize: "17px", fontWeight: 800, marginTop: "2px" }}>
                {formatBytes(completedData.originalSize)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", color: "#a7f3d0", fontWeight: 700 }}>
                Optimized Size
              </div>
              <div style={{ fontSize: "17px", fontWeight: 800, marginTop: "2px" }}>
                {formatBytes(completedData.optimizedSize)}
              </div>
            </div>

            <div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", color: "#a7f3d0", fontWeight: 700 }}>
                Space Saved
              </div>
              <div style={{ fontSize: "17px", fontWeight: 800, color: "#6ee7b7", marginTop: "2px" }}>
                {formatBytes(completedData.savedBytes)} ({completedData.savedPercentage}%)
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: "14px",
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
              fontSize: "12px",
              color: "#d1fae5",
              fontWeight: 600,
            }}
          >
            <span>
              Format: {completedData.originalFormat.toUpperCase()} → {completedData.optimizedFormat.toUpperCase()}
            </span>
            <span>
              Dimensions: {completedData.optimizedWidth} × {completedData.optimizedHeight}
            </span>
          </div>
        </div>
      )}

      {/* Before / After Interactive Comparison View */}
      {!loading && !replacing && data && data.success && !completedData && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Savings Summary Banner + View Mode Switcher */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "16px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.06em", color: "#15803d", fontWeight: 800 }}>
                Estimated Savings ({data.originalFormat?.toUpperCase()} → {data.optimizedFormat?.toUpperCase()})
              </div>
              <div style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", marginTop: "2px" }}>
                {formatBytes(data.savedBytes)}{" "}
                <span style={{ fontSize: "15px", color: "#15803d", fontWeight: 800 }}>
                  ({data.savedPercentage}% smaller)
                </span>
              </div>
            </div>

            <div
              role="group"
              aria-label="Comparison view mode"
              style={{
                display: "inline-flex",
                background: "#f1f5f9",
                padding: "3px",
                borderRadius: "10px",
                gap: "3px",
              }}
            >
              <button
                type="button"
                aria-pressed={viewMode === "slider"}
                onClick={() => setViewMode("slider")}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "none",
                  background: viewMode === "slider" ? "#ffffff" : "transparent",
                  color: viewMode === "slider" ? "#4f46e5" : "#475569",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: viewMode === "slider" ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                }}
              >
                Comparison Slider
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "side_by_side"}
                onClick={() => setViewMode("side_by_side")}
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: "none",
                  background: viewMode === "side_by_side" ? "#ffffff" : "transparent",
                  color: viewMode === "side_by_side" ? "#4f46e5" : "#475569",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: viewMode === "side_by_side" ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
                }}
              >
                Side-by-Side
              </button>
            </div>
          </div>

          {viewMode === "slider" && file.url && data.optimizedDataUrl ? (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "16px",
                padding: "16px",
              }}
            >
              {/* Interactive Split Comparison Viewport */}
              <div
                className="s-checkerboard"
                style={{
                  position: "relative",
                  width: "100%",
                  height: "320px",
                  borderRadius: "12px",
                  overflow: "hidden",
                  border: "1px solid #cbd5e1",
                  userSelect: "none",
                }}
              >
                {/* Optimized Base Layer (After) */}
                <img
                  src={data.optimizedDataUrl}
                  alt="Optimized preview"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    pointerEvents: "none",
                  }}
                />

                {/* Original Clipped Layer (Before) */}
                <img
                  src={file.url}
                  alt="Original preview"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`,
                    pointerEvents: "none",
                  }}
                />

                {/* Divider Line */}
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: `${sliderPosition}%`,
                    width: "2px",
                    background: "#4f46e5",
                    boxShadow: "0 0 0 1px rgba(255,255,255,0.8)",
                    pointerEvents: "none",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: "#4f46e5",
                      color: "#ffffff",
                      border: "2px solid #ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "11px",
                      fontWeight: 800,
                      boxShadow: "0 2px 8px rgba(15, 23, 42, 0.35)",
                    }}
                  >
                    ↔
                  </div>
                </div>

                {/* Top Corner Labels */}
                <div
                  style={{
                    position: "absolute",
                    top: "10px",
                    left: "10px",
                    background: "rgba(15, 23, 42, 0.82)",
                    color: "#ffffff",
                    padding: "4px 9px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  Before • {formatBytes(data.originalSize || file.fileSize)}
                </div>

                <div
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    background: "rgba(4, 120, 87, 0.9)",
                    color: "#ffffff",
                    padding: "4px 9px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: 700,
                  }}
                >
                  After • {formatBytes(data.optimizedSize)}
                </div>
              </div>

              {/* Accessible Range Scrubber */}
              <div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "12px" }}>
                <label htmlFor="preview-split-slider" style={{ fontSize: "12px", fontWeight: 700, color: "#475569", whiteSpace: "nowrap" }}>
                  Split Position
                </label>
                <input
                  id="preview-split-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={sliderPosition}
                  onChange={(e) => setSliderPosition(Number(e.target.value))}
                  style={{ width: "100%", accentColor: "#4f46e5", cursor: "ew-resize" }}
                />
                <span style={{ fontSize: "12px", fontWeight: 700, color: "#0f172a", minWidth: "36px", textAlign: "right" }}>
                  {sliderPosition}%
                </span>
              </div>
            </div>
          ) : (
            /* Responsive Side-by-Side Comparison */
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "16px",
              }}
            >
              {/* BEFORE */}
              <div
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "14px",
                  padding: "16px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Before (Original)
                  </span>
                  <span style={{ background: "#f1f5f9", color: "#475569", padding: "3px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: 700 }}>
                    {data.originalFormat?.toUpperCase() || file.type}
                  </span>
                </div>

                <div
                  className="s-checkerboard"
                  style={{
                    width: "100%",
                    height: "200px",
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "14px",
                  }}
                >
                  {file.url ? (
                    <img src={file.url} alt="Original preview" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                  ) : (
                    <span style={{ color: "#64748b", fontSize: "12px" }}>No preview</span>
                  )}
                </div>

                <div style={{ fontSize: "12px", color: "#334155", lineHeight: 1.75 }}>
                  <div><span style={{ color: "#64748b" }}>File:</span> <strong style={{ wordBreak: "break-all" }}>{data.originalFileName || file.name}</strong></div>
                  <div><span style={{ color: "#64748b" }}>Dimensions:</span> <strong>{data.originalWidth || file.width || "?"} × {data.originalHeight || file.height || "?"}</strong></div>
                  <div><span style={{ color: "#64748b" }}>File size:</span> <strong>{formatBytes(data.originalSize || file.fileSize)}</strong></div>
                </div>
              </div>

              {/* AFTER */}
              <div
                style={{
                  background: "#ffffff",
                  border: "2px solid #10b981",
                  borderRadius: "14px",
                  padding: "16px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 800, color: "#047857", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    After (Optimized)
                  </span>
                  <span style={{ background: "#dcfce7", color: "#15803d", padding: "3px 8px", borderRadius: "6px", fontSize: "11px", fontWeight: 800 }}>
                    {data.optimizedFormat?.toUpperCase()}
                  </span>
                </div>

                <div
                  className="s-checkerboard"
                  style={{
                    width: "100%",
                    height: "200px",
                    borderRadius: "10px",
                    overflow: "hidden",
                    border: "1px solid #bbf7d0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: "14px",
                  }}
                >
                  {data.optimizedDataUrl ? (
                    <img src={data.optimizedDataUrl} alt="Optimized preview" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                  ) : (
                    <span style={{ color: "#64748b", fontSize: "12px" }}>No preview available</span>
                  )}
                </div>

                <div style={{ fontSize: "12px", color: "#334155", lineHeight: 1.75 }}>
                  <div><span style={{ color: "#64748b" }}>File:</span> <strong style={{ wordBreak: "break-all", color: "#15803d" }}>{data.optimizedFileName}</strong></div>
                  <div><span style={{ color: "#64748b" }}>Dimensions:</span> <strong>{data.optimizedWidth} × {data.optimizedHeight}</strong></div>
                  <div><span style={{ color: "#64748b" }}>File size:</span> <strong style={{ color: "#15803d" }}>{formatBytes(data.optimizedSize)}</strong></div>
                </div>
              </div>
            </div>
          )}

          {/* Honest Quality Inspection Note */}
          <div style={{ fontSize: "11px", color: "#64748b", textAlign: "center" }}>
            Preview generated at {quality}% quality. Visually inspect edges and text details before replacing your live Shopify file.
          </div>
        </div>
      )}
    </Modal>
  );
};
