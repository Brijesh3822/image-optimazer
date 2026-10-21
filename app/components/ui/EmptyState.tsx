import React from "react";
import { Button } from "./Button";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  actionLoading?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  actionIcon,
  actionLoading = false,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "48px 24px",
        background: "#ffffff",
        border: "1px dashed #cbd5e1",
        borderRadius: "14px",
      }}
    >
      <div
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          background: "#f1f5f9",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
          marginBottom: "16px",
          color: "#64748b",
        }}
      >
        {icon || "📦"}
      </div>
      <div style={{ fontSize: "16px", fontWeight: 700, color: "#0f172a", marginBottom: "6px" }}>
        {title}
      </div>
      {description && (
        <div
          style={{
            fontSize: "13px",
            color: "#64748b",
            maxWidth: "420px",
            lineHeight: 1.5,
            marginBottom: actionText ? "20px" : 0,
          }}
        >
          {description}
        </div>
      )}
      {actionText && onAction && (
        <Button
          variant="primary"
          size="md"
          onClick={onAction}
          icon={actionIcon}
          loading={actionLoading}
        >
          {actionText}
        </Button>
      )}
    </div>
  );
};
