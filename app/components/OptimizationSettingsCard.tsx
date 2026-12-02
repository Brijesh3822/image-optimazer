import React, { useEffect, useMemo, useState } from "react";
import type { OptimizationSettings } from "../services/settings.server";
import type { PlanTierType } from "../types/billing";
import { Button } from "./ui/Button";
import {
  Sliders,
  Sparkles,
  Zap,
  ShieldCheck,
  RotateCcw,
  Check,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  Gauge,
  FileCode,
} from "./ui/Icons";

const DEFAULT_SETTINGS: OptimizationSettings = {
  outputFormat: "webp",
  quality: 80,
  skipLargerFiles: true,
  preserveDimensions: true,
  maxWidth: null,
  autoOptimize: false,
};

interface OptimizationSettingsCardProps {
  settings: OptimizationSettings;
  onChange: (newSettings: OptimizationSettings) => void;
  plan?: PlanTierType;
  onNavigateBilling?: () => void;
}

interface PresetOption {
  id: string;
  name: string;
  description: string;
  format: "webp" | "avif" | "original";
  quality: number;
  preserveDimensions: boolean;
  badge: string;
  icon: React.FC<{ size?: number | string; className?: string; color?: string }>;
}

const PRESETS: PresetOption[] = [
  {
    id: "balanced",
    name: "Balanced",
    description: "Optimal balance between small file size and crisp visual fidelity.",
    format: "webp",
    quality: 80,
    preserveDimensions: true,
    badge: "Recommended",
    icon: Sparkles,
  },
  {
    id: "performance",
    name: "Performance",
    description: "Aggressive WebP compression for lightning fast store speed.",
    format: "webp",
    quality: 75,
    preserveDimensions: true,
    badge: "Fastest WebP",
    icon: Zap,
  },
  {
    id: "max_compression",
    name: "Maximum Compression",
    description: "Next-gen AVIF compression for highest byte reduction.",
    format: "avif",
    quality: 70,
    preserveDimensions: true,
    badge: "Next-Gen AVIF",
    icon: Gauge,
  },
  {
    id: "original",
    name: "Original Format",
    description: "Optimizes images while keeping native JPEG, PNG, or WebP format.",
    format: "original",
    quality: 85,
    preserveDimensions: true,
    badge: "Native Format",
    icon: FileCode,
  },
];

