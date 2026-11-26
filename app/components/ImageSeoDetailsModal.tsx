import React from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";
import { calculateImageSeoScore, type ImageSeoAnalysis } from "../utils/seoAnalyzer";
import { formatBytes } from "../utils/formatters";

interface ImageSeoDetailsModalProps {
  isOpen: boolean;
  file: ShopifyFile | null;
  isOptimized?: boolean;
  onClose: () => void;
  onEditAltText?: (file: ShopifyFile) => void;
  onOptimize?: (file: ShopifyFile) => void;
}

export const ImageSeoDetailsModal: React.FC<ImageSeoDetailsModalProps> = ({
  isOpen,
  file,
  isOptimized = false,
  onClose,
  onEditAltText,
  onOptimize,
}) => {
  if (!isOpen || !file) return null;

  const analysis: ImageSeoAnalysis = calculateImageSeoScore({
    name: file.name,
    alt: file.alt,
    url: file.url,
    fileSize: file.fileSize,
    width: file.width,
    height: file.height,
    isOptimized,
    format: file.name,
  });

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
          maxWidth: "700px",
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
            padding: "18px 24px",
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
              SEO & Accessibility Diagnostics
            </div>
            <div style={{ fontSize: "17px", fontWeight: 800, marginTop: "2px" }}>
              Image SEO Details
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
              width: "30px",
              height: "30px",
              cursor: "pointer",
              fontSize: "15px",
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "24px", background: "#f8fafc", flexGrow: 1 }}>
          {/* SEO Score Overview Banner */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "140px 1fr",
              gap: "20px",
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "16px",
              padding: "20px",
              marginBottom: "20px",
              alignItems: "center",
            }}
          >
            {/* Score Ring */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: analysis.statusBg,
                border: `2px solid ${analysis.statusColor}`,
                borderRadius: "16px",
                padding: "16px 12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: analysis.statusColor }}>
                SEO Score
              </div>
              <div style={{ fontSize: "36px", fontWeight: 900, color: analysis.statusColor, lineHeight: 1.1, marginTop: "2px" }}>
                {analysis.score}
              </div>
              <div style={{ fontSize: "11px", fontWeight: 800, color: analysis.statusColor, marginTop: "4px" }}>
                {analysis.status}
              </div>
            </div>

            {/* Core Metrics */}
            <div style={{ fontSize: "13px", color: "#334155", lineHeight: 1.6 }}>
              <div style={{ marginBottom: "6px" }}>
                <strong>Alt Text:</strong>{" "}
                {file.alt ? (
                  <span style={{ color: "#059669", fontWeight: 600 }}>&quot;{file.alt}&quot;</span>
                ) : (
                  <span style={{ color: "#dc2626", fontWeight: 700 }}>Missing (0/40 pts)</span>
                )}
              </div>
              <div style={{ marginBottom: "6px" }}>
                <strong>Alt Text Quality:</strong>{" "}
                <span style={{ fontWeight: 600, color: analysis.altQualityStatus === "Optimal" ? "#059669" : "#d97706" }}>
                  {analysis.altQualityStatus} ({analysis.altLength} characters)
                </span>
              </div>
              <div style={{ marginBottom: "6px" }}>
                <strong>Filename Quality:</strong>{" "}
                <span style={{ fontWeight: 600, color: analysis.filenameQuality === "Descriptive" ? "#059669" : "#d97706" }}>
                  {analysis.filenameQuality}
                </span>
              </div>
              <div>
                <strong>Image Status:</strong>{" "}
                <span style={{ color: isOptimized ? "#059669" : "#475569", fontWeight: 700 }}>
                  {isOptimized ? "✓ Optimized" : "Pending Optimization"}
                </span>{" "}
                • {file.width && file.height ? `${file.width} × ${file.height}` : "Dimensions N/A"} • {formatBytes(file.fileSize)}
              </div>
            </div>
          </div>

          {/* Positives & Issues Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "20px" }}>
            {/* Positives */}
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "16px" }}>
              <div style={{ fontSize: "13px", fontWeight: 800, color: "#15803d", marginBottom: "10px" }}>
                ✓ SEO Strengths ({analysis.positives.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {analysis.positives.map((pos, i) => (
                  <div key={i} style={{ fontSize: "12px", color: "#166534", display: "flex", gap: "6px", alignItems: "flex-start" }}>
                    <span>✓</span>
                    <span>{pos}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Issues */}
            <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "16px" }}>
              <div style={{ fontSize: "13px", fontWeight: 800, color: "#b45309", marginBottom: "10px" }}>
                ⚠ SEO Issues ({analysis.issues.length})
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {analysis.issues.length === 0 ? (
                  <div style={{ fontSize: "12px", color: "#059669" }}>No critical SEO issues found!</div>
                ) : (
                  analysis.issues.map((issue, i) => (
                    <div key={i} style={{ fontSize: "12px", color: "#92400e", display: "flex", gap: "6px", alignItems: "flex-start" }}>
                      <span>⚠</span>
                      <span>{issue}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Actionable Recommendations */}
          {analysis.recommendations.length > 0 && (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "16px",
              }}
            >
              <div style={{ fontSize: "13px", fontWeight: 800, color: "#1e293b", marginBottom: "8px" }}>
                Recommendations to Reach 100/100 SEO Score
              </div>
              <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "12px", color: "#475569", lineHeight: 1.6 }}>
                {analysis.recommendations.map((rec, i) => (
                  <li key={i} style={{ marginBottom: "4px" }}>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#ffffff",
            borderRadius: "0 0 20px 20px",
          }}
        >
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {onEditAltText && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditAltText(file);
                }}
                style={{
                  background: "#047857",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Edit Alt Text
              </button>
            )}

            {onOptimize && !isOptimized && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOptimize(file);
                }}
                style={{
                  background: "#0f766e",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ⚡ Optimize
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#e2e8f0",
              color: "#334155",
              border: "none",
              borderRadius: "8px",
              padding: "8px 18px",
              fontSize: "12px",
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
