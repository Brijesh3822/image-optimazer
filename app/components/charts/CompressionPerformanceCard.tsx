import React from "react";
import { formatBytes } from "../../utils/formatters";
import { Zap, HardDrive, ArrowDownRight, Sparkles } from "../ui/Icons";

export interface CompressionPerformanceCardProps {
  totalOriginalBytes: number;
  totalOptimizedBytes: number;
  bytesSaved: number;
  percentageSaved: number;
  loading?: boolean;
}

export const CompressionPerformanceCard: React.FC<CompressionPerformanceCardProps> = ({
  totalOriginalBytes,
  totalOptimizedBytes,
  bytesSaved,
  percentageSaved,
  loading = false,
}) => {
  if (loading && totalOriginalBytes === 0 && totalOptimizedBytes === 0) {
    return (
      <div
        className="animate-shimmer"
        style={{
          height: "180px",
          borderRadius: "14px",
          background: "linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)",
        }}
      />
    );
  }

  const origBytes = Math.max(1, totalOriginalBytes);
  const optPct = Math.min(100, Math.round((totalOptimizedBytes / origBytes) * 100));
  const savedPct = Math.min(100, Math.round((bytesSaved / origBytes) * 100)) || percentageSaved;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* 3 Metric Cards Grid (Before -> After -> Saved) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "12px",
        }}
      >
        {/* Original */}
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#64748b", fontSize: "12px", fontWeight: 700 }}>
            <HardDrive size={15} color="#64748b" />
            <span>ORIGINAL VOLUME</span>
          </div>
          <div style={{ fontSize: "20px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em" }}>
            {formatBytes(totalOriginalBytes)}
          </div>
          <div style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 600 }}>
            100% Uncompressed baseline
          </div>
        </div>

        {/* Optimized */}
        <div
          style={{
            background: "#eef2ff",
            border: "1px solid #c7d2fe",
            borderRadius: "12px",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#4338ca", fontSize: "12px", fontWeight: 700 }}>
            <Zap size={15} color="#4f46e5" />
            <span>OPTIMIZED PAYLOAD</span>
          </div>
          <div style={{ fontSize: "20px", fontWeight: 800, color: "#4338ca", letterSpacing: "-0.02em" }}>
            {formatBytes(totalOptimizedBytes)}
          </div>
          <div style={{ fontSize: "11px", color: "#6366f1", fontWeight: 700 }}>
            {optPct}% of original size
          </div>
        </div>

        {/* Storage Saved */}
        <div
          style={{
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            borderRadius: "12px",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#065f46", fontSize: "12px", fontWeight: 700 }}>
            <ArrowDownRight size={15} color="#10b981" />
            <span>NET STORAGE SAVED</span>
          </div>
          <div style={{ fontSize: "20px", fontWeight: 800, color: "#047857", letterSpacing: "-0.02em" }}>
            {formatBytes(bytesSaved)}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "#059669", fontWeight: 800 }}>
            <Sparkles size={13} color="#10b981" />
            <span>{savedPct}% Space Reduction</span>
          </div>
        </div>
      </div>

      {/* Segmented Stacked Progress Bar */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px", fontSize: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#6366f1", display: "inline-block" }} />
              <span style={{ color: "#334155", fontWeight: 600 }}>Optimized Payload ({optPct}%)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#10b981", display: "inline-block" }} />
              <span style={{ color: "#047857", fontWeight: 700 }}>Space Saved ({savedPct}%)</span>
            </div>
          </div>
        </div>

        {/* Multi-segment bar */}
        <div
          style={{
            width: "100%",
            height: "14px",
            background: "#e2e8f0",
            borderRadius: "9999px",
            overflow: "hidden",
            display: "flex",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.06)",
          }}
        >
          {/* Optimized portion */}
          <div
            style={{
              width: `${totalOriginalBytes > 0 ? optPct : 0}%`,
              height: "100%",
              background: "linear-gradient(90deg, #4f46e5 0%, #6366f1 100%)",
              transition: "width 0.4s ease",
            }}
            title={`Optimized Payload: ${formatBytes(totalOptimizedBytes)}`}
          />
          {/* Saved portion */}
          <div
            style={{
              width: `${totalOriginalBytes > 0 ? savedPct : 0}%`,
              height: "100%",
              background: "linear-gradient(90deg, #10b981 0%, #34d399 100%)",
              transition: "width 0.4s ease",
            }}
            title={`Space Saved: ${formatBytes(bytesSaved)} (${savedPct}%)`}
          />
        </div>
      </div>
    </div>
  );
};

