import React from "react";

export interface ChartCardProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  description,
  action,
  children,
  footer,
  className = "",
  style,
}) => {
  return (
    <div
      className={`s-card ${className}`}
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "18px",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.03)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        ...style,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "18px 22px",
          borderBottom: "1px solid #f1f5f9",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <div style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a" }}>
            {title}
          </div>
          {description && (
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "3px" }}>
              {description}
            </div>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>

      {/* Body / Chart Area */}
      <div style={{ padding: "20px 22px", flexGrow: 1 }}>{children}</div>

      {/* Optional Footer */}
      {footer && (
        <div
          style={{
            padding: "12px 22px",
            borderTop: "1px solid #f1f5f9",
            background: "#f8fafc",
            fontSize: "12px",
            color: "#64748b",
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
};
