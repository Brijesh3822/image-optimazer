import React from "react";
import { CheckCircle2, Loader2, Clock, AlertCircle, XCircle } from "./Icons";

export type StatusBadgeType =
  | "COMPLETED"
  | "OPTIMIZED"
  | "PROCESSING"
  | "PENDING"
  | "UNOPTIMIZED"
  | "FAILED"
  | "SKIPPED"
  | "CANCELLED"
  | "WARNING";

export interface StatusBadgeProps {
  status: StatusBadgeType | string;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  size = "md",
  className = "",
}) => {
  const norm = (status || "").toUpperCase();

  let bg = "#f1f5f9";
  let border = "#e2e8f0";
  let text = "#475569";
  let icon = <Clock size={size === "sm" ? 12 : 14} />;
  let defaultLabel = "Not Optimized";

  switch (norm) {
    case "COMPLETED":
    case "OPTIMIZED":
      bg = "#f0fdf4";
      border = "#bbf7d0";
      text = "#15803d";
      icon = <CheckCircle2 size={size === "sm" ? 12 : 14} color="#16a34a" />;
      defaultLabel = "Optimized";
      break;

    case "PROCESSING":
      bg = "#eef2ff";
      border = "#c7d2fe";
      text = "#4338ca";
      icon = <Loader2 size={size === "sm" ? 12 : 14} color="#4f46e5" className="animate-spin" />;
      defaultLabel = "Processing";
      break;

    case "PENDING":
      bg = "#fffbeb";
      border = "#fde68a";
      text = "#92400e";
      icon = <Clock size={size === "sm" ? 12 : 14} color="#d97706" />;
      defaultLabel = "Pending";
      break;

    case "UNOPTIMIZED":
      bg = "#f8fafc";
      border = "#cbd5e1";
      text = "#475569";
      icon = <Clock size={size === "sm" ? 12 : 14} color="#64748b" />;
      defaultLabel = "Not Optimized";
      break;

    case "FAILED":
      bg = "#fef2f2";
      border = "#fecaca";
      text = "#991b1b";
      icon = <AlertCircle size={size === "sm" ? 12 : 14} color="#dc2626" />;
      defaultLabel = "Failed";
      break;

    case "SKIPPED":
    case "RESTORED":
      bg = "#fffbeb";
      border = "#fde68a";
      text = "#92400e";
      icon = <AlertCircle size={size === "sm" ? 12 : 14} color="#d97706" />;
      defaultLabel = norm === "RESTORED" ? "Skipped (Original Kept)" : "Skipped";
      break;

    case "CANCELLED":
      bg = "#f8fafc";
      border = "#cbd5e1";
      text = "#64748b";
      icon = <XCircle size={size === "sm" ? 12 : 14} color="#64748b" />;
      defaultLabel = "Cancelled";
      break;

    case "WARNING":
      bg = "#fffbeb";
      border = "#fde68a";
      text = "#92400e";
      icon = <AlertCircle size={size === "sm" ? 12 : 14} color="#d97706" />;
      defaultLabel = "Warning";
      break;

    default:
      bg = "#f8fafc";
      border = "#e2e8f0";
      text = "#64748b";
      icon = <Clock size={size === "sm" ? 12 : 14} color="#64748b" />;
      defaultLabel = status || "Not Optimized";
      break;
  }

  const isSmall = size === "sm";

  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: isSmall ? "4px" : "6px",
        padding: isSmall ? "2px 8px" : "3px 10px",
        borderRadius: "9999px",
        fontSize: isSmall ? "11px" : "12px",
        fontWeight: 700,
        background: bg,
        border: `1px solid ${border}`,
        color: text,
        whiteSpace: "nowrap",
        letterSpacing: "0.01em",
        lineHeight: 1.3,
      }}
    >
      <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center" }}>
        {icon}
      </span>
      <span>{label || defaultLabel}</span>
    </span>
  );
};
