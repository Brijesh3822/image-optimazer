import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  icon,
  fullWidth = false,
  disabled,

  className = "",
  style,
  ...props
}) => {
  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case "primary":
        return {
          background: "#047857",
          color: "#ffffff",
          border: "1px solid #047857",
          boxShadow: "0 1px 2px rgba(4, 120, 87, 0.2)",
        };
      case "secondary":
        return {
          background: "#ffffff",
          color: "#334155",
          border: "1px solid #cbd5e1",
          boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04)",
        };
      case "outline":
        return {
          background: "transparent",
          color: "#047857",
          border: "1px solid #047857",
        };
      case "ghost":
        return {
          background: "transparent",
          color: "#475569",
          border: "1px solid transparent",
        };
      case "danger":
        return {
          background: "#ffffff",
          color: "#dc2626",
          border: "1px solid #fecaca",
        };
      default:
        return {};
    }
  };

  const getSizeStyles = (): React.CSSProperties => {
    switch (size) {
      case "sm":
        return { padding: "6px 12px", fontSize: "12px", borderRadius: "6px" };
      case "lg":
        return { padding: "12px 22px", fontSize: "14px", borderRadius: "10px" };
      case "md":
      default:
        return { padding: "9px 16px", fontSize: "13px", borderRadius: "8px" };
    }
  };

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`s-btn s-btn-${variant} s-btn-${size} ${className}`}
      style={{
        display: fullWidth ? "flex" : "inline-flex",
        width: fullWidth ? "100%" : undefined,
        alignItems: "center",
        justifyContent: "center",
        gap: "7px",
        fontWeight: 600,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.6 : 1,
        transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
        lineHeight: 1.2,
        ...getVariantStyles(),
        ...getSizeStyles(),
        ...style,
      }}
    >
      {loading ? (
        <>
          <span
            style={{
              width: size === "sm" ? "12px" : "14px",
              height: size === "sm" ? "12px" : "14px",
              border: "2px solid currentColor",
              borderTopColor: "transparent",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              display: "inline-block",
            }}
          />
          <span>{loadingText || children}</span>
        </>
      ) : (
        <>
          {icon && <span style={{ display: "inline-flex", alignItems: "center" }}>{icon}</span>}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};
