import React from "react";

export interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  subtext?: string;
  tone?: "primary" | "success" | "warning" | "danger" | "neutral";
  loading?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  icon,
  subtext,
  tone = "neutral",
  loading = false,
  className = "",
  style,
}) => {
  const getToneStyles = () => {
    switch (tone) {
      case "primary":
        return {
          iconBg: "linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)",
          iconColor: "#4f46e5",
          accentColor: "#3730a3",
          topAccent: "linear-gradient(90deg, #4f46e5 0%, #818cf8 100%)",
        };
      case "success":
        return {
          iconBg: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
          iconColor: "#10b981",
          accentColor: "#065f46",
          topAccent: "linear-gradient(90deg, #10b981 0%, #34d399 100%)",
        };
      case "warning":
        return {
          iconBg: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
          iconColor: "#f59e0b",
          accentColor: "#92400e",
          topAccent: "linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)",
        };
      case "danger":
        return {
          iconBg: "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)",
          iconColor: "#ef4444",
          accentColor: "#991b1b",
          topAccent: "linear-gradient(90deg, #ef4444 0%, #f87171 100%)",
        };
      case "neutral":
      default:
        return {
          iconBg: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
          iconColor: "#475569",
          accentColor: "#0f172a",
          topAccent: "linear-gradient(90deg, #64748b 0%, #94a3b8 100%)",
        };
    }
  };

  const toneConfig = getToneStyles();

  if (loading && (value === undefined || value === null || value === "")) {
    return (
      <div
        className="s-card"
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "20px 22px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.03)",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            className="animate-shimmer"
            style={{ width: "80px", height: "12px", borderRadius: "4px", background: "#e2e8f0" }}
          />
          <div
            className="animate-shimmer"
            style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#e2e8f0" }}
          />
        </div>
        <div
          className="animate-shimmer"
          style={{ width: "120px", height: "30px", borderRadius: "6px", background: "#e2e8f0" }}
        />
        <div
          className="animate-shimmer"
          style={{ width: "140px", height: "12px", borderRadius: "4px", background: "#e2e8f0" }}
        />
      </div>
    );
  }

  return (
    <div
      className={`s-card ${className}`}
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "16px",
        padding: "20px 22px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.02), 0 4px 12px rgba(0,0,0,0.01)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        position: "relative",
        overflow: "hidden",
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.boxShadow = "0 12px 24px -4px rgba(15, 23, 42, 0.08)";
        e.currentTarget.style.borderColor = "#cbd5e1";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "none";
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.02), 0 4px 12px rgba(0,0,0,0.01)";
        e.currentTarget.style.borderColor = "#e2e8f0";
      }}
    >
      {/* Subtle Top Accent Line */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "3px",
          background: toneConfig.topAccent,
        }}
      />

      {/* Top row: Label & Icon */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
        <div
          style={{
            fontSize: "12px",
            fontWeight: 700,
            color: "#64748b",
            textTransform: "uppercase",
            letterSpacing: "0.06em",
          }}
        >
          {label}
        </div>
        <div
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "12px",
            background: toneConfig.iconBg,
            color: toneConfig.iconColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "18px",
            flexShrink: 0,
            boxShadow: "0 2px 6px rgba(0, 0, 0, 0.04)",
          }}
        >
          {icon}
        </div>
      </div>

      {/* Middle row: Big Metric */}
      <div>
        <div
          style={{
            fontSize: "30px",
            fontWeight: 900,
            color: toneConfig.accentColor,
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
          }}
        >
          {value}
        </div>

        {/* Subtext */}
        {subtext && (
          <div
            style={{
              fontSize: "12px",
              color: "#64748b",
              marginTop: "6px",
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};

