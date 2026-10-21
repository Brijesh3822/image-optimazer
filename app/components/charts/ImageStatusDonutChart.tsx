import React, { useState } from "react";
import { EmptyState } from "../ui/EmptyState";

export interface ImageStatusCounts {
  optimized: number;
  processing: number;
  pending: number;
  failed: number;
}

export interface ImageStatusDonutChartProps {
  counts: ImageStatusCounts;
  total?: number;
  loading?: boolean;
  onOptimizeClick?: () => void;
}

export const ImageStatusDonutChart: React.FC<ImageStatusDonutChartProps> = ({
  counts,
  total,
  loading = false,
  onOptimizeClick,
}) => {
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

  const calculatedTotal =
    total ?? (counts.optimized + counts.processing + counts.pending + counts.failed);

  if (loading && calculatedTotal === 0) {
    return (
      <div
        className="animate-shimmer"
        style={{
          height: "220px",
          borderRadius: "14px",
          background: "linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#64748b",
          fontSize: "13px",
          fontWeight: 600,
        }}
      >
        Loading image status distribution...
      </div>
    );
  }

  if (calculatedTotal === 0) {
    return (
      <EmptyState
        icon="🍩"
        title="No image status data"
        description="Connect your store or sync images to view status distribution."
        actionText={onOptimizeClick ? "Sync Images" : undefined}
        onAction={onOptimizeClick}
      />
    );
  }

  const segments = [
    {
      id: "optimized",
      label: "Optimized",
      count: counts.optimized,
      color: "#10b981",
      gradient: "linear-gradient(135deg, #34d399 0%, #059669 100%)",
      bg: "#ecfdf5",
      border: "#a7f3d0",
    },
    {
      id: "processing",
      label: "Processing",
      count: counts.processing,
      color: "#6366f1",
      gradient: "linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)",
      bg: "#eef2ff",
      border: "#c7d2fe",
    },
    {
      id: "pending",
      label: "Pending",
      count: counts.pending,
      color: "#f59e0b",
      gradient: "linear-gradient(135deg, #fbbf24 0%, #d97706 100%)",
      bg: "#fffbeb",
      border: "#fde68a",
    },
    {
      id: "failed",
      label: "Failed",
      count: counts.failed,
      color: "#ef4444",
      gradient: "linear-gradient(135deg, #f87171 0%, #dc2626 100%)",
      bg: "#fef2f2",
      border: "#fecaca",
    },
  ].filter((s) => s.count > 0);

  // Active hovered segment info for dynamic center display
  const activeSegment = segments.find((s) => s.id === hoveredStatus);

  // SVG Donut calculation
  const size = 180;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
        flexWrap: "wrap",
        gap: "24px",
        padding: "8px 0",
      }}
    >
      {/* Donut Graphic */}
      <div
        style={{
          position: "relative",
          width: `${size}px`,
          height: `${size}px`,
          flexShrink: 0,
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ overflow: "visible" }}
          aria-label="Image Status Donut Chart"
        >
          {/* Background circle track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />

          {/* Segment strokes */}
          {segments.map((seg) => {
            const pct = seg.count / calculatedTotal;
            // Small gap between segments
            const gap = segments.length > 1 ? 2 : 0;
            const strokeDasharray = `${Math.max(0, pct * circumference - gap)} ${circumference}`;
            const strokeDashoffset = -accumulatedPercent * circumference;
            accumulatedPercent += pct;

            const isHovered = hoveredStatus === seg.id;

            return (
              <circle
                key={seg.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{
                  cursor: "pointer",
                  transition: "stroke-width 0.25s ease, opacity 0.25s ease, filter 0.25s ease",
                  opacity: hoveredStatus && !isHovered ? 0.35 : 1,
                  filter: isHovered ? `drop-shadow(0 0 6px ${seg.color})` : "none",
                }}
                onMouseEnter={() => setHoveredStatus(seg.id)}
                onMouseLeave={() => setHoveredStatus(null)}
              />
            );
          })}
        </svg>

        {/* Dynamic Center Text */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            transition: "all 0.2s ease",
          }}
        >
          {activeSegment ? (
            <div style={{ textAlign: "center", animation: "fadeIn 0.15s ease" }}>
              <span
                style={{
                  fontSize: "22px",
                  fontWeight: 900,
                  color: activeSegment.color,
                  lineHeight: 1,
                  display: "block",
                  letterSpacing: "-0.02em",
                }}
              >
                {activeSegment.count.toLocaleString()}
              </span>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#0f172a",
                  marginTop: "3px",
                  display: "block",
                }}
              >
                {activeSegment.label} ({Math.round((activeSegment.count / calculatedTotal) * 100)}%)
              </span>
            </div>
          ) : (
            <div style={{ textAlign: "center" }}>
              <span
                style={{
                  fontSize: "24px",
                  fontWeight: 900,
                  color: "#0f172a",
                  lineHeight: 1,
                  display: "block",
                  letterSpacing: "-0.02em",
                }}
              >
                {calculatedTotal.toLocaleString()}
              </span>
              <span
                style={{
                  fontSize: "11px",
                  color: "#64748b",
                  fontWeight: 700,
                  marginTop: "3px",
                  display: "block",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                Total Images
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Modern Legend Cards with Mini Progress Bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1, minWidth: "190px", maxWidth: "260px" }}>
        {segments.map((seg) => {
          const pct = Math.round((seg.count / calculatedTotal) * 100);
          const isHovered = hoveredStatus === seg.id;

          return (
            <div
              key={seg.id}
              onMouseEnter={() => setHoveredStatus(seg.id)}
              onMouseLeave={() => setHoveredStatus(null)}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
                padding: "8px 12px",
                borderRadius: "10px",
                background: isHovered ? seg.bg : "#f8fafc",
                border: `1px solid ${isHovered ? seg.border : "#e2e8f0"}`,
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                transform: isHovered ? "translateX(2px)" : "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span
                    style={{
                      width: "9px",
                      height: "9px",
                      borderRadius: "50%",
                      backgroundColor: seg.color,
                      boxShadow: isHovered ? `0 0 8px ${seg.color}` : "none",
                      display: "inline-block",
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>
                    {seg.label}
                  </span>
                </div>
                <div style={{ fontSize: "12px", color: "#0f172a", fontWeight: 800 }}>
                  {seg.count.toLocaleString()}{" "}
                  <span style={{ color: "#64748b", fontWeight: 600, fontSize: "11px" }}>({pct}%)</span>
                </div>
              </div>

              {/* Mini Progress Bar */}
              <div
                style={{
                  width: "100%",
                  height: "4px",
                  background: "#e2e8f0",
                  borderRadius: "9999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: seg.color,
                    borderRadius: "9999px",
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

