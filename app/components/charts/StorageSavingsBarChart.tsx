import React, { useState } from "react";
import type { StorageSavingsPoint } from "../../services/analytics.server";
import { formatBytes } from "../../utils/formatters";
import { EmptyState } from "../ui/EmptyState";

export interface StorageSavingsBarChartProps {
  data: StorageSavingsPoint[];
  loading?: boolean;
  onOptimizeClick?: () => void;
}

export const StorageSavingsBarChart: React.FC<StorageSavingsBarChartProps> = ({
  data,
  loading = false,
  onOptimizeClick,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const totalSaved = data.reduce((sum, d) => sum + (d.savedBytes || 0), 0);
  const maxSaved = Math.max(1, ...data.map((d) => d.savedBytes || 0));

  if (loading && data.length === 0) {
    return (
      <div
        className="animate-shimmer"
        style={{
          height: "240px",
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
        Loading storage savings chart...
      </div>
    );
  }

  if (data.length === 0 || totalSaved === 0) {
    return (
      <EmptyState
        icon="💾"
        title="No storage savings data yet"
        description="Storage savings will appear here once images are compressed."
        actionText={onOptimizeClick ? "Optimize Images" : undefined}
        onAction={onOptimizeClick}
      />
    );
  }

  const svgWidth = 640;
  const svgHeight = 220;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 34;

  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const slotW = plotW / Math.max(1, data.length);
  const barW = Math.max(8, Math.min(28, slotW * 0.55));

  const hoveredItem = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div style={{ width: "100%", position: "relative" }}>
      {/* Header Info */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "7px",
            padding: "5px 12px",
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            borderRadius: "9999px",
            fontSize: "12px",
            fontWeight: 700,
            color: "#065f46",
          }}
        >
          <span
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: "#10b981",
              boxShadow: "0 0 8px rgba(16, 185, 129, 0.6)",
            }}
          />
          <span>Total Saved:</span>
          <strong style={{ color: "#047857", fontWeight: 800 }}>{formatBytes(totalSaved)}</strong>
        </div>

        {hoveredItem ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "linear-gradient(135deg, #064e3b 0%, #0f172a 100%)",
              color: "#ffffff",
              padding: "5px 12px",
              borderRadius: "8px",
              fontSize: "12px",
              fontWeight: 600,
              boxShadow: "0 4px 12px rgba(6, 78, 59, 0.2)",
              animation: "fadeIn 0.15s ease",
            }}
          >
            <span style={{ color: "#a7f3d0" }}>{hoveredItem.label}:</span>
            <span style={{ fontWeight: 800, color: "#34d399" }}>
              {formatBytes(hoveredItem.savedBytes)} saved
            </span>
          </div>
        ) : (
          <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
            Hover bars for date breakdown
          </div>
        )}
      </div>

      {/* SVG Bar Chart with Ghost Tracks & Gradients */}
      <div style={{ width: "100%", overflowX: "auto" }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}
          aria-label="Storage Savings Modern Bar Chart"
        >
          <defs>
            {/* Emerald Bar Gradient */}
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>

            {/* Hovered Bar Gradient */}
            <linearGradient id="barHoverGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>

            {/* Bar Glow Filter */}
            <filter id="barGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#10b981" floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Horizontal Grid lines */}
          {[0, 0.33, 0.66, 1].map((pct) => {
            const y = padTop + plotH * (1 - pct);
            const val = formatBytes(Math.round(maxSaved * pct));
            return (
              <g key={pct}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotW}
                  y2={y}
                  stroke="#f1f5f9"
                  strokeWidth="1.2"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94a3b8"
                  fontWeight="600"
                  fontFamily="inherit"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Bars with Ghost Tracks */}
          {data.map((d, i) => {
            const barH = Math.max(4, ((d.savedBytes || 0) / maxSaved) * plotH);
            const x = padLeft + i * slotW + (slotW - barW) / 2;
            const y = padTop + plotH - barH;
            const isHovered = hoveredIdx === i;

            return (
              <g key={i}>
                {/* Background Ghost Track Bar */}
                <rect
                  x={x}
                  y={padTop}
                  width={barW}
                  height={plotH}
                  rx={barW / 2}
                  fill={isHovered ? "#f0fdf4" : "#f8fafc"}
                  stroke={isHovered ? "#bbf7d0" : "transparent"}
                  strokeWidth="1"
                  style={{ transition: "all 0.15s ease" }}
                />

                {/* Actual Data Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx={Math.min(6, barW / 2)}
                  fill={isHovered ? "url(#barHoverGradient)" : "url(#barGradient)"}
                  filter={isHovered ? "url(#barGlow)" : undefined}
                  style={{ transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)" }}
                />

                {/* Top Glowing Cap on Hover */}
                {isHovered && (
                  <circle
                    cx={x + barW / 2}
                    cy={y}
                    r={3}
                    fill="#ffffff"
                    stroke="#10b981"
                    strokeWidth="1.5"
                  />
                )}

                {/* Hover trigger zone */}
                <rect
                  x={padLeft + i * slotW}
                  y={padTop}
                  width={slotW}
                  height={plotH + padBottom}
                  fill="transparent"
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}

          {/* X Axis Labels */}
          {data.map((d, i) => {
            const step = Math.ceil(data.length / 7);
            const isLast = i === data.length - 1;
            const isFirst = i === 0;
            if (i % step !== 0 && !isLast && !isFirst) return null;

            const x = padLeft + i * slotW + slotW / 2;
            const isHovered = hoveredIdx === i;

            return (
              <text
                key={i}
                x={x}
                y={svgHeight - 10}
                textAnchor="middle"
                fontSize="10"
                fill={isHovered ? "#0f172a" : "#64748b"}
                fontWeight={isHovered ? "800" : "600"}
                fontFamily="inherit"
              >
                {d.label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

