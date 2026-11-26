import React, { useState, useMemo } from "react";
import { formatBytes, formatDate } from "../utils/formatters";
import { OptimizationDetailsModal } from "./OptimizationDetailsModal";
import { Search, RotateCcw, Eye, ChevronLeft, ChevronRight, History, X } from "./ui/Icons";
import { StatusBadge } from "./ui/StatusBadge";
import { Button } from "./ui/Button";

export interface HistoryRecord {
  id: string;
  fileId: string;
  originalFileName?: string | null;
  optimizedFileName?: string | null;
  originalUrl: string;
  optimizedUrl?: string | null;
  originalSize: number;
  optimizedSize: number;
  savedBytes: number;
  savedPercentage: number;
  originalFormat?: string | null;
  optimizedFormat?: string | null;
  originalWidth?: number | null;
  originalHeight?: number | null;
  optimizedWidth?: number | null;
  optimizedHeight?: number | null;
  status: string; // "COMPLETED" | "FAILED" | "RESTORED"
  errorMessage?: string | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface OptimizationHistoryTableProps {
  history: HistoryRecord[];
  onRetry?: (record: HistoryRecord) => void;
}

const ITEMS_PER_PAGE = 10;

export const OptimizationHistoryTable: React.FC<OptimizationHistoryTableProps> = ({
  history,
  onRetry,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "COMPLETED" | "FAILED" | "SKIPPED">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecordForDetails, setSelectedRecordForDetails] = useState<HistoryRecord | null>(null);

  // Counts for each filter badge
  const counts = useMemo(() => {
    const total = history.length;
    const optimized = history.filter((h) => h.status === "COMPLETED").length;
    const failed = history.filter((h) => h.status === "FAILED").length;
    const skipped = history.filter(
      (h) => h.status === "RESTORED" || (h.errorMessage && h.errorMessage.includes("larger"))
    ).length;
    return { total, optimized, failed, skipped };
  }, [history]);

  // Filter & Search
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const isSkipped = item.status === "RESTORED" || (item.errorMessage && item.errorMessage.includes("larger"));

      // 1. Status Filter
      if (statusFilter === "COMPLETED" && item.status !== "COMPLETED") return false;
      if (statusFilter === "FAILED" && item.status !== "FAILED") return false;
      if (statusFilter === "SKIPPED" && !isSkipped) return false;

      // 2. Search Term
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      const fileName = (item.originalFileName || item.optimizedFileName || "").toLowerCase();
      const fileId = (item.fileId || "").toLowerCase();
      return fileName.includes(term) || fileId.includes(term);
    });
  }, [history, statusFilter, searchTerm]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / ITEMS_PER_PAGE));
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * ITEMS_PER_PAGE;
  const paginatedItems = filteredHistory.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleFilterChange = (filter: "ALL" | "COMPLETED" | "FAILED" | "SKIPPED") => {
    setStatusFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "16px",
        padding: "20px 22px",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.02)",
      }}
    >
      {/* Header with Title and Search/Filters */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
          marginBottom: "18px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              background: "#eef2ff",
              color: "#4f46e5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <History size={18} />
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.01em" }}>
              Optimization History
            </div>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              {history.length} {history.length === 1 ? "audit log record" : "audit log records"} recorded
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {/* Search Box */}
          <div style={{ position: "relative", minWidth: "220px" }}>
            <Search
              size={14}
              color="#94a3b8"
              style={{
                position: "absolute",
                left: "11px",
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
              }}
            />
            <input
              type="text"
              placeholder="Search by filename or ID..."
              value={searchTerm}
              onChange={handleSearchChange}
              style={{
                width: "100%",
                padding: "8px 28px 8px 32px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontSize: "12px",
                outline: "none",
                background: "#f8fafc",
                color: "#0f172a",
                boxSizing: "border-box",
                transition: "border-color 0.15s ease",
              }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "#4f46e5")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "#cbd5e1")}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
                style={{
                  position: "absolute",
                  right: "8px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#94a3b8",
                  padding: "2px",
                  display: "flex",
                  alignItems: "center",
                }}
                aria-label="Clear search"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Filter Tabs with Dynamic Counts */}
          <div
            style={{
              display: "flex",
              background: "#f1f5f9",
              padding: "3px",
              borderRadius: "9999px",
              gap: "2px",
            }}
          >
            {[
              { id: "ALL", label: "All", count: counts.total },
              { id: "COMPLETED", label: "Optimized", count: counts.optimized },
              { id: "FAILED", label: "Failed", count: counts.failed },
              { id: "SKIPPED", label: "Skipped", count: counts.skipped },
            ].map((tab) => {
              const isActive = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleFilterChange(tab.id as "ALL" | "COMPLETED" | "FAILED" | "SKIPPED")}
                  style={{
                    padding: "5px 12px",
                    borderRadius: "9999px",
                    border: "none",
                    background: isActive ? "#ffffff" : "transparent",
                    color: isActive ? "#0f172a" : "#64748b",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: "12px",
                    cursor: "pointer",
                    boxShadow: isActive ? "0 1px 3px rgba(0, 0, 0, 0.08)" : "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{
                      background: isActive ? "#e0e7ff" : "#e2e8f0",
                      color: isActive ? "#3730a3" : "#64748b",
                      padding: "1px 6px",
                      borderRadius: "999px",
                      fontSize: "10px",
                      fontWeight: 700,
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* History Table */}
      {filteredHistory.length === 0 ? (
        <div
          style={{
            border: "1px dashed #cbd5e1",
            borderRadius: "14px",
            padding: "40px 20px",
            textAlign: "center",
            color: "#64748b",
            fontSize: "13px",
            background: "#f8fafc",
          }}
        >
          {history.length === 0
            ? "No optimization history yet. Compress images to view history logs."
            : statusFilter === "FAILED"
            ? "No failed optimizations found."
            : statusFilter === "SKIPPED"
            ? "No skipped optimizations found."
            : `No records match "${searchTerm}".`}
        </div>
      ) : (
        <div style={{ overflowX: "auto", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              fontSize: "13px",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "#f8fafc",
                  borderBottom: "1px solid #e2e8f0",
                  color: "#64748b",
                  textTransform: "uppercase",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                }}
              >
                <th style={{ padding: "12px 14px" }}>File</th>
                <th style={{ padding: "12px 14px" }}>Status</th>
                <th style={{ padding: "12px 14px" }}>Original</th>
                <th style={{ padding: "12px 14px" }}>Optimized</th>
                <th style={{ padding: "12px 14px" }}>Saved</th>
                <th style={{ padding: "12px 14px" }}>Format</th>
                <th style={{ padding: "12px 14px" }}>Date</th>
                <th style={{ padding: "12px 14px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.map((item) => {
                const isSuccess = item.status === "COMPLETED";
                const isSkipped = item.status === "RESTORED" || (item.errorMessage && item.errorMessage.includes("larger"));
                const displayStatus = isSuccess ? "COMPLETED" : isSkipped ? "WARNING" : "FAILED";
                const dateStr = formatDate(item.updatedAt || item.createdAt);

                return (
                  <tr
                    key={item.id || item.fileId}
                    style={{
                      borderBottom: "1px solid #f1f5f9",
                      transition: "background 0.15s ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    {/* File Thumbnail & Name */}
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {item.optimizedUrl || item.originalUrl ? (
                          <img
                            src={item.optimizedUrl || item.originalUrl}
                            alt=""
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "8px",
                              objectFit: "cover",
                              background: "#f1f5f9",
                              border: "1px solid #e2e8f0",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "8px",
                              background: "#f1f5f9",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "10px",
                              color: "#64748b",
                              fontWeight: 700,
                            }}
                          >
                            IMG
                          </div>
                        )}
                        <div>
                          <div
                            style={{
                              fontWeight: 700,
                              color: "#0f172a",
                              maxWidth: "200px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                            title={item.optimizedFileName || item.originalFileName || "Image"}
                          >
                            {item.optimizedFileName || item.originalFileName || "Image"}
                          </div>
                          <div
                            style={{
                              fontSize: "11px",
                              color: "#94a3b8",
                              maxWidth: "200px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                            title={item.fileId}
                          >
                            {item.fileId}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td style={{ padding: "12px 14px" }}>
                      <StatusBadge
                        status={displayStatus}
                        label={isSuccess ? "Optimized" : isSkipped ? "Skipped" : "Failed"}
                        size="sm"
                      />
                    </td>

                    {/* Original Size */}
                    <td style={{ padding: "12px 14px", color: "#64748b", fontWeight: 500 }}>
                      {formatBytes(item.originalSize)}
                    </td>

                    {/* Optimized Size */}
                    <td style={{ padding: "12px 14px", color: isSuccess ? "#15803d" : "#64748b", fontWeight: isSuccess ? 700 : 500 }}>
                      {isSuccess ? formatBytes(item.optimizedSize) : "—"}
                    </td>

                    {/* Space Saved */}
                    <td style={{ padding: "12px 14px" }}>
                      {isSuccess && item.savedBytes > 0 ? (
                        <span style={{ color: "#15803d", fontWeight: 700 }}>
                          {formatBytes(item.savedBytes)} ({item.savedPercentage}%)
                        </span>
                      ) : (
                        <span style={{ color: "#94a3b8" }}>—</span>
                      )}
                    </td>

                    {/* Format */}
                    <td style={{ padding: "12px 14px" }}>
                      <span
                        style={{
                          background: "#f1f5f9",
                          color: "#334155",
                          padding: "2px 7px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                      >
                        {item.originalFormat?.toUpperCase() || "ORIGINAL"} →{" "}
                        {item.optimizedFormat?.toUpperCase() || "WEBP"}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding: "12px 14px", color: "#64748b", fontSize: "12px" }}>
                      {dateStr}
                    </td>

                    {/* Actions: View & Re-optimize */}
                    <td style={{ padding: "12px 14px", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<Eye size={12} />}
                          onClick={() => setSelectedRecordForDetails(item)}
                        >
                          View
                        </Button>

                        {onRetry && (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={<RotateCcw size={12} />}
                            onClick={() => onRetry(item)}
                          >
                            {isSuccess ? "Re-optimize" : "Retry"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "16px",
            paddingTop: "14px",
            borderTop: "1px solid #f1f5f9",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          <div style={{ fontSize: "12px", color: "#64748b" }}>
            Showing {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, filteredHistory.length)} of{" "}
            {filteredHistory.length} items
          </div>

          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <Button
              variant="secondary"
              size="sm"
              icon={<ChevronLeft size={13} />}
              disabled={validCurrentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "8px",
                  border: "none",
                  background: pageNum === validCurrentPage ? "#4f46e5" : "#f1f5f9",
                  color: pageNum === validCurrentPage ? "#ffffff" : "#475569",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {pageNum}
              </button>
            ))}

            <Button
              variant="secondary"
              size="sm"
              disabled={validCurrentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              <span>Next</span>
              <ChevronRight size={13} />
            </Button>
          </div>
        </div>
      )}

      {/* Optimization Details Modal */}
      <OptimizationDetailsModal
        isOpen={Boolean(selectedRecordForDetails)}
        record={selectedRecordForDetails}
        onClose={() => setSelectedRecordForDetails(null)}
        onReoptimize={onRetry}
      />
    </div>
  );
};
