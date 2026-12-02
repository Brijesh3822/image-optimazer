import React from "react";
import { Sparkles, Zap, ShieldCheck, CircleHelp } from "./ui/Icons";
import { Modal } from "./ui/Modal";

export interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="540px"
      title={
        <span style={{ display: "inline-flex", alignItems: "center", gap: "10px" }}>
          <span
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "10px",
              background: "#eef2ff",
              color: "#4f46e5",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <CircleHelp size={18} />
          </span>
          <span>Help &amp; Documentation</span>
        </span>
      }
      description="Quick tips to optimize your Shopify storefront images safely."
      primaryAction={{
        label: "Got it, thanks",
        onClick: onClose,
        variant: "primary",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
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
            Enable &quot;Automatic Optimization&quot; in Settings on Pro or Growth plans. Newly uploaded product images are queued automatically for background processing.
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
            <Sparkles size={15} color="#10b981" />
            <span>Next-Gen WebP &amp; AVIF Formats</span>
          </div>
          <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.5 }}>
            Convert heavy PNG and JPEG files to WebP or AVIF to reduce page payload sizes, or choose Original format compression to preserve native extensions.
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
            <ShieldCheck size={15} color="#047857" />
            <span>Safe File Replacement Guard</span>
          </div>
          <div style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.5 }}>
            Originals are never overwritten with larger files. If a compressed output is not smaller than the source image, the optimizer skips replacement and keeps your original file.
          </div>
        </div>
      </div>
    </Modal>
  );
};
