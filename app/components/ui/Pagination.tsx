import React from "react";
import { Button } from "./Button";
import { ChevronLeft, ChevronRight } from "./Icons";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

/**
 * Shared accessible pagination bar with smart ellipsis compression for large page counts.
 */
export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  itemLabel = "items",
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * itemsPerPage;
  const endIdx = Math.min(startIdx + itemsPerPage, totalItems);

  const visiblePages: Array<number | "ellipsis-left" | "ellipsis-right"> = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) visiblePages.push(i);
  } else {
    visiblePages.push(1);
    if (safePage > 3) visiblePages.push("ellipsis-left");
    const minMid = Math.max(2, safePage - 1);
    const maxMid = Math.min(totalPages - 1, safePage + 1);
    for (let i = minMid; i <= maxMid; i++) visiblePages.push(i);
    if (safePage < totalPages - 2) visiblePages.push("ellipsis-right");
    visiblePages.push(totalPages);
  }

  return (
    <nav
      aria-label="Pagination"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "16px",
        paddingTop: "14px",
        borderTop: "1px solid #f1f5f9",
        flexWrap: "wrap",
        gap: "12px",
      }}
    >
      <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 500 }}>
        Showing <strong style={{ color: "#0f172a" }}>{startIdx + 1}</strong>–
        <strong style={{ color: "#0f172a" }}>{endIdx}</strong> of{" "}
        <strong style={{ color: "#0f172a" }}>{totalItems}</strong> {itemLabel}
      </div>

      <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
        <Button
          variant="secondary"
          size="sm"
          icon={<ChevronLeft size={13} />}
          disabled={safePage === 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          aria-label="Previous page"
        >
          Previous
        </Button>

        {visiblePages.map((entry) =>
          typeof entry === "string" ? (
            <span
              key={entry}
              aria-hidden="true"
              style={{ padding: "0 4px", color: "#94a3b8", fontSize: "12px", fontWeight: 700 }}
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === safePage ? "page" : undefined}
              aria-label={`Page ${entry}`}
              style={{
                minWidth: "30px",
                height: "30px",
                padding: "0 8px",
                borderRadius: "8px",
                border: entry === safePage ? "1px solid #4f46e5" : "1px solid #e2e8f0",
                background: entry === safePage ? "#4f46e5" : "#ffffff",
                color: entry === safePage ? "#ffffff" : "#475569",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              {entry}
            </button>
          )
        )}

        <Button
          variant="secondary"
          size="sm"
          disabled={safePage === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={13} />
        </Button>
      </div>
    </nav>
  );
};
