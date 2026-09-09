import React, { useState, useEffect, useMemo } from "react";
import {
  OptimizationPreviewModal,
  type OptimizationPreviewData,
  type ReplaceSuccessData,
} from "./OptimizationPreviewModal";
import { BulkOptimizationModal } from "./BulkOptimizationModal";
import { EditAltTextModal } from "./EditAltTextModal";
import { ImageSeoDetailsModal } from "./ImageSeoDetailsModal";
import { formatBytes } from "../utils/formatters";
import { calculateImageSeoScore, type ImageSeoAnalysis } from "../utils/seoAnalyzer";

export type ShopifyFile = {
  id: string;
  alt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  fileStatus: string | null;
  type: "IMAGE" | "VIDEO" | "MODEL_3D" | "FILE";
  url: string | null;
  width: number | null;
  height: number | null;
  fileSize: number | null;
  name: string;
  altTextStatus?: "MANUAL" | "AI" | "SHOPIFY";
};

export type OptimizedFileInfo = {
  savedBytes: number;
  savedPercentage: number;
  originalSize?: number;
  originalFormat?: string | null;
  optimizedUrl?: string | null;
  optimizedSize: number;
  optimizedFormat?: string | null;
  status: string; // "COMPLETED" | "FAILED" | "RESTORED" | "SKIPPED"
};

interface ShopifyFilesGridProps {
  files: ShopifyFile[];
  filesError: string | null;
  shopDomain?: string;
  optimizationsMap?: Record<string, OptimizedFileInfo>;
  onOptimizationSuccess?: (result: ReplaceSuccessData) => void;
  onAltTextUpdated?: (fileId: string, newAlt: string) => void;
  format?: string;
  quality?: number;
}

type SeoFilterType = "ALL" | "MISSING_ALT" | "OPTIMIZED" | "NEEDS_ATTENTION" | "GOOD_SEO";

