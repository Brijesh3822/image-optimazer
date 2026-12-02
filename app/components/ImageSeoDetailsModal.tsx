import React from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";
import { calculateImageSeoScore, type ImageSeoAnalysis } from "../utils/seoAnalyzer";
import { formatBytes } from "../utils/formatters";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { Zap } from "./ui/Icons";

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
  if (!file) return null;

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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="700px"
      headerVariant="dark"
      eyebrow="SEO & Accessibility Diagnostics"
      title="Image SEO Details"
      bodyBackground="#f8fafc"
      footer={
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {onEditAltText && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  onClose();
                  onEditAltText(file);
                }}
              >
                Edit Alt Text
              </Button>
            )}

            {onOptimize && !isOptimized && (
              <Button
                variant="success"
                size="sm"
                icon={<Zap size={13} />}
                onClick={() => {
                  onClose();
                  onOptimize(file);
                }}
              >
                Optimize
              </Button>
            )}
          </div>

          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {/* SEO Score Overview Banner */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "18px",
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "18px",
          marginBottom: "18px",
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
            borderRadius: "14px",
            padding: "14px 12px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", color: analysis.statusColor }}>
            SEO Score
          </div>
          <div style={{ fontSize: "34px", fontWeight: 900, color: analysis.statusColor, lineHeight: 1.1, marginTop: "2px" }}>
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
              <span style={{ color: "#15803d", fontWeight: 600 }}>&quot;{file.alt}&quot;</span>
            ) : (
              <span style={{ color: "#dc2626", fontWeight: 700 }}>Missing (0/40 pts)</span>
            )}
          </div>
          <div style={{ marginBottom: "6px" }}>
            <strong>Alt Text Quality:</strong>{" "}
            <span style={{ fontWeight: 600, color: analysis.altQualityStatus === "Optimal" ? "#15803d" : "#b45309" }}>
              {analysis.altQualityStatus} ({analysis.altLength} characters)
            </span>
          </div>
          <div style={{ marginBottom: "6px" }}>
            <strong>Filename Quality:</strong>{" "}
            <span style={{ fontWeight: 600, color: analysis.filenameQuality === "Descriptive" ? "#15803d" : "#b45309" }}>
              {analysis.filenameQuality}
            </span>
          </div>
          <div>
            <strong>Image Status:</strong>{" "}
            <span style={{ color: isOptimized ? "#15803d" : "#475569", fontWeight: 700 }}>
              {isOptimized ? "Optimized" : "Not Optimized"}
            </span>{" "}
            • {file.width && file.height ? `${file.width} × ${file.height}` : "Dimensions N/A"} •{" "}
            {formatBytes(file.fileSize)}
          </div>
        </div>
      </div>

      {/* Positives & Issues Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "14px",
          marginBottom: "18px",
        }}
      >
        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "16px" }}>
          <div style={{ fontSize: "13px", fontWeight: 800, color: "#15803d", marginBottom: "10px" }}>
            SEO Strengths ({analysis.positives.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {analysis.positives.map((pos, i) => (
              <div key={i} style={{ fontSize: "12px", color: "#166534", display: "flex", gap: "6px", alignItems: "flex-start" }}>
                <span aria-hidden="true">✓</span>
                <span>{pos}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "16px" }}>
          <div style={{ fontSize: "13px", fontWeight: 800, color: "#b45309", marginBottom: "10px" }}>
            SEO Issues ({analysis.issues.length})
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {analysis.issues.length === 0 ? (
              <div style={{ fontSize: "12px", color: "#15803d" }}>No critical SEO issues found.</div>
            ) : (
              analysis.issues.map((issue, i) => (
                <div key={i} style={{ fontSize: "12px", color: "#92400e", display: "flex", gap: "6px", alignItems: "flex-start" }}>
                  <span aria-hidden="true">⚠</span>
                  <span>{issue}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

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
    </Modal>
  );
};
