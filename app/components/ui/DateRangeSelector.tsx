import React, { useState } from "react";
import type { DateRangePreset } from "../../services/analytics.server";
import { SelectDropdown, type DropdownOption } from "./SelectDropdown";
import { Clock } from "./Icons";
import { Button } from "./Button";
import { Modal } from "./Modal";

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
      <Modal
        isOpen={isCustomModalOpen}
        onClose={() => setIsCustomModalOpen(false)}
        title="Select Custom Date Range"
        description="Specify the start and end dates to filter store analytics data."
        maxWidth="400px"
      >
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

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "6px" }}>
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
      </Modal>
    </div>
  );
};