export const ShopifyFilesGrid: React.FC<ShopifyFilesGridProps> = ({
  files: initialFiles,
  filesError,
  shopDomain,
  optimizationsMap: initialOptimizationsMap = {},
  onOptimizationSuccess,
  onAltTextUpdated,
  format = "webp",
  quality = 80,
}) => {
  const [files, setFiles] = useState<ShopifyFile[]>(initialFiles || []);
  const [optimizations, setOptimizations] = useState<Record<string, OptimizedFileInfo>>(
    initialOptimizationsMap || {}
  );
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<ShopifyFile | null>(null);

  // Modals State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [seoModalFile, setSeoModalFile] = useState<ShopifyFile | null>(null);
  const [editModalFile, setEditModalFile] = useState<ShopifyFile | null>(null);

  // Loading & Toast State
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState<OptimizationPreviewData | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter & Search State
  const [activeSeoFilter, setActiveSeoFilter] = useState<SeoFilterType>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setFiles(initialFiles || []);
  }, [initialFiles]);

  useEffect(() => {
    setOptimizations(initialOptimizationsMap || {});
  }, [initialOptimizationsMap]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Optimizable images
  const optimizableFiles = useMemo(
    () => (files || []).filter((f) => f.type === "IMAGE" && Boolean(f.url)),
    [files]
  );

  // Pre-calculate deterministic SEO score for each file
  const seoAnalysisMap = useMemo(() => {
    const map: Record<string, ImageSeoAnalysis> = {};
    for (const f of files) {
      const opt = optimizations[f.id];
      const isOptimized = opt?.status === "COMPLETED";
      map[f.id] = calculateImageSeoScore({
        name: f.name,
        alt: f.alt,
        url: f.url,
        fileSize: opt?.optimizedSize || f.fileSize,
        width: f.width,
        height: f.height,
        isOptimized,
        format: opt?.optimizedFormat || f.name,
      });
    }
    return map;
  }, [files, optimizations]);

  // Dynamic filter counts
  const filterCounts = useMemo(() => {
    let missingAlt = 0;
    let optimized = 0;
    let needsAttention = 0;
    let goodSeo = 0;

    for (const f of files) {
      const analysis = seoAnalysisMap[f.id];
      const opt = optimizations[f.id];
      if (!f.alt || f.alt.trim().length === 0) missingAlt++;
      if (opt?.status === "COMPLETED") optimized++;
      if (analysis && analysis.score < 70) needsAttention++;
      if (analysis && analysis.score >= 70) goodSeo++;
    }

    return {
      all: files.length,
      missingAlt,
      optimized,
      needsAttention,
      goodSeo,
    };
  }, [files, seoAnalysisMap, optimizations]);

  // Filtered & Searched Files
  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      // 1. Search Query Filter (name, ID, alt text)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = file.name.toLowerCase().includes(q);
        const matchesAlt = (file.alt || "").toLowerCase().includes(q);
        const matchesId = file.id.toLowerCase().includes(q);
        if (!matchesName && !matchesAlt && !matchesId) return false;
      }

      // 2. SEO Filter Tab
      const analysis = seoAnalysisMap[file.id];
      const opt = optimizations[file.id];
      switch (activeSeoFilter) {
        case "MISSING_ALT":
          return !file.alt || file.alt.trim().length === 0;
        case "OPTIMIZED":
          return opt?.status === "COMPLETED";
        case "NEEDS_ATTENTION":
          return analysis && analysis.score < 70;
        case "GOOD_SEO":
          return analysis && analysis.score >= 70;
        case "ALL":
        default:
          return true;
      }
    });
  }, [files, searchQuery, activeSeoFilter, seoAnalysisMap, optimizations]);

  const visibleOptimizableFiles = useMemo(
    () => (filteredFiles || []).filter((f) => f.type === "IMAGE" && Boolean(f.url)),
    [filteredFiles]
  );

  const isAllSelected =
    visibleOptimizableFiles.length > 0 &&
    visibleOptimizableFiles.every((f) => selectedFileIds.includes(f.id));

  const handleSelectAll = () => {
    const visibleIds = visibleOptimizableFiles.map((f) => f.id);
    setSelectedFileIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
  };

  const handleDeselectAll = () => {
    setSelectedFileIds([]);
  };

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      handleDeselectAll();
    } else {
      handleSelectAll();
    }
  };

  const handleToggleSelectFile = (fileId: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const getFileFormat = (file: ShopifyFile, optInfo?: OptimizedFileInfo): string => {
    if (optInfo?.optimizedFormat) return optInfo.optimizedFormat.toUpperCase();
    if (optInfo?.originalFormat) return optInfo.originalFormat.toUpperCase();
    if (file.url) {
      try {
        const pathname = new URL(file.url).pathname;
        const ext = pathname.split(".").pop()?.split("?")[0]?.toUpperCase();
        if (ext && ext.length <= 5 && !ext.includes("/")) return ext;
      } catch {}
    }
    if (file.name && file.name.includes(".")) {
      const ext = file.name.split(".").pop()?.toUpperCase();
      if (ext && ext.length <= 5) return ext;
    }
    return "IMAGE";
  };

  // Open Optimization Preview Modal
  const handleOptimizeClick = async (file: ShopifyFile) => {
    setSelectedFile(file);
    setIsModalOpen(true);
    setLoading(true);
    setPreviewData(null);
    setModalError(null);

    try {
      const response = await fetch("/api/optimize-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: file.url,
          fileName: file.name,
          format,
          quality,
        }),
      });

      const data = await response.json();
      if (!data.success) {
        setModalError(data.error || "Failed to generate preview.");
      } else {
        setPreviewData(data);
      }
    } catch {
      setModalError("Network error while generating preview.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedFile(null);
    setPreviewData(null);
    setModalError(null);
  };

  const handleOptimizationSuccess = (result: ReplaceSuccessData) => {
    setOptimizations((prev) => ({
      ...prev,
      [result.fileId]: {
        savedBytes: result.savedBytes,
        savedPercentage: result.savedPercentage,
        originalSize: result.originalSize,
        optimizedUrl: result.optimizedUrl,
        optimizedSize: result.optimizedSize,
        optimizedFormat: result.optimizedFormat,
        status: "COMPLETED",
      },
    }));

    setFiles((prev) =>
      prev.map((f) =>
        f.id === result.fileId
          ? {
            ...f,
            url: result.optimizedUrl || f.url,
            fileSize: result.optimizedSize || f.fileSize,
            fileStatus: "OPTIMIZED",
          }
          : f
      )
    );

    if (onOptimizationSuccess) {
      onOptimizationSuccess(result);
    }
  };

  // Handle Alt Text Saved from Modal or AI
  const handleAltTextSaved = (fileId: string, newAlt: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === fileId ? { ...f, alt: newAlt } : f))
    );

    showToast("Alt text updated successfully in Shopify.");

    if (onAltTextUpdated) {
      onAltTextUpdated(fileId, newAlt);
    }
  };

  const selectedFilesForBulk = useMemo(() => {
    return files.filter((f) => selectedFileIds.includes(f.id));
  }, [files, selectedFileIds]);

  return (
    <div style={{ marginTop: "16px" }}>
      {/* Toast Success Message */}
      {toastMessage && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            background: "#047857",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "12px",
            fontSize: "13px",
            fontWeight: 800,
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            zIndex: 10000,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* SEO Filters & Search Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "16px",
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "14px",
          padding: "12px 16px",
        }}
      >
        {/* Filter Buttons */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {[
            { id: "ALL", label: "All", count: filterCounts.all },
            { id: "MISSING_ALT", label: "Missing Alt Text", count: filterCounts.missingAlt },
            { id: "OPTIMIZED", label: "Optimized", count: filterCounts.optimized },
            { id: "NEEDS_ATTENTION", label: "Needs Attention", count: filterCounts.needsAttention },
            { id: "GOOD_SEO", label: "Good SEO", count: filterCounts.goodSeo },
          ].map((tab) => {
            const isActive = activeSeoFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSeoFilter(tab.id as SeoFilterType)}
                style={{
                  background: isActive ? "#0f172a" : "#f1f5f9",
                  color: isActive ? "#ffffff" : "#475569",
                  border: "none",
                  borderRadius: "8px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 0.15s ease",
                }}
              >
                <span>{tab.label}</span>
                <span
                  style={{
                    background: isActive ? "rgba(255,255,255,0.2)" : "#e2e8f0",
                    color: isActive ? "#ffffff" : "#64748b",
                    padding: "1px 6px",
                    borderRadius: "999px",
                    fontSize: "10px",
                    fontWeight: 800,
                  }}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Real-Time Search Box */}
        <div style={{ minWidth: "220px", flexGrow: 1, maxWidth: "340px" }}>
          <input
            type="text"
            placeholder="Search filename, alt text, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "7px 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "12px",
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      {/* Bulk Action Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "16px",
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              id="selectAllFiles"
              checked={isAllSelected}
              onChange={handleToggleSelectAll}
              style={{ width: "16px", height: "16px", cursor: "pointer" }}
            />
            <label
              htmlFor="selectAllFiles"
              style={{ fontSize: "13px", fontWeight: 700, color: "#334155", cursor: "pointer" }}
            >
              Select All ({visibleOptimizableFiles.length} visible images)
            </label>
          </div>

          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              onClick={handleSelectAll}
              style={{
                background: "#f1f5f9",
                color: "#334155",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
                padding: "4px 10px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Select All
            </button>
            <button
              type="button"
              onClick={handleDeselectAll}
              disabled={selectedFileIds.length === 0}
              style={{
                background: selectedFileIds.length === 0 ? "#f8fafc" : "#f1f5f9",
                color: selectedFileIds.length === 0 ? "#94a3b8" : "#475569",
                border: "1px solid #e2e8f0",
                borderRadius: "6px",
                padding: "4px 10px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: selectedFileIds.length === 0 ? "not-allowed" : "pointer",
              }}
            >
              Deselect All
            </button>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 800,
              color: selectedFileIds.length > 0 ? "#047857" : "#64748b",
            }}
          >
            {selectedFileIds.length} selected
          </span>

          <button
            type="button"
            disabled={selectedFileIds.length === 0}
            onClick={() => {
              if (selectedFileIds.length === 0) return;
              console.log("[BULK] Button clicked");
              console.log(`[BULK] Selected count: ${selectedFileIds.length}`);
              setIsBulkModalOpen(true);
            }}
            style={{
              background: selectedFileIds.length > 0 ? "#047857" : "#94a3b8",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              padding: "8px 16px",
              fontSize: "12px",
              fontWeight: 800,
              cursor: selectedFileIds.length > 0 ? "pointer" : "not-allowed",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              boxShadow: selectedFileIds.length > 0 ? "0 2px 4px rgba(4, 120, 87, 0.2)" : "none",
            }}
          >
            <span>⚡</span> Optimize Selected {selectedFileIds.length > 0 ? `(${selectedFileIds.length})` : ""}
          </button>
        </div>
      </div>

      {/* Grid of Image Cards */}
      {filteredFiles.length === 0 ? (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "48px 24px",
            textAlign: "center",
            color: "#64748b",
          }}
        >
          <div style={{ fontSize: "28px", marginBottom: "8px" }}>🔍</div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#1e293b" }}>
            No images match your filter
          </div>
          <div style={{ fontSize: "13px", marginTop: "4px" }}>
            Try adjusting your search query or selecting a different SEO filter tab.
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "16px",
          }}
        >
          {filteredFiles.map((file) => {
            const isSelected = selectedFileIds.includes(file.id);
            const optInfo = optimizations[file.id];
            const isOptimized = optInfo?.status === "COMPLETED";
            const isFailed = optInfo?.status === "FAILED";
            const isImage = file.type === "IMAGE";
            const effectiveSize = optInfo?.originalSize || file.fileSize;
            const seoAnalysis = seoAnalysisMap[file.id];

            return (
              <div
                key={file.id}
                style={{
                  background: "#ffffff",
                  border: isSelected ? "2px solid #047857" : "1px solid #e2e8f0",
                  borderRadius: "14px",
                  overflow: "hidden",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "border 0.15s ease",
                }}
              >
                <div style={{ padding: "14px" }}>
                  {/* Top Bar: Checkbox, Name, and SEO Score Badge */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "8px",
                      marginBottom: "10px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", maxWidth: "68%" }}>
                      {isImage && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectFile(file.id)}
                          style={{
                            width: "15px",
                            height: "15px",
                            cursor: "pointer",
                            marginTop: "2px",
                          }}
                        />
                      )}
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: "13px",
                          color: "#1e293b",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={file.name}
                      >
                        {file.name}
                      </div>
                    </div>

                    {/* SEO Score Button / Badge */}
                    {seoAnalysis && (
                      <button
                        type="button"
                        onClick={() => setSeoModalFile(file)}
                        title="Click to view SEO analysis and recommendations"
                        style={{
                          background: seoAnalysis.statusBg,
                          border: `1px solid ${seoAnalysis.statusColor}`,
                          color: seoAnalysis.statusColor,
                          padding: "2px 8px",
                          borderRadius: "999px",
                          fontSize: "11px",
                          fontWeight: 800,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <span>SEO</span>
                        <span>{seoAnalysis.score}</span>
                      </button>
                    )}
                  </div>

                  {/* Thumbnail */}
                  <div style={{ position: "relative", marginBottom: "12px" }}>
                    {file.url ? (
                      <img
                        src={file.url}
                        alt={file.alt || file.name}
                        style={{
                          width: "100%",
                          height: "120px",
                          objectFit: "cover",
                          borderRadius: "10px",
                          display: "block",
                          background: "linear-gradient(135deg, #e2e8f0, #f8fafc)",
                        }}
                        loading="lazy"
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "120px",
                          borderRadius: "10px",
                          background: "#f3f4f6",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#6b7280",
                        }}
                      >
                        FILE
                      </div>
                    )}
                  </div>

                  {/* Metadata List */}
                  <div style={{ fontSize: "12px", color: "#475569", lineHeight: 1.6 }}>
                    {/* Optimization Status */}
                    <div style={{ marginBottom: "4px" }}>
                      <span style={{ color: "#111827", fontWeight: 700 }}>Optimization:</span>{" "}
                      <strong
                        style={{
                          color: isOptimized
                            ? "#15803d"
                            : isFailed
                              ? "#b91c1c"
                              : optInfo?.status === "PROCESSING"
                                ? "#2563eb"
                                : optInfo?.status === "PENDING"
                                  ? "#d97706"
                                  : "#475569",
                        }}
                      >
                        {isOptimized
                          ? "OPTIMIZED"
                          : isFailed
                            ? "FAILED"
                            : optInfo?.status === "PROCESSING"
                              ? "PROCESSING"
                              : optInfo?.status === "PENDING"
                                ? "PENDING"
                                : "READY"}
                      </strong>
                    </div>

                    {/* Format */}
                    <div style={{ marginBottom: "4px" }}>
                      <span style={{ color: "#111827", fontWeight: 700 }}>Format:</span>{" "}
                      <span
                        style={{
                          background: "#f1f5f9",
                          color: "#334155",
                          padding: "1px 6px",
                          borderRadius: "4px",
                          fontWeight: 700,
                          fontSize: "11px",
                        }}
                      >
                        {getFileFormat(file, optInfo)}
                      </span>
                    </div>

                    {/* Alt Text with Manual Edit Action */}
                    <div style={{ marginBottom: "6px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "4px",
                        }}
                      >
                        <span style={{ color: "#111827", fontWeight: 700 }}>Alt text:</span>
                        <button
                          type="button"
                          onClick={() => setEditModalFile(file)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#047857",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                            padding: "0",
                            textDecoration: "underline",
                          }}
                        >
                          Edit
                        </button>
                      </div>

                      <div
                        style={{
                          color: file.alt ? "#1f2937" : "#9ca3af",
                          fontStyle: file.alt ? "normal" : "italic",
                          wordBreak: "break-word",
                          marginTop: "2px",
                        }}
                      >
                        {file.alt || "No alt text"}
                      </div>
                    </div>

                    {/* Dimensions */}
                    <div style={{ marginBottom: "4px" }}>
                      <span style={{ color: "#111827", fontWeight: 700 }}>Dimensions:</span>{" "}
                      {file.width && file.height
                        ? `${file.width} × ${file.height}`
                        : "Unavailable"}
                    </div>

                    {/* File Size Breakdown */}
                    {isOptimized && optInfo ? (
                      <>
                        <div style={{ marginBottom: "2px" }}>
                          <span style={{ color: "#111827", fontWeight: 700 }}>Original:</span>{" "}
                          {formatBytes(optInfo.originalSize || file.fileSize)}
                        </div>
                        <div style={{ marginBottom: "2px" }}>
                          <span style={{ color: "#111827", fontWeight: 700 }}>Optimized:</span>{" "}
                          <span style={{ color: "#047857", fontWeight: 700 }}>
                            {formatBytes(optInfo.optimizedSize)}
                          </span>
                        </div>
                        <div style={{ marginBottom: "4px", color: "#15803d", fontWeight: 700 }}>
                          Saved: {formatBytes(optInfo.savedBytes)} ({optInfo.savedPercentage}%)
                        </div>
                      </>
                    ) : (
                      <div style={{ marginBottom: "4px" }}>
                        <span style={{ color: "#111827", fontWeight: 700 }}>File size:</span>{" "}
                        {formatBytes(effectiveSize)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Action Footer */}
                {isImage && (
                  <div
                    style={{
                      borderTop: "1px solid #f1f5f9",
                      padding: "10px 14px",
                      background: "#fcfdfe",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setSeoModalFile(file)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#475569",
                        fontSize: "11px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "0",
                      }}
                    >
                      <span>🔍</span> SEO Details
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOptimizeClick(file)}
                      style={{
                        background: isOptimized ? "#0f766e" : "#047857",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        padding: "6px 14px",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 2px 4px rgba(4, 120, 87, 0.15)",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span>⚡</span> {isOptimized ? "Re-optimize" : "Optimize"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Single Optimization Modal */}
      <OptimizationPreviewModal
        isOpen={isModalOpen}
        file={selectedFile}
        shopDomain={shopDomain}
        loading={loading}
        data={previewData}
        error={modalError}
        onClose={handleCloseModal}
        onOptimizationSuccess={handleOptimizationSuccess}
      />

      {/* Bulk Optimization Modal */}
      <BulkOptimizationModal
        isOpen={isBulkModalOpen}
        files={selectedFilesForBulk}
        shopDomain={shopDomain}
        format={format}
        quality={quality}
        onClose={() => setIsBulkModalOpen(false)}
        onItemComplete={handleOptimizationSuccess}
        onAllComplete={() => setSelectedFileIds([])}
      />

      {/* Edit Alt Text Modal */}
      <EditAltTextModal
        isOpen={Boolean(editModalFile)}
        file={editModalFile}
        onClose={() => setEditModalFile(null)}
        onSaveSuccess={handleAltTextSaved}
      />

      {/* Image SEO Details Modal */}
      <ImageSeoDetailsModal
        isOpen={Boolean(seoModalFile)}
        file={seoModalFile}
        isOptimized={seoModalFile ? optimizations[seoModalFile.id]?.status === "COMPLETED" : false}
        onClose={() => setSeoModalFile(null)}
        onEditAltText={(f) => setEditModalFile(f)}
        onOptimize={(f) => handleOptimizeClick(f)}
      />
    </div>
  );
};
