import React from "react";
import { X, Sparkles, Zap, ShieldCheck, CircleHelp } from "./ui/Icons";

export interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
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
          background: "rgba(15, 23, 42, 0.5)",
          backdropFilter: "blur(4px)",
          animation: "fadeIn 0.2s ease-out",
        }}
      />

      {/* Modal Card */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "540px",
          background: "#ffffff",
          borderRadius: "20px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 20px 40px -8px rgba(15, 23, 42, 0.2)",
          padding: "24px 28px",
          zIndex: 201,
          animation: "slideDown 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "18px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "#eef2ff",
                color: "#4f46e5",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CircleHelp size={20} />
            </div>
            <div>
              <div style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a" }}>
                Help & Documentation
              </div>
              <div style={{ fontSize: "12px", color: "#64748b" }}>
                Quick tips to optimize your Shopify storefront
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#f1f5f9",
              border: "none",
              borderRadius: "8px",
              padding: "6px",
              cursor: "pointer",
              color: "#64748b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
          <div
            style={{
              padding: "12px 14px",
              borderRadius: "12px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "13px", color: "#0f172a", marginBottom: "4px" }}>
              <Zap size={15} color="#4f46e5" />
              <span>Automatic Background Optimization</span>
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.5 }}>
              Enable &quot;Auto-Optimize&quot; in Settings. Newly uploaded product and store images will be compressed automatically.
            </div>
          </div>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: "12px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "13px", color: "#0f172a", marginBottom: "4px" }}>
              <Sparkles size={15} color="#059669" />
              <span>Next-Gen WebP & AVIF Formats</span>
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.5 }}>
              Convert heavy PNG and JPEG images to WebP or AVIF to save up to 70% in file weight with zero noticeable quality degradation.
            </div>
          </div>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: "12px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "13px", color: "#0f172a", marginBottom: "4px" }}>
              <ShieldCheck size={15} color="#d97706" />
              <span>Safe File Replacement</span>
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.5 }}>
              All original files are safely handled. If an optimized version exceeds the original size, the optimizer automatically retains the smaller file.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "#4f46e5",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "9px 20px",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Got it, thanks
          </button>
        </div>
      </div>
    </div>
  );
};
