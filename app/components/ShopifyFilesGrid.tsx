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
import {
  Search,
  Zap,
  Sliders,
  X,
  Sparkles,
  Layers,
  Filter,
  SlidersHorizontal,
  Images,
  RefreshCw,
} from "./ui/Icons";
import { StatusBadge } from "./ui/StatusBadge";
import { SelectDropdown, type DropdownOption } from "./ui/SelectDropdown";
import { Button } from "./ui/Button";
import { Pagination } from "./ui/Pagination";
import { EmptyState } from "./ui/EmptyState";
import { Toast } from "./ui/Toast";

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
  status: string; // "COMPLETED" | "FAILED" | "RESTORED" | "SKIPPED" | "PENDING" | "PROCESSING"
};

interface ShopifyFilesGridProps {
  files: ShopifyFile[];
  filesError: string | null;
  shopDomain?: string;
  optimizationsMap?: Record<string, OptimizedFileInfo>;
  onOptimizationSuccess?: (result: ReplaceSuccessData) => void;
  onAltTextUpdated?: (fileId: string, newAlt: string) => void;
  onSync?: () => void;
  syncing?: boolean;
  focusFileId?: string | null;
  onClearFocusFileId?: () => void;
  format?: string;
  quality?: number;
  preserveDimensions?: boolean;
  maxWidth?: number | null;
}

type SeoFilterType = "ALL" | "MISSING_ALT" | "OPTIMIZED" | "NEEDS_ATTENTION" | "GOOD_SEO";
type FormatFilterType = "ALL" | "WEBP" | "AVIF" | "PNG" | "JPEG" | "GIF";
type SortOptionType = "NEWEST" | "OLDEST" | "SIZE_DESC" | "SIZE_ASC" | "SEO_ASC" | "SEO_DESC";

const FILES_PER_PAGE = 24;

