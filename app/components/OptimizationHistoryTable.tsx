import React, { useState, useMemo } from "react";
import { formatBytes, formatDate } from "../utils/formatters";
import { OptimizationDetailsModal } from "./OptimizationDetailsModal";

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
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        padding: "20px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.03)",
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
        <div>
          <div style={{ fontSize: "18px", fontWeight: 800, color: "#111827" }}>
            Optimization History
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>
            {history.length} {history.length === 1 ? "record" : "records"} recorded
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {/* Search Box */}
          <input
            type="text"
            placeholder="Search files or file IDs..."
            value={searchTerm}
            onChange={handleSearchChange}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1px solid #d1d5db",
              fontSize: "13px",
              outline: "none",
              minWidth: "220px",
            }}
          />

          {/* Filter Tabs with Dynamic Counts */}
          <div
            style={{
              display: "flex",
              background: "#f3f4f6",
              padding: "3px",
              borderRadius: "8px",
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
                  onClick={() => handleFilterChange(tab.id as any)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "6px",
                    border: "none",
                    background: isActive ? "#ffffff" : "transparent",
                    color: isActive ? "#111827" : "#6b7280",
                    fontWeight: isActive ? 700 : 500,
                    fontSize: "12px",
                    cursor: "pointer",
                    boxShadow: isActive ? "0 1px 3px rgba(0, 0, 0, 0.1)" : "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{
                      background: isActive ? "#e2e8f0" : "#e5e7eb",
                      color: "#475569",
                      padding: "1px 5px",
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
            border: "1px dashed #d1d5db",
            borderRadius: "12px",
            padding: "36px 20px",
            textAlign: "center",
            color: "#6b7280",
            fontSize: "14px",
          }}
        >
          {history.length === 0
            ? "No optimization history yet. Optimize files to view past history."
            : statusFilter === "FAILED"
              ? "No failed optimizations."
              : statusFilter === "SKIPPED"
                ? "No skipped optimizations."
                : `No optimizations match "${searchTerm}".`}
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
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
                  borderBottom: "2px solid #f1f5f9",
                  color: "#64748b",
                  textTransform: "uppercase",
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                }}
              >
                <th style={{ padding: "12px 10px" }}>File</th>
                <th style={{ padding: "12px 10px" }}>Status</th>
                <th style={{ padding: "12px 10px" }}>Original Size</th>
                <th style={{ padding: "12px 10px" }}>Optimized Size</th>
                <th style={{ padding: "12px 10px" }}>Saved</th>
                <th style={{ padding: "12px 10px" }}>Format</th>
                <th style={{ padding: "12px 10px" }}>Optimized At</th>
                <th style={{ padding: "12px 10px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedItems.map((item) => {
                const isSuccess = item.status === "COMPLETED";
                const isSkipped = item.status === "RESTORED" || (item.errorMessage && item.errorMessage.includes("larger"));
                const displayStatus = isSuccess ? "OPTIMIZED" : isSkipped ? "SKIPPED" : "FAILED";
                const dateStr = formatDate(item.updatedAt || item.createdAt);

                return (
                  <tr
                    key={item.id || item.fileId}
                    style={{
                      borderBottom: "1px solid #f1f5f9",
                      transition: "background 0.15s ease",
                    }}
                  >
                    {/* File Thumbnail & Name */}
                    <td style={{ padding: "12px 10px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        {item.optimizedUrl || item.originalUrl ? (
                          <img
                            src={item.optimizedUrl || item.originalUrl}
                            alt=""
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "6px",
                              objectFit: "cover",
                              background: "#f1f5f9",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "6px",
                              background: "#e2e8f0",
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
                              color: "#111827",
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
                    <td style={{ padding: "12px 10px" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          background: isSuccess ? "#dcfce7" : isSkipped ? "#fef3c7" : "#fee2e2",
                          color: isSuccess ? "#15803d" : isSkipped ? "#b45309" : "#b91c1c",
                          padding: "3px 8px",
                          borderRadius: "999px",
                          fontSize: "11px",
                          fontWeight: 800,
                        }}
                      >
                        {isSuccess ? "✓ " : isSkipped ? "⏸ " : "✕ "}
                        {displayStatus}
                      </span>
                    </td>

                    {/* Original Size */}
                    <td style={{ padding: "12px 10px", color: "#475569" }}>
                      {formatBytes(item.originalSize)}
                    </td>

                    {/* Optimized Size */}
                    <td style={{ padding: "12px 10px", color: isSuccess ? "#047857" : "#475569", fontWeight: isSuccess ? 700 : 400 }}>
                      {isSuccess ? formatBytes(item.optimizedSize) : "—"}
                    </td>

                    {/* Space Saved */}
                    <td style={{ padding: "12px 10px" }}>
                      {isSuccess && item.savedBytes > 0 ? (
                        <span style={{ color: "#15803d", fontWeight: 700 }}>
                          {formatBytes(item.savedBytes)} ({item.savedPercentage}%)
                        </span>
                      ) : (
                        <span style={{ color: "#94a3b8" }}>—</span>
                      )}
                    </td>

                    {/* Format */}
                    <td style={{ padding: "12px 10px" }}>
                      <span
                        style={{
                          background: "#f1f5f9",
                          color: "#334155",
                          padding: "3px 7px",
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
                    <td style={{ padding: "12px 10px", color: "#64748b", fontSize: "12px" }}>
                      {dateStr}
                    </td>

                    {/* Actions: View & Re-optimize */}
                    <td style={{ padding: "12px 10px", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "6px" }}>
                        <button
                          type="button"
                          onClick={() => setSelectedRecordForDetails(item)}
                          style={{
                            background: "#f1f5f9",
                            color: "#1e293b",
                            border: "1px solid #cbd5e1",
                            borderRadius: "6px",
                            padding: "4px 10px",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          View
                        </button>

                        {onRetry && (
                          <button
                            type="button"
                            onClick={() => onRetry(item)}
                            style={{
                              background: "#047857",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "6px",
                              padding: "4px 10px",
                              fontSize: "11px",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            {isSuccess ? "Re-optimize" : "Retry"}
                          </button>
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
          }}
        >
          <div style={{ fontSize: "12px", color: "#64748b" }}>
            Showing {startIndex + 1} to {Math.min(startIndex + ITEMS_PER_PAGE, filteredHistory.length)} of{" "}
            {filteredHistory.length} items
          </div>

          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={validCurrentPage === 1}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                background: validCurrentPage === 1 ? "#f3f4f6" : "#ffffff",
                color: validCurrentPage === 1 ? "#9ca3af" : "#1f2937",
                fontSize: "12px",
                fontWeight: 600,
                cursor: validCurrentPage === 1 ? "not-allowed" : "pointer",
              }}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => setCurrentPage(pageNum)}
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "6px",
                  border: "none",
                  background: pageNum === validCurrentPage ? "#047857" : "#ffffff",
                  color: pageNum === validCurrentPage ? "#ffffff" : "#4b5563",
                  fontSize: "12px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={validCurrentPage === totalPages}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                background: validCurrentPage === totalPages ? "#f3f4f6" : "#ffffff",
                color: validCurrentPage === totalPages ? "#9ca3af" : "#1f2937",
                fontSize: "12px",
                fontWeight: 600,
                cursor: validCurrentPage === totalPages ? "not-allowed" : "pointer",
              }}
            >
              Next
            </button>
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
