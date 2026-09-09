import React, { useState } from "react";
import type { OptimizationSettings } from "../services/settings.server";

interface OptimizationSettingsCardProps {
  settings: OptimizationSettings;
  onChange: (newSettings: OptimizationSettings) => void;
}

export const OptimizationSettingsCard: React.FC<OptimizationSettingsCardProps> = ({
  settings,
  onChange,
}) => {
  const [localSettings, setLocalSettings] = useState<OptimizationSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async (settingsOverride?: OptimizationSettings) => {
    const toSave = settingsOverride || localSettings;
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toSave),
      });

      const data = await response.json();

      if (data.success && data.settings) {
        onChange(data.settings);
        setLocalSettings(data.settings);
        setMessage({ type: "success", text: "✓ Settings saved successfully" });
      } else {
        setMessage({ type: "error", text: data.error || "Unable to save settings." });
      }
    } catch (err: any) {
      setMessage({ type: "error", text: err?.message || "Unable to save settings." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.03)",
        maxWidth: "720px",
      }}
    >
      <div style={{ marginBottom: "20px" }}>
        <div style={{ fontSize: "18px", fontWeight: 800, color: "#111827" }}>
          Optimization Settings
        </div>
        <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>
          Configure image compression, format conversion, and dimension rules applied across your store.
        </div>
      </div>

      {message && (
        <div
          style={{
            marginBottom: "20px",
            padding: "12px 16px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 700,
            background: message.type === "success" ? "#f0fdf4" : "#fef2f2",
            border: message.type === "success" ? "1px solid #bbf7d0" : "1px solid #fecaca",
            color: message.type === "success" ? "#15803d" : "#991b1b",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span>{message.text}</span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", fontSize: "14px" }}
          >
            ✕
          </button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
        {/* Output Format */}
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: 700, color: "#374151", marginBottom: "8px" }}>
            Output Format
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "10px" }}>
            {[
              { id: "webp", label: "WEBP", desc: "Best web balance (Recommended)" },
              { id: "avif", label: "AVIF", desc: "Next-gen maximum compression" },
              { id: "original", label: "Original", desc: "Preserve original file format" },
            ].map((fmt) => {
              const isSelected = localSettings.outputFormat === fmt.id;
              return (
                <div
                  key={fmt.id}
                  onClick={() => setLocalSettings({ ...localSettings, outputFormat: fmt.id as any })}
                  style={{
                    border: isSelected ? "2px solid #047857" : "1px solid #d1d5db",
                    background: isSelected ? "#f0fdf4" : "#ffffff",
                    borderRadius: "10px",
                    padding: "14px",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: "15px", color: isSelected ? "#047857" : "#111827" }}>
                    {fmt.label}
                  </div>
                  <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>
                    {fmt.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quality Slider (1 - 100) */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
            <label style={{ fontSize: "13px", fontWeight: 700, color: "#374151" }}>
              Compression Quality
            </label>
            <span
              style={{
                background: "#f3f4f6",
                color: "#1f2937",
                padding: "3px 10px",
                borderRadius: "6px",
                fontSize: "14px",
                fontWeight: 800,
              }}
            >
              {localSettings.quality}%
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            step="1"
            value={localSettings.quality}
            onChange={(e) => setLocalSettings({ ...localSettings, quality: Number(e.target.value) })}
            style={{
              width: "100%",
              accentColor: "#047857",
              cursor: "pointer",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#9ca3af", marginTop: "4px" }}>
            <span>1% (Aggressive)</span>
            <span>80% (Default)</span>
            <span>100% (Maximum fidelity)</span>
          </div>
        </div>

        {/* Preserve Dimensions */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 18px",
            background: "#f9fafb",
            borderRadius: "12px",
            border: "1px solid #e5e7eb",
          }}
        >
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>
              Preserve Dimensions
            </div>
            <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>
              Keep original width and height dimensions without downscaling.
            </div>
          </div>
          <label style={{ position: "relative", display: "inline-block", width: "46px", height: "24px" }}>
            <input
              type="checkbox"
              checked={localSettings.preserveDimensions}
              onChange={(e) => setLocalSettings({ ...localSettings, preserveDimensions: e.target.checked })}
              style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span
              style={{
                position: "absolute",
                cursor: "pointer",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: localSettings.preserveDimensions ? "#047857" : "#cbd5e1",
                borderRadius: "24px",
                transition: "0.2s",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  content: "",
                  height: "18px",
                  width: "18px",
                  left: localSettings.preserveDimensions ? "24px" : "3px",
                  bottom: "3px",
                  backgroundColor: "white",
                  borderRadius: "50%",
                  transition: "0.2s",
                }}
              />
            </span>
          </label>
        </div>

        {/* Automatic Optimization (Webhooks) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 18px",
            background: localSettings.autoOptimize ? "#f0fdf4" : "#f9fafb",
            borderRadius: "12px",
            border: localSettings.autoOptimize ? "1px solid #bbf7d0" : "1px solid #e5e7eb",
            transition: "all 0.15s ease",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ fontSize: "14px", fontWeight: 700, color: localSettings.autoOptimize ? "#166534" : "#111827" }}>
                Automatic Optimization
              </div>
              <span
                style={{
                  background: localSettings.autoOptimize ? "#dcfce7" : "#f1f5f9",
                  color: localSettings.autoOptimize ? "#15803d" : "#64748b",
                  padding: "2px 8px",
                  borderRadius: "999px",
                  fontSize: "10px",
                  fontWeight: 800,
                }}
              >
                {localSettings.autoOptimize ? "ENABLED" : "DISABLED"}
              </span>
            </div>
            <div style={{ fontSize: "12px", color: localSettings.autoOptimize ? "#15803d" : "#6b7280", marginTop: "2px" }}>
              Automatically optimize new product images when they are added to your Shopify store.
            </div>
          </div>
          <label style={{ position: "relative", display: "inline-block", width: "46px", height: "24px" }}>
            <input
              type="checkbox"
              checked={localSettings.autoOptimize}
              onChange={(e) => {
                const next = { ...localSettings, autoOptimize: e.target.checked };
                setLocalSettings(next);
                handleSave(next);
              }}
              style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span
              style={{
                position: "absolute",
                cursor: "pointer",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: localSettings.autoOptimize ? "#047857" : "#cbd5e1",
                borderRadius: "24px",
                transition: "0.2s",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  content: "",
                  height: "18px",
                  width: "18px",
                  left: localSettings.autoOptimize ? "24px" : "3px",
                  bottom: "3px",
                  backgroundColor: "white",
                  borderRadius: "50%",
                  transition: "0.2s",
                }}
              />
            </span>
          </label>
        </div>

        {/* Skip Larger Files Protection */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 18px",
            background: "#f0fdf4",
            borderRadius: "12px",
            border: "1px solid #bbf7d0",
          }}
        >
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#166534" }}>
              ✓ Skip Larger Files Protection (Always Active)
            </div>
            <div style={{ fontSize: "12px", color: "#15803d", marginTop: "2px" }}>
              Guarantees the app will never update a Shopify file if the compressed result is larger than the original.
            </div>
          </div>
          <span
            style={{
              background: "#dcfce7",
              color: "#15803d",
              padding: "4px 10px",
              borderRadius: "999px",
              fontSize: "11px",
              fontWeight: 800,
            }}
          >
            ACTIVE
          </span>
        </div>

        {/* Save Settings Button */}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "10px" }}>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            style={{
              background: "#047857",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "11px 24px",
              fontSize: "14px",
              fontWeight: 800,
              cursor: saving ? "not-allowed" : "pointer",
              boxShadow: "0 4px 6px -1px rgba(4, 120, 87, 0.2)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
