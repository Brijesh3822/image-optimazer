import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  padding?: "none" | "sm" | "md" | "lg";
  className?: string;
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({
  children,
  header,
  footer,
  padding = "md",
  className = "",
  style,
  ...props
}) => {
  const getPaddingStyle = () => {
    switch (padding) {
      case "none":
        return { padding: 0 };
      case "sm":
        return { padding: "12px 16px" };
      case "lg":
        return { padding: "24px 28px" };
      case "md":
      default:
        return { padding: "18px 20px" };
    }
  };

  return (
    <div
      {...props}
      className={`s-card ${className}`}
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "14px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        ...style,
      }}
    >
      {header && (
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #f1f5f9",
            background: "#ffffff",
          }}
        >
          {header}
        </div>
      )}

      <div style={{ flexGrow: 1, ...getPaddingStyle() }}>{children}</div>

      {footer && (
        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid #f1f5f9",
            background: "#f8fafc",
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
    <div>
      <div style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a" }}>{title}</div>
      {subtitle && <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>{subtitle}</div>}
    </div>
    {action && <div>{action}</div>}
  </div>
);
