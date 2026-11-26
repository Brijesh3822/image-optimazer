import React, { useState, useEffect } from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";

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
  loading: boolean;
  data: OptimizationPreviewData | null;
  error: string | null;
  onClose: () => void;
  onOptimizationSuccess?: (result: ReplaceSuccessData) => void;
}

import { formatBytes } from "../utils/formatters";

export const OptimizationPreviewModal: React.FC<OptimizationPreviewModalProps> = ({
  isOpen,
  file,
  shopDomain,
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

  // Reset state when modal opens with a new file
  useEffect(() => {
    if (isOpen) {
      setReplacing(false);
      setReplaceStep("Optimizing image...");
      setReplaceError(null);
      setReauthUrl(null);
      setCompletedData(null);
      setCheckingPermissions(false);
    }
  }, [isOpen, file?.id]);

  if (!isOpen || !file) return null;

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

    // Step progression animation timers for clear UX feedback
    setReplaceStep("Optimizing image with Sharp...");
    const t1 = setTimeout(() => setReplaceStep("Uploading to Shopify storage..."), 700);
    const t2 = setTimeout(() => setReplaceStep("Updating Shopify file..."), 1500);
    const t3 = setTimeout(() => setReplaceStep("Waiting for Shopify processing..."), 2300);

    try {
      const response = await fetch("/api/optimize-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileId: file.id,
          imageUrl: file.url,
          fileName: file.name,
          altText: file.alt,
          format: "webp",
          quality: 80,
        }),
      });

      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);

      setReplaceStep("Verifying updated file...");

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
    if (replacing) return; // Prevent closing mid-mutation
    onClose();
  };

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
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif",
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
          maxWidth: "840px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow:
            "0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            borderRadius: "20px 20px 0 0",
            color: "#ffffff",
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
                marginBottom: "4px",
              }}
            >
              {completedData ? "Optimization Complete" : "Before / After Preview"}
            </div>
            <div style={{ fontSize: "18px", fontWeight: 800 }}>
              {file.name}
            </div>
          </div>
          {!replacing && (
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
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontSize: "18px",
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div style={{ padding: "24px", background: "#f8fafc", flexGrow: 1 }}>
          {/* Initial Optimization Loading State */}
          {loading && (
            <div
              style={{
                textAlign: "center",
                padding: "48px 24px",
                color: "#1e293b",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  width: "48px",
                  height: "48px",
                  border: "4px solid #e2e8f0",
                  borderTopColor: "#2563eb",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                  marginBottom: "16px",
                }}
              />
              <style>{`
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
              `}</style>
              <div style={{ fontSize: "16px", fontWeight: 700 }}>
                Downloading & Optimizing with Sharp...
              </div>
              <div style={{ fontSize: "13px", color: "#64748b", marginTop: "6px" }}>
                Generating lossless/high-compression WebP preview.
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
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  width: "52px",
                  height: "52px",
                  border: "4px solid #dcfce7",
                  borderTopColor: "#059669",
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                  marginBottom: "16px",
                }}
              />
              <div style={{ fontSize: "18px", fontWeight: 800, color: "#065f46" }}>
                {replaceStep}
              </div>
              <div style={{ fontSize: "13px", color: "#64748b", marginTop: "6px" }}>
                Please keep this window open while Shopify processes the file update.
              </div>
            </div>
          )}

          {/* Specialized UI when optimization is skipped (e.g. larger file) */}
          {!loading && !replacing && (data?.error?.includes("larger") || replaceError?.includes("larger")) && (
            <div
              style={{
                background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
                border: "1px solid #fde68a",
                borderRadius: "16px",
                padding: "22px 24px",
                color: "#92400e",
                marginBottom: "20px",
                boxShadow: "0 6px 12px -2px rgba(217, 119, 6, 0.12)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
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
                    fontWeight: 800,
                  }}
                >
                  ⏸
                </span>
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 800, color: "#92400e" }}>
                    OPTIMIZATION SKIPPED
                  </div>
                  <div style={{ fontSize: "13px", color: "#b45309" }}>
                    The optimized image was not smaller than the original.
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: "10px",
                  background: "rgba(255, 255, 255, 0.7)",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  border: "1px solid #fef3c7",
                  marginBottom: "12px",
                }}
              >
                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#b45309", textTransform: "uppercase" }}>
                    Original Size
                  </div>
                  <div style={{ fontSize: "16px", fontWeight: 800, color: "#78350f" }}>
                    {formatBytes(data?.originalSize || file?.fileSize)}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#b45309", textTransform: "uppercase" }}>
                    Optimized Size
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
                    0 B (0.00%)
                  </div>
                </div>
              </div>

              <div style={{ fontSize: "12px", color: "#92400e", display: "flex", justifyContent: "space-between" }}>
                <span><strong>Shopify:</strong> File was not updated (Protected)</span>
                <span><strong>Reason:</strong> Optimized file is larger or equal to original.</span>
              </div>
            </div>
          )}

          {/* Standard Errors/Notices from initial preview or replacement */}
          {!loading && !replacing && !(data?.error?.includes("larger") || replaceError?.includes("larger")) && (error || replaceError || (data && !data.success)) && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "14px",
                padding: "20px",
                color: "#991b1b",
                marginBottom: "16px",
              }}
            >
              <div style={{ fontSize: "16px", fontWeight: 800, marginBottom: "8px" }}>
                Optimization Notice
              </div>
              <div style={{ fontSize: "14px", lineHeight: 1.6, marginBottom: "10px" }}>
                {/write_files|access denied|access scope|permissions|missing_scope/i.test(
                  replaceError || error || data?.error || ""
                )
                  ? "Image replacement requires permission to modify Shopify Files."
                  : replaceError || error || data?.error || "Could not optimize this file."}
              </div>

              {/write_files|access denied|access scope|permissions|reauth/i.test(
                replaceError || error || data?.error || ""
              ) && (
                <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-start" }}>
                  <div
                    style={{
                      background: "#fee2e2",
                      border: "1px solid #fca5a5",
                      color: "#991b1b",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                  >
                    Required permission: <code>write_files</code>
                  </div>
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                    <button
                      type="button"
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
                      style={{
                        background: "#047857",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        padding: "10px 18px",
                        fontSize: "13px",
                        fontWeight: 800,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        boxShadow: "0 4px 6px -1px rgba(4, 120, 87, 0.2)",
                      }}
                    >
                      <span>⚡</span> Grant File Permission in Shopify
                    </button>

                    <button
                      type="button"
                      onClick={handleVerifyPermissions}
                      disabled={checkingPermissions}
                      style={{
                        background: "#ffffff",
                        color: "#1e293b",
                        border: "1px solid #cbd5e1",
                        borderRadius: "8px",
                        padding: "10px 16px",
                        fontSize: "13px",
                        fontWeight: 700,
                        cursor: checkingPermissions ? "not-allowed" : "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span>🔄</span> {checkingPermissions ? "Checking..." : "Verify Permission"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SUCCESS UI — Final Complete State */}
          {!loading && !replacing && completedData && (
            <div>
              <div
                style={{
                  background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
                  borderRadius: "16px",
                  padding: "22px 24px",
                  color: "#ffffff",
                  marginBottom: "20px",
                  boxShadow: "0 10px 20px -3px rgba(4, 120, 87, 0.25)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                  <div
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: "#10b981",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                    }}
                  >
                    ✓
                  </div>
                  <div style={{ fontSize: "20px", fontWeight: 800 }}>
                    Image optimized successfully
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    gap: "12px",
                    background: "rgba(255, 255, 255, 0.1)",
                    borderRadius: "12px",
                    padding: "14px 16px",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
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
                  <span>Status: OPTIMIZED (Shopify file updated)</span>
                </div>
              </div>
            </div>
          )}

          {/* Standard Side-by-Side Preview (When data is available and not yet replaced or replacing) */}
          {!loading && !replacing && data && data.success && !completedData && (
            <div>
              {/* Savings Summary Banner */}
              <div
                style={{
                  background: "linear-gradient(135deg, #065f46 0%, #047857 100%)",
                  borderRadius: "14px",
                  padding: "16px 20px",
                  color: "#ffffff",
                  marginBottom: "20px",
                  boxShadow: "0 10px 15px -3px rgba(6, 95, 70, 0.2)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                      color: "#a7f3d0",
                      fontWeight: 700,
                    }}
                  >
                    Optimization Savings
                  </div>
                  <div style={{ fontSize: "24px", fontWeight: 800, marginTop: "2px" }}>
                    Saved {formatBytes(data.savedBytes)}{" "}
                    <span style={{ fontSize: "18px", color: "#6ee7b7", fontWeight: 700 }}>
                      ({data.savedPercentage}%)
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.15)",
                    padding: "8px 14px",
                    borderRadius: "10px",
                    fontSize: "12px",
                    fontWeight: 700,
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                  }}
                >
                  {data.originalFormat?.toUpperCase()} → {data.optimizedFormat?.toUpperCase()}
                </div>
              </div>

              {/* Side-by-Side Comparison */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: "18px",
                }}
              >
                {/* BEFORE (Original) */}
                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "16px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "12px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 800,
                        color: "#64748b",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      Before (Original)
                    </span>
                    <span
                      style={{
                        background: "#f1f5f9",
                        color: "#475569",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: 700,
                      }}
                    >
                      {data.originalFormat?.toUpperCase() || file.type}
                    </span>
                  </div>

                  <div
                    style={{
                      width: "100%",
                      height: "200px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      background: "#0f172a",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "14px",
                    }}
                  >
                    {file.url ? (
                      <img
                        src={file.url}
                        alt="Original preview"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>No preview</span>
                    )}
                  </div>

                  <div style={{ fontSize: "12px", color: "#334155", lineHeight: 1.8 }}>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>Filename:</span>{" "}
                      <strong style={{ wordBreak: "break-all" }}>{data.originalFileName || file.name}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>Format:</span>{" "}
                      <strong>{data.originalFormat?.toUpperCase()}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>Dimensions:</span>{" "}
                      <strong>
                        {data.originalWidth && data.originalHeight
                          ? `${data.originalWidth} × ${data.originalHeight}`
                          : file.width && file.height
                            ? `${file.width} × ${file.height}`
                            : "N/A"}
                      </strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>File size:</span>{" "}
                      <strong>{formatBytes(data.originalSize || file.fileSize)}</strong>
                    </div>
                  </div>
                </div>

                {/* AFTER (Optimized) */}
                <div
                  style={{
                    background: "#ffffff",
                    border: "2px solid #10b981",
                    borderRadius: "14px",
                    padding: "16px",
                    boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.1)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "12px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 800,
                        color: "#059669",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      After (Optimized)
                    </span>
                    <span
                      style={{
                        background: "#d1fae5",
                        color: "#065f46",
                        padding: "3px 8px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        fontWeight: 800,
                      }}
                    >
                      {data.optimizedFormat?.toUpperCase()}
                    </span>
                  </div>

                  <div
                    style={{
                      width: "100%",
                      height: "200px",
                      borderRadius: "10px",
                      overflow: "hidden",
                      background: "#0f172a",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "14px",
                    }}
                  >
                    {data.optimizedDataUrl ? (
                      <img
                        src={data.optimizedDataUrl}
                        alt="Optimized preview"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          objectFit: "contain",
                          display: "block",
                        }}
                      />
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>Generated WebP</span>
                    )}
                  </div>

                  <div style={{ fontSize: "12px", color: "#334155", lineHeight: 1.8 }}>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>Filename:</span>{" "}
                      <strong style={{ wordBreak: "break-all", color: "#047857" }}>
                        {data.optimizedFileName}
                      </strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>Format:</span>{" "}
                      <strong>{data.optimizedFormat?.toUpperCase()}</strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>Dimensions:</span>{" "}
                      <strong>
                        {data.optimizedWidth} × {data.optimizedHeight}
                      </strong>
                    </div>
                    <div>
                      <span style={{ color: "#64748b", fontWeight: 600 }}>File size:</span>{" "}
                      <strong style={{ color: "#047857" }}>{formatBytes(data.optimizedSize)}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
          <button
            type="button"
            onClick={handleClose}
            disabled={replacing}
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              color: "#334155",
              fontSize: "13px",
              fontWeight: 700,
              cursor: replacing ? "not-allowed" : "pointer",
            }}
          >
            {completedData ? "Close" : "Cancel"}
          </button>

          {!loading && !completedData && data && data.success && (
            <button
              type="button"
              onClick={handleOptimizeAndReplace}
              disabled={replacing}
              style={{
                padding: "10px 22px",
                borderRadius: "8px",
                border: "none",
                background: replacing ? "#94a3b8" : "#047857",
                color: "#ffffff",
                fontSize: "13px",
                fontWeight: 700,
                cursor: replacing ? "not-allowed" : "pointer",
                boxShadow: "0 4px 6px -1px rgba(4, 120, 87, 0.2)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span>⚡</span> {replacing ? replaceStep : "Optimize & Replace"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
