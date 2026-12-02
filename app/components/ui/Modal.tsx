import React, { useEffect, useId } from "react";
import { Button } from "./Button";
import { X, AlertCircle } from "./Icons";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: React.ReactNode;
  eyebrow?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  maxWidth?: string | number;
  headerVariant?: "light" | "dark";
  preventClose?: boolean;
  bodyPadding?: string;
  bodyBackground?: string;
  footer?: React.ReactNode;
  primaryAction?: {
    label: string;
    onClick: () => void;
    loading?: boolean;
    loadingText?: string;
    disabled?: boolean;
    variant?: "primary" | "success" | "danger";
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
}

/**
 * Shared accessible modal container supporting Escape dismissal, focusable landmarks,
 * responsive viewport sizing, and optional action footer.
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  eyebrow,
  description,
  children,
  maxWidth = "640px",
  headerVariant = "light",
  preventClose = false,
  bodyPadding = "20px 24px",
  bodyBackground = "#ffffff",
  footer,
  primaryAction,
  secondaryAction,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !preventClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, preventClose]);

  if (!isOpen) return null;

  const isDark = headerVariant === "dark";

  return (
    <div
      className="s-modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !preventClose) {
          onClose();
        }
      }}
    >
      <div
        className="s-modal-content"
        style={{
          maxWidth,
          width: "100%",
          borderRadius: "18px",
          border: "1px solid #e2e8f0",
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "12px",
            padding: "18px 22px",
            borderBottom: isDark ? "1px solid #1e293b" : "1px solid #e2e8f0",
            background: isDark
              ? "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)"
              : "#ffffff",
            color: isDark ? "#ffffff" : "#0f172a",
          }}
        >
          <div style={{ minWidth: 0 }}>
            {eyebrow && (
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: isDark ? "#a5b4fc" : "#4f46e5",
                  marginBottom: "3px",
                }}
              >
                {eyebrow}
              </div>
            )}
            <div
              id={titleId}
              style={{
                fontSize: "17px",
                fontWeight: 800,
                color: isDark ? "#ffffff" : "#0f172a",
                wordBreak: "break-word",
              }}
            >
              {title}
            </div>
            {description && (
              <div
                style={{
                  fontSize: "12px",
                  color: isDark ? "#cbd5e1" : "#64748b",
                  marginTop: "3px",
                }}
              >
                {description}
              </div>
            )}
          </div>

          {!preventClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              style={{
                background: isDark ? "rgba(255, 255, 255, 0.12)" : "#f1f5f9",
                border: "none",
                borderRadius: "8px",
                width: "30px",
                height: "30px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: isDark ? "#ffffff" : "#475569",
                flexShrink: 0,
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Body */}
        <div
          style={{
            padding: bodyPadding,
            background: bodyBackground,
            overflowY: "auto",
            flexGrow: 1,
          }}
        >
          {children}
        </div>

        {/* Footer */}
        {(footer || primaryAction || secondaryAction) && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              padding: "14px 22px",
              borderTop: "1px solid #e2e8f0",
              background: "#ffffff",
            }}
          >
            {footer ? (
              footer
            ) : (
              <>
                {secondaryAction && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={secondaryAction.onClick}
                    disabled={secondaryAction.disabled}
                  >
                    {secondaryAction.label}
                  </Button>
                )}
                {primaryAction && (
                  <Button
                    variant={primaryAction.variant || "primary"}
                    size="md"
                    onClick={primaryAction.onClick}
                    loading={primaryAction.loading}
                    loadingText={primaryAction.loadingText}
                    disabled={primaryAction.disabled}
                  >
                    {primaryAction.label}
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  loading?: boolean;
  loadingText?: string;
}

/**
 * Standard confirmation modal built atop `Modal` to prevent accidental destructive actions.
 */
export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  loadingText,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="460px"
      preventClose={loading}
      title={
        <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "8px",
              background: variant === "danger" ? "#fee2e2" : "#eef2ff",
              color: variant === "danger" ? "#dc2626" : "#4f46e5",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <AlertCircle size={18} />
          </span>
          <span>{title}</span>
        </span>
      }
      primaryAction={{
        label: confirmLabel,
        onClick: onConfirm,
        variant,
        loading,
        loadingText,
      }}
      secondaryAction={{
        label: cancelLabel,
        onClick: onClose,
        disabled: loading,
      }}
    >
      <div style={{ fontSize: "13px", color: "#475569", lineHeight: 1.55 }}>{message}</div>
    </Modal>
  );
};