export const ShopifyFilesGrid: React.FC<ShopifyFilesGridProps> = ({
  files: initialFiles,
  filesError,
  shopDomain,
  optimizationsMap: initialOptimizationsMap = {},
  onOptimizationSuccess,
  onAltTextUpdated,
  onSync,
  syncing = false,
  focusFileId,
  onClearFocusFileId,
  format = "webp",
  quality = 80,
  preserveDimensions = true,
  maxWidth = null,
}) => {
  const [files, setFiles] = useState<ShopifyFile[]>(initialFiles || []);
  const [optimizations, setOptimizations] = useState<Record<string, OptimizedFileInfo>>(
    initialOptimizationsMap || {}
  );
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState<ShopifyFile | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [currentPage, setCurrentPage] = useState(1);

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
  const [activeStatusFilter, setActiveStatusFilter] = useState<SeoFilterType>("ALL");
  const [activeFormatFilter, setActiveFormatFilter] = useState<FormatFilterType>("ALL");
  const [activeSortOption, setActiveSortOption] = useState<SortOptionType>("NEWEST");
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  useEffect(() => {
    setFiles(initialFiles || []);
  }, [initialFiles]);

  useEffect(() => {
    setOptimizations(initialOptimizationsMap || {});
  }, [initialOptimizationsMap]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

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

  const getFileFormat = (file: ShopifyFile, optInfo?: OptimizedFileInfo): string => {
    if (optInfo?.optimizedFormat) return optInfo.optimizedFormat.toUpperCase();
    if (optInfo?.originalFormat) return optInfo.originalFormat.toUpperCase();
    if (file.url) {
      try {
        const pathname = new URL(file.url).pathname;
        const ext = pathname.split(".").pop()?.split("?")[0]?.toUpperCase();
        if (ext && ext.length <= 5 && !ext.includes("/")) return ext;
      } catch {
        // Ignore invalid URL
      }
    }
    if (file.name && file.name.includes(".")) {
      const ext = file.name.split(".").pop()?.toUpperCase();
      if (ext && ext.length <= 5) return ext;
    }
    return "IMAGE";
  };

  const getFileStatusKey = (optInfo?: OptimizedFileInfo): string => {
    const raw = (optInfo?.status || "").toUpperCase();
    if (raw === "COMPLETED" || raw === "OPTIMIZED") return "COMPLETED";
    if (raw === "PROCESSING") return "PROCESSING";
    if (raw === "PENDING") return "PENDING";
    if (raw === "FAILED") return "FAILED";
    if (raw === "SKIPPED" || raw === "RESTORED") return raw;
    return "UNOPTIMIZED";
  };

  // Filtered, Searched & Sorted Files
  const filteredFiles = useMemo(() => {
    const result = files.filter((file) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = file.name.toLowerCase().includes(q);
        const matchesAlt = (file.alt || "").toLowerCase().includes(q);
        const matchesId = file.id.toLowerCase().includes(q);
        if (!matchesName && !matchesAlt && !matchesId) return false;
      }

      const analysis = seoAnalysisMap[file.id];
      const opt = optimizations[file.id];
      if (activeStatusFilter === "MISSING_ALT" && Boolean(file.alt && file.alt.trim().length > 0)) {
        return false;
      }
      if (activeStatusFilter === "OPTIMIZED" && opt?.status !== "COMPLETED") {
        return false;
      }
      if (activeStatusFilter === "NEEDS_ATTENTION" && (!analysis || analysis.score >= 70)) {
        return false;
      }
      if (activeStatusFilter === "GOOD_SEO" && (!analysis || analysis.score < 70)) {
        return false;
      }

      if (activeFormatFilter !== "ALL") {
        const fmt = getFileFormat(file, opt);
        if (fmt !== activeFormatFilter) return false;
      }

      return true;
    });

    result.sort((a, b) => {
      const optA = optimizations[a.id];
      const optB = optimizations[b.id];
      const sizeA = optA?.originalSize || a.fileSize || 0;
      const sizeB = optB?.originalSize || b.fileSize || 0;
      const scoreA = seoAnalysisMap[a.id]?.score || 0;
      const scoreB = seoAnalysisMap[b.id]?.score || 0;
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      switch (activeSortOption) {
        case "OLDEST":
          return dateA - dateB;
        case "SIZE_DESC":
          return sizeB - sizeA;
        case "SIZE_ASC":
          return sizeA - sizeB;
        case "SEO_ASC":
          return scoreA - scoreB;
        case "SEO_DESC":
          return scoreB - scoreA;
        case "NEWEST":
        default:
          return dateB - dateA;
      }
    });

    return result;
  }, [
    files,
    searchQuery,
    activeStatusFilter,
    activeFormatFilter,
    activeSortOption,
    seoAnalysisMap,
    optimizations,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredFiles.length / FILES_PER_PAGE));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * FILES_PER_PAGE;
  const paginatedFiles = useMemo(
    () => filteredFiles.slice(startIndex, startIndex + FILES_PER_PAGE),
    [filteredFiles, startIndex]
  );

  // Reset pagination cleanly whenever filters/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeStatusFilter, activeFormatFilter, activeSortOption]);

  const visibleOptimizableFiles = useMemo(
    () => filteredFiles.filter((f) => f.type === "IMAGE" && Boolean(f.url)),
    [filteredFiles]
  );

  const isAllSelected =
    visibleOptimizableFiles.length > 0 &&
    visibleOptimizableFiles.every((f) => selectedFileIds.includes(f.id));

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      const visibleSet = new Set(visibleOptimizableFiles.map((f) => f.id));
      setSelectedFileIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const visibleIds = visibleOptimizableFiles.map((f) => f.id);
      setSelectedFileIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const handleDeselectAll = () => {
    setSelectedFileIds([]);
  };

  const handleToggleSelectFile = (fileId: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  // Open Optimization Preview Modal
  const handleOptimizeClick = async (file: ShopifyFile) => {
    setSelectedFile(file);
    setIsModalOpen(true);
    setLoading(true);
    setPreviewData(null);
    setModalError(null);

    try {
      const effectiveWidth =
        !preserveDimensions && typeof maxWidth === "number" && maxWidth > 0 ? maxWidth : undefined;
      const response = await fetch("/api/optimize-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageUrl: file.url,
          fileName: file.name,
          format,
          quality,
          ...(effectiveWidth ? { width: effectiveWidth } : {}),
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

  // Deep-link from History Retry / Re-optimize directly to target file
  useEffect(() => {
    if (!focusFileId) return;
    const match = files.find((f) => f.id === focusFileId);
    if (match && match.url) {
      setSearchQuery("");
      setActiveStatusFilter("ALL");
      setActiveFormatFilter("ALL");
      void handleOptimizeClick(match);
    }
    onClearFocusFileId?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusFileId]);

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

  const statusDropdownOptions: DropdownOption[] = [
    { value: "ALL", label: "All Images", badge: String(filterCounts.all) },
    { value: "MISSING_ALT", label: "Missing Alt Text", badge: String(filterCounts.missingAlt) },
    { value: "OPTIMIZED", label: "Optimized", badge: String(filterCounts.optimized) },
    { value: "NEEDS_ATTENTION", label: "Needs Attention", badge: String(filterCounts.needsAttention) },
    { value: "GOOD_SEO", label: "Good SEO", badge: String(filterCounts.goodSeo) },
  ];

  const formatDropdownOptions: DropdownOption[] = [
    { value: "ALL", label: "All Formats" },
    { value: "WEBP", label: "WEBP" },
    { value: "AVIF", label: "AVIF" },
    { value: "PNG", label: "PNG" },
    { value: "JPEG", label: "JPEG" },
    { value: "GIF", label: "GIF" },
  ];

  const sortDropdownOptions: DropdownOption[] = [
    { value: "NEWEST", label: "Newest First" },
    { value: "OLDEST", label: "Oldest First" },
    { value: "SIZE_DESC", label: "Largest File Size" },
    { value: "SIZE_ASC", label: "Smallest File Size" },
    { value: "SEO_DESC", label: "Highest SEO Score" },
    { value: "SEO_ASC", label: "Lowest SEO Score" },
  ];

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || activeStatusFilter !== "ALL" || activeFormatFilter !== "ALL";

  const resetAllFilters = () => {
    setSearchQuery("");
    setActiveStatusFilter("ALL");
    setActiveFormatFilter("ALL");
  };

  return (
    <div style={{ marginTop: "4px", display: "flex", flexDirection: "column", gap: "16px" }}>
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="success"
          onClose={() => setToastMessage(null)}
        />
      )}

      {filesError && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            borderRadius: "10px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#b91c1c",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          {filesError}
        </div>
      )}

      {/* Search, Filter & View Switcher Toolbar */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "14px 18px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.02)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        {/* Left: Search input */}
        <div
          style={{
            position: "relative",
            minWidth: "200px",
            flexGrow: 1,
            maxWidth: "360px",
          }}
        >
          <Search
            size={15}
            color="#94a3b8"
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
            }}
          />
          <input
            type="text"
            aria-label="Search store images"
            placeholder="Search images, filenames, alt text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 30px 8px 34px",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              fontSize: "13px",
              boxSizing: "border-box",
              background: "#f8fafc",
              color: "#0f172a",
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#64748b",
                padding: "4px",
                display: "flex",
                alignItems: "center",
              }}
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Right: Dropdowns & Grid/Table Toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <div className="hidden sm:block">
            <SelectDropdown
              options={statusDropdownOptions}
              value={activeStatusFilter}
              onChange={(val) => setActiveStatusFilter(val as SeoFilterType)}
              size="sm"
              icon={<Filter size={13} />}
              minWidth="145px"
            />
          </div>

          <div className="hidden md:block">
            <SelectDropdown
              options={formatDropdownOptions}
              value={activeFormatFilter}
              onChange={(val) => setActiveFormatFilter(val as FormatFilterType)}
              size="sm"
              icon={<Layers size={13} />}
              minWidth="125px"
            />
          </div>

          <div className="hidden lg:block">
            <SelectDropdown
              options={sortDropdownOptions}
              value={activeSortOption}
              onChange={(val) => setActiveSortOption(val as SortOptionType)}
              size="sm"
              align="right"
              minWidth="150px"
            />
          </div>

          {/* Grid / Table View Mode Toggle */}
          <div
            role="group"
            aria-label="Files layout view"
            style={{
              display: "inline-flex",
              background: "#f1f5f9",
              padding: "3px",
              borderRadius: "8px",
              gap: "2px",
            }}
          >
            <button
              type="button"
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
              style={{
                padding: "5px 10px",
                borderRadius: "6px",
                border: "none",
                background: viewMode === "grid" ? "#ffffff" : "transparent",
                color: viewMode === "grid" ? "#4f46e5" : "#475569",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: viewMode === "grid" ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
              }}
            >
              Grid
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "table"}
              onClick={() => setViewMode("table")}
              style={{
                padding: "5px 10px",
                borderRadius: "6px",
                border: "none",
                background: viewMode === "table" ? "#ffffff" : "transparent",
                color: viewMode === "table" ? "#4f46e5" : "#475569",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: viewMode === "table" ? "0 1px 2px rgba(0,0,0,0.06)" : "none",
              }}
            >
              Table
            </button>
          </div>

          {/* Mobile Filter Toggle Button */}
          <div className="block sm:hidden">
            <Button
              variant="secondary"
              size="sm"
              icon={<SlidersHorizontal size={14} />}
              onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
            >
              Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Collapsible Filter Panel */}
      {isMobileFilterOpen && (
        <div
          className="sm:hidden animate-fade-in"
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "14px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <SelectDropdown
            options={statusDropdownOptions}
            value={activeStatusFilter}
            onChange={(val) => setActiveStatusFilter(val as SeoFilterType)}
            size="sm"
            label="Status Filter"
          />
          <SelectDropdown
            options={formatDropdownOptions}
            value={activeFormatFilter}
            onChange={(val) => setActiveFormatFilter(val as FormatFilterType)}
            size="sm"
            label="Format Filter"
          />
          <SelectDropdown
            options={sortDropdownOptions}
            value={activeSortOption}
            onChange={(val) => setActiveSortOption(val as SortOptionType)}
            size="sm"
            label="Sort Order"
          />
        </div>
      )}

      {/* Quick Filter Pills */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          overflowX: "auto",
          paddingBottom: "4px",
        }}
      >
        {[
          { id: "ALL", label: "All Images", count: filterCounts.all },
          { id: "MISSING_ALT", label: "Missing Alt", count: filterCounts.missingAlt },
          { id: "OPTIMIZED", label: "Optimized", count: filterCounts.optimized },
          { id: "NEEDS_ATTENTION", label: "Needs SEO Attention", count: filterCounts.needsAttention },
          { id: "GOOD_SEO", label: "Good SEO", count: filterCounts.goodSeo },
        ].map((tab) => {
          const isActive = activeStatusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveStatusFilter(tab.id as SeoFilterType)}
              style={{
                background: isActive ? "#4f46e5" : "#ffffff",
                color: isActive ? "#ffffff" : "#475569",
                border: isActive ? "1px solid #4f46e5" : "1px solid #e2e8f0",
                borderRadius: "9999px",
                padding: "5px 12px",
                fontSize: "12px",
                fontWeight: isActive ? 700 : 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                whiteSpace: "nowrap",
              }}
            >
              <span>{tab.label}</span>
              <span
                style={{
                  background: isActive ? "rgba(255,255,255,0.22)" : "#f1f5f9",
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

      {/* Unified Bulk Selection Toolbar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "10px",
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "12px",
          padding: "10px 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              id="selectAllFiles"
              checked={isAllSelected}
              onChange={handleToggleSelectAll}
              disabled={visibleOptimizableFiles.length === 0}
              style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "#4f46e5" }}
            />
            <label
              htmlFor="selectAllFiles"
              style={{ fontSize: "13px", fontWeight: 700, color: "#334155", cursor: "pointer" }}
            >
              {isAllSelected ? "Deselect All Visible" : `Select All Visible (${visibleOptimizableFiles.length})`}
            </label>
          </div>

          {selectedFileIds.length > 0 && (
            <Button variant="ghost" size="sm" onClick={handleDeselectAll}>
              Clear ({selectedFileIds.length})
            </Button>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 700,
              color: selectedFileIds.length > 0 ? "#4f46e5" : "#64748b",
            }}
          >
            {selectedFileIds.length} selected
          </span>

          <Button
            variant="primary"
            size="sm"
            icon={<Sparkles size={14} />}
            disabled={selectedFileIds.length === 0}
            onClick={() => {
              if (selectedFileIds.length === 0) return;
              setIsBulkModalOpen(true);
            }}
          >
            Optimize Selected {selectedFileIds.length > 0 ? `(${selectedFileIds.length})` : ""}
          </Button>
        </div>
      </div>

      {/* Empty States vs Content (Grid or Table View) */}
      {filteredFiles.length === 0 ? (
        files.length === 0 ? (
          <EmptyState
            icon={<Images size={24} />}
            title="No store images loaded yet"
            description="Synchronize your Shopify catalog and Content > Files library to inspect SEO scores and optimize images."
            actionText={onSync ? "Sync Store Images" : undefined}
            onAction={onSync}
            actionIcon={onSync ? <RefreshCw size={14} /> : undefined}
            actionLoading={syncing}
          />
        ) : (
          <EmptyState
            icon={<Search size={24} />}
            title="No images match your filters"
            description="Try clearing your search term or switching status and format filters."
            actionText={hasActiveFilters ? "Reset Filters" : undefined}
            onAction={hasActiveFilters ? resetAllFilters : undefined}
          />
        )
      ) : viewMode === "table" ? (
        <div className="s-table-container">
          <table className="s-table">
            <thead>
              <tr>
                <th style={{ width: "36px" }}>
                  <span className="sr-only">Select</span>
                </th>
                <th>Image</th>
                <th>Status</th>
                <th>Format</th>
                <th>Size / Savings</th>
                <th>SEO</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedFiles.map((file) => {
                const isSelected = selectedFileIds.includes(file.id);
                const optInfo = optimizations[file.id];
                const isOptimized = optInfo?.status === "COMPLETED";
                const isImage = file.type === "IMAGE";
                const effectiveSize = optInfo?.originalSize || file.fileSize;
                const seoAnalysis = seoAnalysisMap[file.id];

                return (
                  <tr key={file.id}>
                    <td>
                      {isImage && (
                        <input
                          type="checkbox"
                          aria-label={`Select ${file.name}`}
                          checked={isSelected}
                          onChange={() => handleToggleSelectFile(file.id)}
                          style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "#4f46e5" }}
                        />
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {file.url ? (
                          <img
                            src={file.url}
                            alt={file.alt || file.name}
                            style={{
                              width: "40px",
                              height: "40px",
                              borderRadius: "8px",
                              objectFit: "cover",
                              background: "#f1f5f9",
                              border: "1px solid #e2e8f0",
                              flexShrink: 0,
                            }}
                            loading="lazy"
                          />
                        ) : (
                          <div
                            style={{
                              width: "40px",
                              height: "40px",
                              borderRadius: "8px",
                              background: "#f1f5f9",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "10px",
                              fontWeight: 700,
                              color: "#64748b",
                              flexShrink: 0,
                            }}
                          >
                            FILE
                          </div>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontWeight: 700,
                              color: "#0f172a",
                              maxWidth: "240px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                            title={file.name}
                          >
                            {file.name}
                          </div>
                          <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                            {file.width && file.height ? `${file.width} × ${file.height}` : "Dimensions N/A"} •{" "}
                            <button
                              type="button"
                              onClick={() => setEditModalFile(file)}
                              style={{
                                background: "none",
                                border: "none",
                                padding: 0,
                                color: "#4f46e5",
                                fontWeight: 700,
                                fontSize: "11px",
                                cursor: "pointer",
                              }}
                            >
                              {file.alt ? "Edit Alt" : "Add Alt"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={getFileStatusKey(optInfo)} size="sm" />
                    </td>
                    <td>
                      <span
                        style={{
                          background: "#f1f5f9",
                          color: "#334155",
                          padding: "2px 7px",
                          borderRadius: "4px",
                          fontWeight: 700,
                          fontSize: "11px",
                        }}
                      >
                        {getFileFormat(file, optInfo)}
                      </span>
                    </td>
                    <td>
                      {isOptimized && optInfo ? (
                        <div>
                          <div style={{ fontWeight: 700, color: "#15803d" }}>
                            {formatBytes(optInfo.optimizedSize)} (-{optInfo.savedPercentage}%)
                          </div>
                          <div style={{ fontSize: "11px", color: "#64748b" }}>
                            was {formatBytes(optInfo.originalSize || file.fileSize)}
                          </div>
                        </div>
                      ) : (
                        <span style={{ fontWeight: 600 }}>{formatBytes(effectiveSize)}</span>
                      )}
                    </td>
                    <td>
                      {seoAnalysis && (
                        <button
                          type="button"
                          onClick={() => setSeoModalFile(file)}
                          aria-label={`SEO score ${seoAnalysis.score} for ${file.name}`}
                          style={{
                            background: seoAnalysis.statusBg,
                            border: `1px solid ${seoAnalysis.statusColor}`,
                            color: seoAnalysis.statusColor,
                            padding: "2px 8px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 800,
                            cursor: "pointer",
                          }}
                        >
                          {seoAnalysis.score}
                        </button>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      {isImage && (
                        <Button
                          variant={isOptimized ? "secondary" : "primary"}
                          size="sm"
                          icon={<Zap size={12} />}
                          onClick={() => handleOptimizeClick(file)}
                        >
                          {isOptimized ? "Re-optimize" : "Optimize"}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View */
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
            gap: "16px",
          }}
        >
          {paginatedFiles.map((file) => {
            const isSelected = selectedFileIds.includes(file.id);
            const optInfo = optimizations[file.id];
            const isOptimized = optInfo?.status === "COMPLETED";
            const isImage = file.type === "IMAGE";
            const effectiveSize = optInfo?.originalSize || file.fileSize;
            const seoAnalysis = seoAnalysisMap[file.id];

            return (
              <div
                key={file.id}
                className="s-card"
                style={{
                  background: isSelected ? "#eef2ff" : "#ffffff",
                  border: isSelected ? "2px solid #4f46e5" : "1px solid #e2e8f0",
                  borderRadius: "16px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ padding: "14px" }}>
                  {/* Top Bar */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "8px",
                      marginBottom: "10px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "8px", minWidth: 0, flex: 1 }}>
                      {isImage && (
                        <input
                          type="checkbox"
                          aria-label={`Select ${file.name}`}
                          checked={isSelected}
                          onChange={() => handleToggleSelectFile(file.id)}
                          style={{
                            width: "16px",
                            height: "16px",
                            cursor: "pointer",
                            marginTop: "2px",
                            accentColor: "#4f46e5",
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: "13px",
                          color: "#0f172a",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={file.name}
                      >
                        {file.name}
                      </div>
                    </div>

                    {seoAnalysis && (
                      <button
                        type="button"
                        onClick={() => setSeoModalFile(file)}
                        aria-label={`View SEO analysis score ${seoAnalysis.score} for ${file.name}`}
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
                          flexShrink: 0,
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
                          height: "140px",
                          objectFit: "cover",
                          borderRadius: "10px",
                          display: "block",
                          background: "#f1f5f9",
                        }}
                        loading="lazy"
                      />
                    ) : (
                      <div
                        style={{
                          width: "100%",
                          height: "140px",
                          borderRadius: "10px",
                          background: "#f1f5f9",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "12px",
                          fontWeight: 700,
                          color: "#64748b",
                        }}
                      >
                        FILE
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div style={{ fontSize: "12px", color: "#475569", lineHeight: 1.6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                      <span style={{ color: "#0f172a", fontWeight: 700 }}>Status:</span>
                      <StatusBadge status={getFileStatusKey(optInfo)} size="sm" />
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                      <span style={{ color: "#0f172a", fontWeight: 700 }}>Format:</span>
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

                    <div style={{ marginBottom: "6px" }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "4px" }}>
                        <span style={{ color: "#0f172a", fontWeight: 700 }}>Alt text:</span>
                        <button
                          type="button"
                          onClick={() => setEditModalFile(file)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#4f46e5",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          Edit
                        </button>
                      </div>
                      <div
                        style={{
                          color: file.alt ? "#1f2937" : "#64748b",
                          fontStyle: file.alt ? "normal" : "italic",
                          wordBreak: "break-word",
                          marginTop: "2px",
                          fontSize: "11px",
                        }}
                      >
                        {file.alt || "No alt text"}
                      </div>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ color: "#0f172a", fontWeight: 700 }}>Dimensions:</span>
                      <span>
                        {file.width && file.height ? `${file.width} × ${file.height}` : "Auto"}
                      </span>
                    </div>

                    {isOptimized && optInfo ? (
                      <div style={{ background: "#f8fafc", padding: "8px 10px", borderRadius: "8px", marginTop: "6px", border: "1px solid #e2e8f0" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px" }}>
                          <span style={{ color: "#64748b" }}>Original:</span>
                          <span style={{ fontWeight: 600 }}>{formatBytes(optInfo.originalSize || file.fileSize)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2px" }}>
                          <span style={{ color: "#64748b" }}>Optimized:</span>
                          <span style={{ color: "#15803d", fontWeight: 700 }}>
                            {formatBytes(optInfo.optimizedSize)}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", color: "#15803d", fontWeight: 700 }}>
                          <span>Saved:</span>
                          <span>{formatBytes(optInfo.savedBytes)} ({optInfo.savedPercentage}%)</span>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ color: "#0f172a", fontWeight: 700 }}>File size:</span>
                        <span style={{ fontWeight: 600 }}>{formatBytes(effectiveSize)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {isImage && (
                  <div
                    style={{
                      borderTop: "1px solid #f1f5f9",
                      padding: "10px 14px",
                      background: "#fafafa",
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
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: 0,
                      }}
                    >
                      <Sliders size={13} />
                      <span>SEO Details</span>
                    </button>

                    <Button
                      variant={isOptimized ? "secondary" : "primary"}
                      size="sm"
                      icon={<Zap size={13} />}
                      onClick={() => handleOptimizeClick(file)}
                    >
                      {isOptimized ? "Re-optimize" : "Optimize"}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Paginated Grid / Table Footer */}
      {filteredFiles.length > FILES_PER_PAGE && (
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "14px",
            padding: "4px 18px 14px",
          }}
        >
          <Pagination
            currentPage={validCurrentPage}
            totalItems={filteredFiles.length}
            itemsPerPage={FILES_PER_PAGE}
            onPageChange={setCurrentPage}
            itemLabel="images"
          />
        </div>
      )}

      {/* Floating Bottom Bulk Action Bar (Responsive on Mobile) */}
      {selectedFileIds.length > 0 && (
        <div
          role="region"
          aria-label="Bulk selection actions"
          style={{
            position: "fixed",
            bottom: "18px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 80,
            maxWidth: "calc(100vw - 24px)",
            background: "#0f172a",
            color: "#ffffff",
            padding: "10px 16px",
            borderRadius: "16px",
            boxShadow: "0 10px 25px rgba(15, 23, 42, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <span style={{ fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap" }}>
            {selectedFileIds.length} selected
          </span>
          <Button
            variant="primary"
            size="sm"
            icon={<Zap size={13} />}
            onClick={() => setIsBulkModalOpen(true)}
          >
            Optimize Selected ({selectedFileIds.length})
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDeselectAll}
            style={{
              background: "rgba(255, 255, 255, 0.14)",
              color: "#ffffff",
              border: "1px solid rgba(255, 255, 255, 0.2)",
            }}
          >
            Clear
          </Button>
        </div>
      )}

      {/* Modals */}
      <OptimizationPreviewModal
        isOpen={isModalOpen}
        file={selectedFile}
        shopDomain={shopDomain}
        format={format}
        quality={quality}
        width={!preserveDimensions && typeof maxWidth === "number" && maxWidth > 0 ? maxWidth : undefined}
        loading={loading}
        data={previewData}
        error={modalError}
        onClose={handleCloseModal}
        onOptimizationSuccess={handleOptimizationSuccess}
      />

      <BulkOptimizationModal
        isOpen={isBulkModalOpen}
        files={selectedFilesForBulk}
        shopDomain={shopDomain}
        format={format}
        quality={quality}
        width={!preserveDimensions && typeof maxWidth === "number" && maxWidth > 0 ? maxWidth : undefined}
        onClose={() => setIsBulkModalOpen(false)}
        onItemComplete={handleOptimizationSuccess}
        onAllComplete={() => setSelectedFileIds([])}
      />

      <EditAltTextModal
        isOpen={Boolean(editModalFile)}
        file={editModalFile}
        onClose={() => setEditModalFile(null)}
        onSaveSuccess={handleAltTextSaved}
      />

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
