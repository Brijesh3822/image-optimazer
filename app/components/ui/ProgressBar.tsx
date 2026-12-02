import React from "react";

export interface ProgressBarProps {
  value: number; // 0 - 100
  max?: number;
  height?: number;
  variant?: "primary" | "success" | "warning" | "danger" | "auto";
  label?: string;
  showLabel?: boolean;
  animated?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  height = 8,
  variant = "auto",
  label,
  showLabel = false,
  animated = true,
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const getBarColor = () => {
    if (variant === "auto") {
      if (percentage >= 95) return "#ef4444";
      if (percentage >= 80) return "#f59e0b";
      return "#10b981";
    }
    switch (variant) {
      case "success":
        return "#10b981";
      case "warning":
        return "#f59e0b";
      case "danger":
        return "#ef4444";
      case "primary":
      default:
        return "#4f46e5";
    }
  };

  return (
    <div style={{ width: "100%" }}>
      {showLabel && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "12px",
            fontWeight: 600,
            color: "#475569",
            marginBottom: "6px",
          }}
        >
          <span>{label || "Progress"}</span>
          <span>{percentage}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          width: "100%",
          height: `${height}px`,
          backgroundColor: "#e2e8f0",
          borderRadius: "9999px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: "100%",
            backgroundColor: getBarColor(),
            borderRadius: "9999px",
            transition: animated ? "width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.3s" : "none",
          }}
        />
      </div>
    </div>
  );
};
