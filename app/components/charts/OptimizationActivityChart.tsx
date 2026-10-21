import React, { useState } from "react";
import type { ActivityPoint } from "../../services/analytics.server";
import { EmptyState } from "../ui/EmptyState";

export interface OptimizationActivityChartProps {
  data: ActivityPoint[];
  loading?: boolean;
  onOptimizeClick?: () => void;
}

// Fritsch-Carlson Monotone Cubic Spline (guarantees strictly monotone curve with zero negative undershoot)
function getMonotoneSplinePath(
  points: { x: number; y: number }[],
  baselineY: number
): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M ${points[0].x.toFixed(1)},${Math.min(baselineY, points[0].y).toFixed(1)}`;
  if (n === 2) {
    const y0 = Math.min(baselineY, points[0].y).toFixed(1);
    const y1 = Math.min(baselineY, points[1].y).toFixed(1);
    return `M ${points[0].x.toFixed(1)},${y0} L ${points[1].x.toFixed(1)},${y1}`;
  }

  // 1. Calculate secants (slopes between consecutive points)
  const dxs: number[] = [];
  const dys: number[] = [];
  const ms: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    dxs.push(dx);
    dys.push(dy);
    ms.push(dx === 0 ? 0 : dy / dx);
  }

  // 2. Calculate initial tangents
  const tangents: number[] = [];
  tangents.push(ms[0]);

  for (let i = 1; i < n - 1; i++) {
    const mPrev = ms[i - 1];
    const mNext = ms[i];
    if (mPrev * mNext <= 0) {
      tangents.push(0);
    } else {
      const dxPrev = dxs[i - 1];
      const dxNext = dxs[i];
      tangents.push(
        (3 * (dxPrev + dxNext)) /
          ((2 * dxNext + dxPrev) / mPrev + (dxNext + 2 * dxPrev) / mNext)
      );
    }
  }
  tangents.push(ms[ms.length - 1]);

  // 3. Fritsch-Carlson monotonicity adjustment
  for (let i = 0; i < n - 1; i++) {
    const m = ms[i];
    if (m === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const alpha = tangents[i] / m;
      const beta = tangents[i + 1] / m;
      const hyp = Math.sqrt(alpha * alpha + beta * beta);
      if (hyp > 3) {
        const tau = 3 / hyp;
        tangents[i] = tau * alpha * m;
        tangents[i + 1] = tau * beta * m;
      }
    }
  }

  // 4. Construct cubic bezier path with strict baseline clamping
  let path = `M ${points[0].x.toFixed(1)},${Math.min(baselineY, points[0].y).toFixed(1)}`;

  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const dx = dxs[i] / 3;

    const cp1x = p0.x + dx;
    const cp1y = Math.min(baselineY, p0.y + tangents[i] * dx);

    const cp2x = p1.x - dx;
    const cp2y = Math.min(baselineY, p1.y - tangents[i + 1] * dx);

    const destY = Math.min(baselineY, p1.y);

    path += ` C ${cp1x.toFixed(1)},${cp1y.toFixed(1)} ${cp2x.toFixed(1)},${cp2y.toFixed(1)} ${p1.x.toFixed(1)},${destY.toFixed(1)}`;
  }

  return path;
}

export const OptimizationActivityChart: React.FC<OptimizationActivityChartProps> = ({
  data,
  loading = false,
  onOptimizeClick,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<"all" | "optimized" | "failed">("all");

  const totalOptimized = data.reduce((sum, d) => sum + (d.optimizedCount || 0), 0);
  const totalFailed = data.reduce((sum, d) => sum + (d.failedCount || 0), 0);
  const totalJobs = totalOptimized + totalFailed;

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
        Loading optimization activity...
      </div>
    );
  }

  if (data.length === 0 || totalJobs === 0) {
    return (
      <EmptyState
        icon="📈"
        title="No optimization activity yet"
        description="Optimize your store images to start seeing performance and compression activity trends here."
        actionText={onOptimizeClick ? "Optimize Images" : undefined}
        onAction={onOptimizeClick}
      />
    );
  }

  // SVG Chart Geometry
  const svgWidth = 640;
  const svgHeight = 220;
  const padLeft = 36;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 34;

  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const baselineY = padTop + plotH;

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.optimizedCount || 0, d.failedCount || 0))
  );

  // Generate coordinates for optimized line
  const points = data.map((d, i) => {
    const x = padLeft + (i / Math.max(1, data.length - 1)) * plotW;
    const y = padTop + plotH - ((d.optimizedCount || 0) / maxVal) * plotH;
    return { x, y, data: d };
  });

  // Generate coordinates for failed line (if any)
  const failedPoints = data.map((d, i) => {
    const x = padLeft + (i / Math.max(1, data.length - 1)) * plotW;
    const y = padTop + plotH - ((d.failedCount || 0) / maxVal) * plotH;
    return { x, y, data: d };
  });

  // Monotone cubic spline paths with strictly guaranteed zero negative dip
  const smoothLine =
    activeFilter !== "failed" ? getMonotoneSplinePath(points, baselineY) : "";
  const smoothFailedLine =
    totalFailed > 0 && activeFilter !== "optimized"
      ? getMonotoneSplinePath(failedPoints, baselineY)
      : "";

  const areaPath =
    smoothLine && points.length > 0
      ? `${smoothLine} L ${points[points.length - 1].x.toFixed(1)},${baselineY} L ${points[0].x.toFixed(1)},${baselineY} Z`
      : "";

  const hoveredItem = hoveredIdx !== null ? data[hoveredIdx] : null;
  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div style={{ width: "100%", position: "relative" }}>
      {/* Modern Top Header / Filter Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "18px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        {/* Toggle Pills */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {/* All */}
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            style={{
              padding: "5px 12px",
              borderRadius: "9999px",
              border: activeFilter === "all" ? "1px solid #6366f1" : "1px solid #e2e8f0",
              background: activeFilter === "all" ? "#eef2ff" : "#ffffff",
              color: activeFilter === "all" ? "#4338ca" : "#64748b",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            All Activity ({totalJobs})
          </button>

          {/* Optimized Pill */}
          <button
            type="button"
            onClick={() => setActiveFilter("optimized")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 12px",
              borderRadius: "9999px",
              border: activeFilter === "optimized" ? "1px solid #4f46e5" : "1px solid #e2e8f0",
              background: activeFilter === "optimized" ? "#eef2ff" : "#ffffff",
              color: activeFilter === "optimized" ? "#312e81" : "#475569",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "#4f46e5",
                boxShadow: "0 0 6px rgba(79, 70, 229, 0.6)",
              }}
            />
            <span>Optimized:</span>
            <strong style={{ color: "#4338ca" }}>{totalOptimized}</strong>
          </button>

          {/* Failed Pill */}
          {totalFailed > 0 && (
            <button
              type="button"
              onClick={() => setActiveFilter("failed")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "5px 12px",
                borderRadius: "9999px",
                border: activeFilter === "failed" ? "1px solid #ef4444" : "1px solid #e2e8f0",
                background: activeFilter === "failed" ? "#fef2f2" : "#ffffff",
                color: activeFilter === "failed" ? "#991b1b" : "#64748b",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "#ef4444",
                }}
              />
              <span>Failed:</span>
              <strong style={{ color: "#b91c1c" }}>{totalFailed}</strong>
            </button>
          )}
        </div>

        {/* Dynamic Status Display */}
        {hoveredItem ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)",
              color: "#ffffff",
              padding: "5px 12px",
              borderRadius: "8px",
              fontSize: "12px",
              fontWeight: 600,
              boxShadow: "0 4px 12px rgba(15, 23, 42, 0.15)",
              animation: "fadeIn 0.15s ease",
            }}
          >
            <span style={{ color: "#a5b4fc" }}>{hoveredItem.label}:</span>
            <span style={{ fontWeight: 800, color: "#67e8f9" }}>{hoveredItem.optimizedCount} optimized</span>
            {hoveredItem.failedCount > 0 && (
              <span style={{ color: "#f87171", fontSize: "11px" }}>({hoveredItem.failedCount} failed)</span>
            )}
          </div>
        ) : (
          <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
            Hover across chart for daily stats
          </div>
        )}
      </div>

      {/* SVG Container */}
      <div style={{ width: "100%", overflowX: "auto", position: "relative" }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}
          aria-label="Optimization Activity Spline Area Chart"
        >
          <defs>
            {/* Primary Area Gradient */}
            <linearGradient id="optAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#818cf8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#a5b4fc" stopOpacity="0.0" />
            </linearGradient>

            {/* Stroke Gradient */}
            <linearGradient id="optStrokeGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4f46e5" />
              <stop offset="50%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>

            {/* Glowing Drop Shadow Filter for Active Point */}
            <filter id="glowDot" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#4f46e5" floodOpacity="0.5" />
            </filter>
          </defs>

          {/* Horizontal Grid lines */}
          {[0, 0.33, 0.66, 1].map((pct) => {
            const y = padTop + plotH * (1 - pct);
            const val = Math.round(maxVal * pct);
            const isBaseline = pct === 0;
            return (
              <g key={pct}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotW}
                  y2={y}
                  stroke={isBaseline ? "#cbd5e1" : "#f1f5f9"}
                  strokeWidth={isBaseline ? "1.5" : "1.2"}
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

          {/* Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#optAreaGradient)" />}

          {/* Monotone Bezier Line */}
          {smoothLine && (
            <path
              d={smoothLine}
              fill="none"
              stroke="url(#optStrokeGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Failed Line (if any) */}
          {smoothFailedLine && (
            <path
              d={smoothFailedLine}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.5"
              strokeDasharray="3,3"
              strokeOpacity="0.75"
            />
          )}

          {/* Peak Points Only (clean look without dot clutter on 0-line) */}
          {points
            .filter((pt) => pt.data.optimizedCount > 0)
            .map((pt, i) => (
              <circle
                key={`peak-${i}`}
                cx={pt.x}
                cy={pt.y}
                r={4}
                fill="#ffffff"
                stroke="#4f46e5"
                strokeWidth={2}
                style={{ pointerEvents: "none" }}
              />
            ))}

          {/* Hover Crosshair Guide Line & Tooltip Dot */}
          {hoveredPoint && (
            <g style={{ pointerEvents: "none" }}>
              <line
                x1={hoveredPoint.x}
                y1={padTop}
                x2={hoveredPoint.x}
                y2={baselineY}
                stroke="#6366f1"
                strokeWidth="1.5"
                strokeDasharray="3,3"
                opacity="0.8"
              />
              {/* Vertical highlight band */}
              <rect
                x={hoveredPoint.x - 12}
                y={padTop}
                width={24}
                height={plotH}
                fill="#eef2ff"
                opacity="0.35"
                rx={4}
              />

              {/* Pulsing Outer Ring on Hovered Dot */}
              <circle
                cx={hoveredPoint.x}
                cy={hoveredPoint.y}
                r={9}
                fill="#c7d2fe"
                opacity="0.7"
              />

              {/* Hovered Main Circle */}
              <circle
                cx={hoveredPoint.x}
                cy={hoveredPoint.y}
                r={5.5}
                fill="#ffffff"
                stroke="#3730a3"
                strokeWidth={3}
                filter="url(#glowDot)"
              />
            </g>
          )}

          {/* Transparent Interactive Hover Triggers */}
          {points.map((pt, i) => (
            <rect
              key={`trigger-${i}`}
              x={pt.x - plotW / (points.length * 2)}
              y={padTop}
              width={plotW / Math.max(1, points.length - 1)}
              height={plotH + padBottom}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          ))}

          {/* X Axis Labels (nicely spaced) */}
          {points.map((pt, i) => {
            const step = Math.ceil(points.length / 7);
            const isLast = i === points.length - 1;
            const isFirst = i === 0;
            if (i % step !== 0 && !isLast && !isFirst) return null;

            const isHovered = hoveredIdx === i;

            return (
              <text
                key={`label-${i}`}
                x={pt.x}
                y={svgHeight - 10}
                textAnchor={isFirst ? "start" : isLast ? "end" : "middle"}
                fontSize="10"
                fill={isHovered ? "#0f172a" : "#64748b"}
                fontWeight={isHovered ? "800" : "600"}
                fontFamily="inherit"
              >
                {pt.data.label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

