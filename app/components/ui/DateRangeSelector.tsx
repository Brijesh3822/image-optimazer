import React, { useState } from "react";
import type { DateRangePreset } from "../../services/analytics.server";
import { SelectDropdown, type DropdownOption } from "./SelectDropdown";
import { Clock } from "./Icons";
import { Button } from "./Button";

export interface DateRangeSelectorProps {
  selectedRange: DateRangePreset;
  onRangeChange: (preset: DateRangePreset, from?: string, to?: string) => void;
  loading?: boolean;
  size?: "sm" | "md";
}

const PRESET_OPTIONS: DropdownOption[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
  { value: "month", label: "This Month" },
  { value: "all", label: "All Time" },
  { value: "custom", label: "Custom Range..." },
];

export const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({
  selectedRange,
  onRangeChange,
  loading = false,
  size = "sm",
}) => {
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const handleDropdownChange = (val: string) => {
    if (val === "custom") {
      setIsCustomModalOpen(true);
    } else {
      onRangeChange(val as DateRangePreset);
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFrom) return;
    onRangeChange("custom", customFrom, customTo || customFrom);
    setIsCustomModalOpen(false);
  };

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
      <SelectDropdown
        options={PRESET_OPTIONS}
        value={selectedRange}
        onChange={handleDropdownChange}
        disabled={loading}
        size={size}
        icon={<Clock size={14} />}
        minWidth={size === "sm" ? "140px" : "165px"}
      />

      {/* Custom Date Range Modal Dialog */}
      {isCustomModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.4)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "16px",
          }}
        >
          <div
            className="animate-dropdown"
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              padding: "24px",
              maxWidth: "400px",
              width: "100%",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
              border: "1px solid #e2e8f0",
            }}
          >
            <div style={{ fontSize: "16px", fontWeight: 800, color: "#0f172a", marginBottom: "4px" }}>
              Select Custom Date Range
            </div>
            <p style={{ fontSize: "12px", color: "#64748b", marginBottom: "18px" }}>
              Specify the start and end dates to filter store analytics data.
            </p>

            <form onSubmit={handleApplyCustom} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label htmlFor="date-range-from" style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                  Start Date (From)
                </label>
                <input
                  id="date-range-from"
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              <div>
                <label htmlFor="date-range-to" style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                  End Date (To)
                </label>
                <input
                  id="date-range-to"
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    fontSize: "13px",
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px" }}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsCustomModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={!customFrom}
                >
                  Apply Range
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
