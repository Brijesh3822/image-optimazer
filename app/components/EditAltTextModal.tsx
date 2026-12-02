import React, { useState, useEffect } from "react";
import type { ShopifyFile } from "./ShopifyFilesGrid";
import { Modal } from "./ui/Modal";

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
      setIsSaving(false);
    }
  }, [file, isOpen]);

  if (!file) return null;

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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      preventClose={isSaving}
      maxWidth="560px"
      headerVariant="dark"
      eyebrow="SEO Accessibility"
      title="Edit Image Alt Text"
      bodyBackground="#f8fafc"
      primaryAction={{
        label: "Save Alt Text",
        loading: isSaving,
        loadingText: "Updating Shopify...",
        disabled: isOverLimit,
        onClick: handleSave,
        variant: "primary",
      }}
      secondaryAction={{
        label: "Cancel",
        onClick: onClose,
        disabled: isSaving,
      }}
    >
      {error && (
        <div
          role="alert"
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
          {error}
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
              width: "68px",
              height: "68px",
              objectFit: "cover",
              borderRadius: "10px",
              border: "1px solid #e2e8f0",
              background: "#f8fafc",
              flexShrink: 0,
            }}
          />
        ) : (
          <div
            style={{
              width: "68px",
              height: "68px",
              borderRadius: "10px",
              background: "#e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 700,
              color: "#64748b",
              flexShrink: 0,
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
            Current Alt:{" "}
            {file.alt ? `"${file.alt}"` : <span style={{ fontStyle: "italic" }}>No alt text</span>}
          </div>
        </div>
      </div>

      {/* Alt Text Input */}
      <div style={{ marginBottom: "6px" }}>
        <label
          htmlFor="edit-alt-text-input"
          style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#334155", marginBottom: "6px" }}
        >
          Alt Text
        </label>
        <textarea
          id="edit-alt-text-input"
          rows={3}
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Enter descriptive, SEO-friendly alt text for screen readers and search engines..."
          maxLength={512}
          style={{
            width: "100%",
            padding: "10px 12px",
            borderRadius: "10px",
            border: isOverLimit ? "1px solid #ef4444" : "1px solid #cbd5e1",
            fontSize: "13px",
            color: "#1e293b",
            fontFamily: "inherit",
            resize: "vertical",
            boxSizing: "border-box",
            background: "#ffffff",
          }}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", fontSize: "11px", color: "#64748b" }}>
        <span>Recommended: 25–125 characters for best SEO</span>
        <span
          style={{
            fontWeight: 700,
            color: isOverLimit ? "#dc2626" : charCount >= 25 && charCount <= 125 ? "#15803d" : "#64748b",
          }}
        >
          {charCount} / 512 characters
        </span>
      </div>
    </Modal>
  );
};
