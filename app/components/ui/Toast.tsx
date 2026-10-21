import React, { useEffect } from "react";

export interface ToastProps {
  message: string;
  type?: "success" | "error" | "info" | "warning";
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type = "success",
  onClose,
  duration = 3500,
}) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const getStyle = () => {
    switch (type) {
      case "error":
        return {
          background: "#fef2f2",
          border: "1px solid #fecaca",
          color: "#991b1b",
          icon: "✕",
        };
      case "warning":
        return {
          background: "#fffbeb",
          border: "1px solid #fde68a",
          color: "#92400e",
          icon: "⚠",
        };
      case "info":
        return {
          background: "#eff6ff",
          border: "1px solid #bfdbfe",
          color: "#1e40af",
          icon: "ℹ",
        };
      case "success":
      default:
        return {
          background: "#f0fdf4",
          border: "1px solid #bbf7d0",
          color: "#15803d",
          icon: "✓",
        };
    }
  };

  const styleConfig = getStyle();

  return (
    <div
      role="alert"
      className="animate-fade-in"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "12px 16px",
        borderRadius: "10px",
        fontSize: "13px",
        fontWeight: 600,
        background: styleConfig.background,
        border: styleConfig.border,
        color: styleConfig.color,
        boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
        marginBottom: "16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "18px",
            height: "18px",
            borderRadius: "50%",
            background: "rgba(0,0,0,0.08)",
            fontSize: "11px",
            fontWeight: 800,
          }}
        >
          {styleConfig.icon}
        </span>
        <span>{message}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "inherit",
          fontSize: "14px",
          padding: "2px",
          display: "inline-flex",
          alignItems: "center",
          opacity: 0.75,
        }}
      >
        ✕
      </button>
    </div>
  );
};
