import React from "react";
import type { HistoryRecord } from "./OptimizationHistoryTable";
import { formatBytes, formatDate } from "../utils/formatters";

interface OptimizationDetailsModalProps {
  isOpen: boolean;
  record: HistoryRecord | null;
  onClose: () => void;
  onReoptimize?: (record: HistoryRecord) => void;
}

export const OptimizationDetailsModal: React.FC<OptimizationDetailsModalProps> = ({
  isOpen,
  record,
  onClose,
  onReoptimize,
}) => {
  if (!isOpen || !record) return null;

  const isCompleted = record.status === "COMPLETED";
  const isFailed = record.status === "FAILED";
  const isSkipped = record.status === "RESTORED" || (record.errorMessage && record.errorMessage.includes("larger"));
  const displayStatus = isCompleted ? "OPTIMIZED" : isSkipped ? "SKIPPED" : isFailed ? "FAILED" : record.status;
  const statusColor = isCompleted ? "#047857" : isSkipped ? "#b45309" : "#b91c1c";
  const statusBg = isCompleted ? "#dcfce7" : isSkipped ? "#fef3c7" : "#fee2e2";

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
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") onClose();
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
          maxWidth: "680px",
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
            <div style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#93c5fd" }}>
              Optimization Details
            </div>
            <div style={{ fontSize: "18px", fontWeight: 800, marginTop: "2px" }}>
              {record.optimizedFileName || record.originalFileName || "Image"}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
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

        {/* Modal Content */}
        <div style={{ padding: "24px", background: "#f8fafc", flexGrow: 1 }}>
          {/* Top Status & Image Preview */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "140px 1fr",
              gap: "18px",
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "16px",
              marginBottom: "20px",
              boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
            }}
          >
            <div>
              {record.optimizedUrl || record.originalUrl ? (
                <img
                  src={record.optimizedUrl || record.originalUrl}
                  alt=""
                  style={{
                    width: "100%",
                    height: "140px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    background: "#f1f5f9",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "140px",
                    borderRadius: "10px",
                    background: "#e2e8f0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#64748b",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  PREVIEW
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                  <span
                    style={{
                      background: statusBg,
                      color: statusColor,
                      padding: "4px 10px",
                      borderRadius: "999px",
                      fontSize: "12px",
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    {isCompleted ? "✓ " : isFailed ? "✕ " : "⏸ "}
                    {displayStatus}
                  </span>
                  <span style={{ fontSize: "12px", color: "#64748b" }}>
                    {formatDate(record.updatedAt || record.createdAt)}
                  </span>
                </div>

                <div style={{ fontSize: "13px", color: "#334155", lineHeight: 1.5, wordBreak: "break-all" }}>
                  <strong>Shopify File ID:</strong>
                  <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                    {record.fileId}
                  </div>
                </div>
              </div>

              {isCompleted && (
                <div style={{ fontSize: "13px", color: "#15803d", fontWeight: 700 }}>
                  Space Saved: {formatBytes(record.savedBytes)} ({record.savedPercentage}%)
                </div>
              )}

              {isFailed && record.errorMessage && (
                <div style={{ fontSize: "12px", color: "#b91c1c", background: "#fef2f2", padding: "8px 10px", borderRadius: "8px", border: "1px solid #fecaca" }}>
                  <strong>Error:</strong> {record.errorMessage}
                </div>
              )}
            </div>
          </div>

          {/* Size & Savings Metric Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", padding: "14px", borderRadius: "12px", textAlign: "center" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Original Size</div>
              <div style={{ fontSize: "18px", fontWeight: 800, color: "#1e293b", marginTop: "4px" }}>
                {formatBytes(record.originalSize)}
              </div>
            </div>

            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", padding: "14px", borderRadius: "12px", textAlign: "center" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Optimized Size</div>
              <div style={{ fontSize: "18px", fontWeight: 800, color: isCompleted ? "#047857" : "#1e293b", marginTop: "4px" }}>
                {isCompleted ? formatBytes(record.optimizedSize) : "—"}
              </div>
            </div>

            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", padding: "14px", borderRadius: "12px", textAlign: "center" }}>
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>Saved</div>
              <div style={{ fontSize: "18px", fontWeight: 800, color: isCompleted ? "#15803d" : "#64748b", marginTop: "4px" }}>
                {isCompleted ? `${formatBytes(record.savedBytes)}` : "—"}
              </div>
            </div>
          </div>

          {/* Detailed Metadata Grid */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "16px",
              fontSize: "13px",
              color: "#334155",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
              <span style={{ fontWeight: 600, color: "#64748b" }}>Format Conversion:</span>
              <span style={{ fontWeight: 700, color: "#0f172a" }}>
                {record.originalFormat?.toUpperCase() || "ORIGINAL"} → {record.optimizedFormat?.toUpperCase() || "WEBP"}
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
              <span style={{ fontWeight: 600, color: "#64748b" }}>Dimensions:</span>
              <span style={{ fontWeight: 700, color: "#0f172a" }}>
                {record.optimizedWidth && record.optimizedHeight
                  ? `${record.optimizedWidth} × ${record.optimizedHeight}`
                  : record.originalWidth && record.originalHeight
                    ? `${record.originalWidth} × ${record.originalHeight}`
                    : "Preserved"}
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
              <span style={{ fontWeight: 600, color: "#64748b" }}>Optimized Date:</span>
              <span style={{ fontWeight: 700, color: "#0f172a" }}>
                {formatDate(record.updatedAt || record.createdAt)}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontWeight: 600, color: "#64748b" }}>Original CDN Source:</span>
              <span style={{ fontSize: "11px", color: "#0284c7", wordBreak: "break-all" }}>
                {record.originalUrl}
              </span>
            </div>

            {record.optimizedUrl && (
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <span style={{ fontWeight: 600, color: "#64748b" }}>Optimized CDN Source:</span>
                <span style={{ fontSize: "11px", color: "#059669", wordBreak: "break-all" }}>
                  {record.optimizedUrl}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            background: "#ffffff",
            borderRadius: "0 0 20px 20px",
          }}
        >
          {onReoptimize && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onReoptimize(record);
              }}
              style={{
                background: "#047857",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                padding: "8px 18px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              ⚡ Re-optimize
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#e2e8f0",
              color: "#334155",
              border: "none",
              borderRadius: "8px",
              padding: "8px 18px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
