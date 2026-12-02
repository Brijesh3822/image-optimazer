import React from "react";

export type BadgeVariant =
  | "completed"
  | "processing"
  | "pending"
  | "failed"
  | "warning"
  | "purple"
  | "slate"
  | "outline";

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  pulse?: boolean;
  size?: "sm" | "md";
  className?: string;
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "slate",
  icon,
  pulse = false,
  size = "md",
  className = "",
  style,
}) => {
  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case "completed":
        return {
          background: "#f0fdf4",
          color: "#15803d",
          border: "1px solid #bbf7d0",
        };
      case "processing":
        return {
          background: "#eff6ff",
          color: "#1d4ed8",
          border: "1px solid #bfdbfe",
        };
      case "pending":
        return {
          background: "#f8fafc",
          color: "#475569",
          border: "1px solid #cbd5e1",
        };
      case "failed":
        return {
          background: "#fef2f2",
          color: "#b91c1c",
          border: "1px solid #fecaca",
        };
      case "warning":
        return {
          background: "#fffbeb",
          color: "#b45309",
          border: "1px solid #fde68a",
        };
      case "purple":
        return {
          background: "#faf5ff",
          color: "#7e22ce",
          border: "1px solid #e9d5ff",
        };
      case "outline":
        return {
          background: "transparent",
          color: "#475569",
          border: "1px solid #cbd5e1",
        };
      case "slate":
      default:
        return {
          background: "#f1f5f9",
          color: "#334155",
          border: "1px solid #e2e8f0",
        };
    }
  };

  return (
    <span
      className={`s-badge s-badge-${variant} ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: size === "sm" ? "2px 6px" : "3px 8px",
        fontSize: size === "sm" ? "10px" : "11px",
        fontWeight: 700,
        borderRadius: "9999px",
        lineHeight: 1.2,
        letterSpacing: "0.02em",
        textTransform: "uppercase",
        ...getVariantStyles(),
        ...style,
      }}
    >
      {pulse && (
        <span
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            backgroundColor: "currentColor",
            animation: "pulseGlow 1.5s infinite",
            display: "inline-block",
          }}
        />
      )}
      {icon && <span style={{ display: "inline-flex", alignItems: "center" }}>{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export const StatusBadge: React.FC<{ status: string; size?: "sm" | "md" }> = ({ status, size = "md" }) => {
  const norm = (status || "").toUpperCase();
  switch (norm) {
    case "COMPLETED":
    case "OPTIMIZED":
    case "ACTIVE":
      return (
        <Badge variant="completed" size={size} icon={<span>✓</span>}>
          {norm === "OPTIMIZED" ? "Optimized" : "Completed"}
        </Badge>
      );
    case "PROCESSING":
    case "RUNNING":
      return (
        <Badge variant="processing" size={size} pulse>
          Processing
        </Badge>
      );
    case "PENDING":
    case "QUEUED":
      return (
        <Badge variant="pending" size={size}>
          Pending
        </Badge>
      );
    case "FAILED":
    case "ERROR":
      return (
        <Badge variant="failed" size={size} icon={<span>✕</span>}>
          Failed
        </Badge>
      );
    case "SKIPPED":
    case "RESTORED":
      return (
        <Badge variant="warning" size={size}>
          {norm === "RESTORED" ? "Skipped (Original Kept)" : "Skipped"}
        </Badge>
      );
    case "CANCELLED":
      return (
        <Badge variant="slate" size={size}>
          Cancelled
        </Badge>
      );
    default:
      return (
        <Badge variant="slate" size={size}>
          {status || "Unknown"}
        </Badge>
      );
  }
};