export const OptimizationSettingsCard: React.FC<OptimizationSettingsCardProps> = ({
  settings,
  onChange,
  plan,
  onNavigateBilling,
}) => {
  const isFreePlan = plan === "FREE";
  const [localSettings, setLocalSettings] = useState<OptimizationSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  // Determine which preset matches current settings (if any)
  const currentPresetId = useMemo(() => {
    const match = PRESETS.find(
      (p) =>
        p.format === localSettings.outputFormat &&
        p.quality === localSettings.quality &&
        p.preserveDimensions === localSettings.preserveDimensions
    );
    return match ? match.id : "custom";
  }, [localSettings]);

  const handleApplyPreset = (preset: PresetOption) => {
    setLocalSettings((prev) => ({
      ...prev,
      outputFormat: preset.format,
      quality: preset.quality,
      preserveDimensions: preset.preserveDimensions,
    }));
  };

  const handleResetDefaults = () => {
    setLocalSettings(DEFAULT_SETTINGS);
    handleSave(DEFAULT_SETTINGS);
  };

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

      if (response.ok && data.success && data.settings) {
        onChange(data.settings);
        setLocalSettings(data.settings);
        setMessage({ type: "success", text: "Settings saved successfully." });
      } else {
        setLocalSettings(settings);
        setMessage({ type: "error", text: data.error || "Unable to save settings." });
      }
    } catch (err: unknown) {
      setLocalSettings(settings);
      const errorMsg = err instanceof Error ? err.message : "Unable to save settings.";
      setMessage({ type: "error", text: errorMsg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
        maxWidth: "960px",
        width: "100%",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "24px" }}>
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "10px",
            background: "#eef2ff",
            color: "#4f46e5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Sliders size={20} />
        </div>
        <div>
          <div style={{ fontSize: "18px", fontWeight: 800, color: "#0f172a" }}>
            Optimization Settings
          </div>
          <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>
            Configure compression quality, target formats, dimension preservation, and automatic store webhooks.
          </div>
        </div>
      </div>

      {/* Message Toast */}
      {message && (
        <div
          role="alert"
          style={{
            marginBottom: "20px",
            padding: "12px 16px",
            borderRadius: "10px",
            fontSize: "13px",
            fontWeight: 600,
            background: message.type === "success" ? "#f0fdf4" : "#fef2f2",
            border: message.type === "success" ? "1px solid #bbf7d0" : "1px solid #fecaca",
            color: message.type === "success" ? "#15803d" : "#991b1b",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {message.type === "success" ? (
              <CheckCircle2 size={16} color="#15803d" />
            ) : (
              <AlertCircle size={16} color="#991b1b" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setMessage(null)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "inherit",
              display: "flex",
              alignItems: "center",
              padding: "2px",
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        {/* Section 1: Optimization Presets */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px" }}>
            <Sparkles size={16} color="#4f46e5" />
            <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
              Optimization Presets
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
            {PRESETS.map((p) => {
              const isSelected = currentPresetId === p.id;
              const IconComponent = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleApplyPreset(p)}
                  style={{
                    border: isSelected ? "2px solid #4f46e5" : "1px solid #e2e8f0",
                    background: isSelected ? "#eef2ff" : "#ffffff",
                    borderRadius: "12px",
                    padding: "14px",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    textAlign: "left",
                    boxShadow: isSelected ? "0 2px 8px rgba(79, 70, 229, 0.14)" : "none",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <IconComponent size={14} color={isSelected ? "#4f46e5" : "#64748b"} />
                        <span style={{ fontWeight: 800, fontSize: "13px", color: isSelected ? "#3730a3" : "#0f172a" }}>
                          {p.name}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          padding: "2px 6px",
                          borderRadius: "9999px",
                          background: isSelected ? "#c7d2fe" : "#f1f5f9",
                          color: isSelected ? "#312e81" : "#64748b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {p.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: "11px", color: "#64748b", lineHeight: 1.4 }}>
                      {p.description}
                    </div>
                  </div>

                  <div style={{ marginTop: "12px", fontSize: "11px", color: isSelected ? "#4338ca" : "#475569", fontWeight: 700 }}>
                    {p.format.toUpperCase()} • {p.quality}% Quality
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Output Format Selector */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px" }}>
            <Layers size={16} color="#4f46e5" />
            <span style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
              Output Image Format
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
            {[
              { id: "webp", label: "WEBP", desc: "Universal web performance & compression standard" },
              { id: "avif", label: "AVIF", desc: "Next-gen compression for Pro & Growth plans" },
              { id: "original", label: "Original", desc: "Keep native JPEG/PNG/WebP format while optimizing" },
            ].map((fmt) => {
              const isSelected = localSettings.outputFormat === fmt.id;
              const isAvifLocked = fmt.id === "avif" && isFreePlan;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isAvifLocked}
                  onClick={() => {
                    if (isAvifLocked) return;
                    setLocalSettings({
                      ...localSettings,
                      outputFormat: fmt.id as "webp" | "avif" | "original",
                    });
                  }}
                  style={{
                    border: isSelected ? "2px solid #4f46e5" : "1px solid #e2e8f0",
                    background: isAvifLocked ? "#f8fafc" : isSelected ? "#eef2ff" : "#ffffff",
                    borderRadius: "10px",
                    padding: "12px 14px",
                    cursor: isAvifLocked ? "not-allowed" : "pointer",
                    opacity: isAvifLocked ? 0.78 : 1,
                    textAlign: "left",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
                    <span style={{ fontWeight: 800, fontSize: "14px", color: isSelected ? "#3730a3" : "#0f172a" }}>
                      {fmt.label}
                    </span>
                    {isAvifLocked ? (
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 800,
                          padding: "2px 7px",
                          borderRadius: "999px",
                          background: "#eef2ff",
                          color: "#4338ca",
                        }}
                      >
                        Pro &amp; Growth
                      </span>
                    ) : (
                      isSelected && <Check size={14} color="#4f46e5" />
                    )}
                  </div>
                  <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px", lineHeight: 1.35 }}>
                    {fmt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: Compression Quality Slider */}
        <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px 18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Gauge size={16} color="#4f46e5" />
              <div>
                <label htmlFor="compression-quality-input" style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
                  Compression Quality
                </label>
                <div style={{ fontSize: "11px", color: "#64748b" }}>
                  Higher value = better visual quality; lower value = smaller file size
                </div>
              </div>
            </div>
            <span
              style={{
                background: "#4f46e5",
                color: "#ffffff",
                padding: "3px 10px",
                borderRadius: "6px",
                fontSize: "13px",
                fontWeight: 800,
              }}
            >
              {localSettings.quality}%
            </span>
          </div>
          <input
            id="compression-quality-input"
            type="range"
            min="1"
            max="100"
            step="1"
            value={localSettings.quality}
            onChange={(e) => setLocalSettings({ ...localSettings, quality: Number(e.target.value) })}
            style={{
              width: "100%",
              accentColor: "#4f46e5",
              cursor: "pointer",
              marginTop: "6px",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#94a3b8", marginTop: "4px" }}>
            <span>1% (Aggressive)</span>
            <span>80% (Balanced default)</span>
            <span>100% (Maximum fidelity)</span>
          </div>
        </div>

        {/* Section 4: Preserve Dimensions Toggle */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            padding: "16px 18px",
            background: "#ffffff",
            borderRadius: "12px",
            border: "1px solid #e2e8f0",
          }}
        >
          <div>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a" }}>
              Preserve Original Dimensions
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
              Keep original width and height pixels intact without downscaling.
            </div>
          </div>
          <label style={{ position: "relative", display: "inline-block", width: "44px", height: "24px", flexShrink: 0 }}>
            <span className="sr-only">
              Preserve Original Dimensions
            </span>
            <input
              type="checkbox"
              aria-label="Preserve Original Dimensions"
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
                backgroundColor: localSettings.preserveDimensions ? "#4f46e5" : "#cbd5e1",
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
                  left: localSettings.preserveDimensions ? "23px" : "3px",
                  bottom: "3px",
                  backgroundColor: "white",
                  borderRadius: "50%",
                  transition: "0.2s",
                }}
              />
            </span>
          </label>
        </div>

        {!localSettings.preserveDimensions && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              padding: "14px 18px",
              background: "#f8fafc",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
            }}
          >
            <div>
              <label
                htmlFor="max-width-input"
                style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", display: "block" }}
              >
                Maximum Image Width (px)
              </label>
              <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                Images wider than this limit are scaled down proportionally (100–10000 px, default 2048 px if blank).
              </div>
            </div>
            <input
              id="max-width-input"
              type="number"
              min={100}
              max={10000}
              step={10}
              placeholder="2048"
              value={localSettings.maxWidth ?? ""}
              onChange={(e) => {
                const raw = e.target.value.trim();
                const parsed = raw ? Number(raw) : NaN;
                setLocalSettings({
                  ...localSettings,
                  maxWidth: Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : null,
                });
              }}
              style={{
                width: "110px",
                padding: "7px 10px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "13px",
                fontWeight: 700,
                color: "#0f172a",
                background: "#ffffff",
              }}
            />
          </div>
        )}

        {/* Section 5: Automatic Optimization (Webhooks) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            padding: "16px 18px",
            background: localSettings.autoOptimize ? "#eef2ff" : "#ffffff",
            borderRadius: "12px",
            border: localSettings.autoOptimize ? "1px solid #c7d2fe" : "1px solid #e2e8f0",
            transition: "all 0.15s ease",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <div style={{ fontSize: "14px", fontWeight: 700, color: localSettings.autoOptimize ? "#3730a3" : "#0f172a" }}>
                Automatic Optimization
              </div>
              {isFreePlan ? (
                <span
                  style={{
                    background: "#eef2ff",
                    color: "#4338ca",
                    padding: "2px 8px",
                    borderRadius: "9999px",
                    fontSize: "10px",
                    fontWeight: 800,
                  }}
                >
                  PRO &amp; GROWTH
                </span>
              ) : (
                <span
                  style={{
                    background: localSettings.autoOptimize ? "#c7d2fe" : "#f1f5f9",
                    color: localSettings.autoOptimize ? "#312e81" : "#64748b",
                    padding: "2px 8px",
                    borderRadius: "9999px",
                    fontSize: "10px",
                    fontWeight: 800,
                  }}
                >
                  {localSettings.autoOptimize ? "ACTIVE" : "DISABLED"}
                </span>
              )}
            </div>
            <div style={{ fontSize: "12px", color: localSettings.autoOptimize ? "#4338ca" : "#64748b", marginTop: "2px" }}>
              Automatically optimize newly uploaded store product images in the background via webhooks.
              {isFreePlan && onNavigateBilling && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={onNavigateBilling}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "#4f46e5",
                      fontWeight: 700,
                      textDecoration: "underline",
                      cursor: "pointer",
                      fontSize: "12px",
                    }}
                  >
                    Upgrade plan
                  </button>
                </>
              )}
            </div>
          </div>
          <label style={{ position: "relative", display: "inline-block", width: "44px", height: "24px", flexShrink: 0, opacity: isFreePlan ? 0.55 : 1 }}>
            <span className="sr-only">
              Automatic Optimization
            </span>
            <input
              type="checkbox"
              aria-label="Automatic Optimization"
              disabled={isFreePlan}
              checked={isFreePlan ? false : localSettings.autoOptimize}
              onChange={(e) => {
                if (isFreePlan) return;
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
                backgroundColor: localSettings.autoOptimize ? "#4f46e5" : "#cbd5e1",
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
                  left: localSettings.autoOptimize ? "23px" : "3px",
                  bottom: "3px",
                  backgroundColor: "white",
                  borderRadius: "50%",
                  transition: "0.2s",
                }}
              />
            </span>
          </label>
        </div>

        {/* Section 6: Safety Skip Larger Files Protection */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "14px 18px",
            background: "#f0fdf4",
            borderRadius: "12px",
            border: "1px solid #bbf7d0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <ShieldCheck size={20} color="#047857" />
            <div>
              <div style={{ fontSize: "13px", fontWeight: 700, color: "#166534" }}>
                Safety Guard: Skip Larger Files (Always Active)
              </div>
              <div style={{ fontSize: "11px", color: "#15803d", marginTop: "2px" }}>
                Never replaces an image in Shopify if compression results in a larger file size.
              </div>
            </div>
          </div>
          <span
            style={{
              background: "#dcfce7",
              color: "#15803d",
              padding: "3px 8px",
              borderRadius: "9999px",
              fontSize: "10px",
              fontWeight: 800,
            }}
          >
            PROTECTED
          </span>
        </div>

        {/* Footer Actions */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "8px" }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleResetDefaults}
            icon={<RotateCcw size={14} />}
          >
            Reset Defaults
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => handleSave()}
            loading={saving}
            loadingText="Saving..."
            icon={<Check size={16} />}
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
};
