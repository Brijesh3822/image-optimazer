import React from "react";
import type { HistoryRecord } from "./OptimizationHistoryTable";
import { formatBytes, formatDate } from "../utils/formatters";
import { Modal } from "./ui/Modal";
import { StatusBadge } from "./ui/StatusBadge";
import { Button } from "./ui/Button";
import { Zap } from "./ui/Icons";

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
  if (!record) return null;

  const isCompleted = record.status === "COMPLETED";
  const isFailed = record.status === "FAILED";
  const isSkipped =
    record.status === "SKIPPED" ||
    record.status === "RESTORED" ||
    Boolean(
      record.errorMessage &&
        (record.errorMessage.includes("larger") || record.errorMessage.toLowerCase().includes("skipped"))
    );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="680px"
      headerVariant="dark"
      eyebrow="Optimization Details"
      title={record.optimizedFileName || record.originalFileName || "Image"}
      bodyBackground="#f8fafc"
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap", width: "100%" }}>
          {onReoptimize && (
            <Button
              variant="primary"
              size="sm"
              icon={<Zap size={13} />}
              onClick={() => {
                onClose();
                onReoptimize(record);
              }}
            >
              {isCompleted ? "Re-optimize" : "Retry in Files"}
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {/* Top Status & Image Preview */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "18px",
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "16px",
          marginBottom: "18px",
        }}
      >
        <div style={{ maxWidth: "180px" }}>
          {record.optimizedUrl || record.originalUrl ? (
            <img
              src={record.optimizedUrl || record.originalUrl}
              alt={record.optimizedFileName || record.originalFileName || "Optimized preview"}
              className="s-checkerboard"
              style={{
                width: "100%",
                height: "140px",
                objectFit: "contain",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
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
              NO PREVIEW
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "10px" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
              <StatusBadge
                status={isCompleted ? "COMPLETED" : isSkipped ? "SKIPPED" : isFailed ? "FAILED" : record.status}
                label={isCompleted ? "Optimized" : isSkipped ? "Skipped" : isFailed ? "Failed" : record.status}
                size="sm"
              />
              <span style={{ fontSize: "12px", color: "#64748b" }}>
                {formatDate(record.updatedAt || record.createdAt)}
              </span>
            </div>

            <div style={{ fontSize: "13px", color: "#334155", lineHeight: 1.5, wordBreak: "break-all" }}>
              <strong>Shopify File ID:</strong>
              <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px", fontFamily: "var(--font-mono)" }}>
                {record.fileId}
              </div>
            </div>
          </div>

          {isCompleted && (
            <div style={{ fontSize: "13px", color: "#15803d", fontWeight: 700 }}>
              Space Saved: {formatBytes(record.savedBytes)} ({record.savedPercentage}%)
            </div>
          )}

          {(isFailed || isSkipped) && record.errorMessage && (
            <div
              style={{
                fontSize: "12px",
                color: isSkipped ? "#92400e" : "#b91c1c",
                background: isSkipped ? "#fffbeb" : "#fef2f2",
                padding: "8px 10px",
                borderRadius: "8px",
                border: `1px solid ${isSkipped ? "#fde68a" : "#fecaca"}`,
              }}
            >
              <strong>{isSkipped ? "Notice:" : "Error:"}</strong> {record.errorMessage}
            </div>
          )}
        </div>
      </div>

      {/* Size & Savings Metric Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          gap: "12px",
          marginBottom: "18px",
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
          <div style={{ fontSize: "18px", fontWeight: 800, color: isCompleted ? "#15803d" : "#1e293b", marginTop: "4px" }}>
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
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
          <span style={{ fontWeight: 600, color: "#64748b" }}>Format Conversion:</span>
          <span style={{ fontWeight: 700, color: "#0f172a" }}>
            {record.originalFormat?.toUpperCase() || "ORIGINAL"} → {record.optimizedFormat?.toUpperCase() || "WEBP"}
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
          <span style={{ fontWeight: 600, color: "#64748b" }}>Dimensions:</span>
          <span style={{ fontWeight: 700, color: "#0f172a" }}>
            {record.optimizedWidth && record.optimizedHeight
              ? `${record.optimizedWidth} × ${record.optimizedHeight}`
              : record.originalWidth && record.originalHeight
                ? `${record.originalWidth} × ${record.originalHeight}`
                : "Preserved"}
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", borderBottom: "1px solid #f1f5f9", paddingBottom: "8px" }}>
          <span style={{ fontWeight: 600, color: "#64748b" }}>Optimized Date:</span>
          <span style={{ fontWeight: 700, color: "#0f172a" }}>
            {formatDate(record.updatedAt || record.createdAt)}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <span style={{ fontWeight: 600, color: "#64748b" }}>Original CDN Source:</span>
          <span style={{ fontSize: "11px", color: "#4338ca", wordBreak: "break-all" }}>
            {record.originalUrl}
          </span>
        </div>

        {record.optimizedUrl && (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span style={{ fontWeight: 600, color: "#64748b" }}>Optimized CDN Source:</span>
            <span style={{ fontSize: "11px", color: "#15803d", wordBreak: "break-all" }}>
              {record.optimizedUrl}
            </span>
          </div>
        )}
      </div>
    </Modal>
  );
};
