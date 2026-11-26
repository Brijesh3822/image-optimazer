import React, { useState, useEffect } from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";

interface EditAltTextModalProps {
  isOpen: boolean;
  file: ShopifyFile | null;
  onClose: () => void;
  onSaveSuccess: (fileId: string, newAlt: string) => void;
}

export const EditAltTextModal: React.FC<EditAltTextModalProps> = ({
  isOpen,
  file,
  onClose,
  onSaveSuccess,
}) => {
  const [altText, setAltText] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (file) {
      setAltText(file.alt || "");
      setError(null);
    }
  }, [file, isOpen]);

  if (!isOpen || !file) return null;

  const charCount = altText.length;
  const isOverLimit = charCount > 512;

  const handleSave = async () => {
    const trimmed = altText.trim();
    if (trimmed.length > 512) {
      setError("Alt text cannot exceed 512 characters.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/alt-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileId: file.id,
          altText: trimmed,
          previousAltText: file.alt || null,
          source: "MANUAL",
        }),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.error || "Failed to update alt text in Shopify.");
        setIsSaving(false);
        return;
      }

      onSaveSuccess(file.id, data.data?.altText ?? trimmed);
      onClose();
    } catch {
      setError("Network error while communicating with Shopify.");
      setIsSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "20px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Backdrop */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Close modal"
        onClick={onClose}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Escape") onClose();
        }}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.65)",
          backdropFilter: "blur(4px)",
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: "relative",
          zIndex: 10000,
          background: "#ffffff",
          borderRadius: "20px",
          width: "100%",
          maxWidth: "560px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid #e5e7eb",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            color: "#ffffff",
            borderRadius: "20px 20px 0 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: "17px", fontWeight: 800 }}>Edit Image Alt Text</div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "rgba(255, 255, 255, 0.1)",
              border: "none",
              color: "#ffffff",
              borderRadius: "50%",
              width: "30px",
              height: "30px",
              cursor: "pointer",
              fontSize: "15px",
            }}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "22px 24px", background: "#f8fafc", flexGrow: 1 }}>
          {error && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#991b1b",
                padding: "10px 14px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 600,
                marginBottom: "16px",
              }}
            >
              ⚠ {error}
            </div>
          )}

          {/* Image Preview & Details */}
          <div
            style={{
              display: "flex",
              gap: "16px",
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "14px",
              marginBottom: "18px",
              alignItems: "center",
            }}
          >
            {file.url ? (
              <img
                src={file.url}
                alt={file.alt || file.name}
                style={{
                  width: "70px",
                  height: "70px",
                  objectFit: "cover",
                  borderRadius: "10px",
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc",
                }}
              />
            ) : (
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "10px",
                  background: "#e2e8f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#64748b",
                }}
              >
                FILE
              </div>
            )}

            <div style={{ flexGrow: 1, minWidth: 0 }}>
              <div style={{ fontSize: "14px", fontWeight: 700, color: "#1e293b", wordBreak: "break-all" }}>
                {file.name}
              </div>
              <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
                Current Alt: {file.alt ? `"${file.alt}"` : <span style={{ fontStyle: "italic" }}>No alt text</span>}
              </div>
            </div>
          </div>

          {/* Alt Text Input */}
          <div style={{ marginBottom: "6px" }}>
            <label htmlFor="edit-alt-text-input" style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#334155", marginBottom: "6px" }}>
              Alt Text
            </label>
            <textarea
              id="edit-alt-text-input"
              rows={3}
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Enter descriptive, SEO-friendly alt text for accessibility and search engines..."
              maxLength={512}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "10px",
                border: isOverLimit ? "1px solid #ef4444" : "1px solid #cbd5e1",
                fontSize: "13px",
                color: "#1e293b",
                outline: "none",
                fontFamily: "inherit",
                resize: "vertical",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Character count & guidelines */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "11px", color: "#64748b" }}>
            <span>Recommended: 25–125 characters for best SEO</span>
            <span style={{ fontWeight: 700, color: isOverLimit ? "#dc2626" : charCount >= 25 && charCount <= 125 ? "#059669" : "#64748b" }}>
              {charCount} / 512 characters
            </span>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            background: "#ffffff",
            borderRadius: "0 0 20px 20px",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            style={{
              background: "#f1f5f9",
              color: "#334155",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              padding: "9px 18px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: isSaving ? "not-allowed" : "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || isOverLimit}
            style={{
              background: "#047857",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              padding: "9px 20px",
              fontSize: "13px",
              fontWeight: 800,
              cursor: isSaving || isOverLimit ? "not-allowed" : "pointer",
              boxShadow: "0 2px 4px rgba(4, 120, 87, 0.2)",
            }}
          >
            {isSaving ? "Updating Shopify..." : "Save Alt Text"}
          </button>
        </div>
      </div>
    </div>
  );
};
