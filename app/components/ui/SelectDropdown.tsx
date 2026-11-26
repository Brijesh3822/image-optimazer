import React, { useState, useRef, useEffect, useId, useCallback } from "react";
import { ChevronDown, Check } from "./Icons";

export interface DropdownOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
  description?: string;
}

export interface SelectDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  icon?: React.ReactNode;
  size?: "sm" | "md";
  align?: "left" | "right";
  disabled?: boolean;
  minWidth?: string;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  customTrigger?: (isOpen: boolean, selectedOption?: DropdownOption) => React.ReactNode;
}

export const SelectDropdown: React.FC<SelectDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select...",
  label,
  icon,
  size = "md",
  align = "left",
  disabled = false,
  minWidth,
  className = "",
  header,
  footer,
  customTrigger,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const [effectiveAlign, setEffectiveAlign] = useState<"left" | "right">(align);
  const [openDirection, setOpenDirection] = useState<"down" | "up">("down");

  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  // Smart Collision Detection & Positioning (Horizontal & Vertical)
  const calculatePosition = useCallback(() => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // 1. Horizontal collision detection
    const estimatedWidth = Math.max(rect.width, 220);
    if (align === "left" && rect.left + estimatedWidth > viewportWidth - 12) {
      setEffectiveAlign("right");
    } else if (align === "right" && rect.right - estimatedWidth < 12) {
      setEffectiveAlign("left");
    } else {
      setEffectiveAlign(align);
    }

    // 2. Vertical collision detection
    const estimatedHeight = Math.min(options.length * 40 + 70, 270);
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    if (spaceBelow < estimatedHeight && spaceAbove > spaceBelow) {
      setOpenDirection("up");
    } else {
      setOpenDirection("down");
    }
  }, [align, options.length]);

  // Handle position recalculation when opening or on resize/scroll
  useEffect(() => {
    if (!isOpen) return;

    calculatePosition();

    const handleResizeOrScroll = () => {
      calculatePosition();
    };

    window.addEventListener("resize", handleResizeOrScroll);
    window.addEventListener("scroll", handleResizeOrScroll, true);

    return () => {
      window.removeEventListener("resize", handleResizeOrScroll);
      window.removeEventListener("scroll", handleResizeOrScroll, true);
    };
  }, [isOpen, calculatePosition]);

  // Close dropdown on click outside & Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside, { passive: true });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Scroll focused or selected option into view when opened
  useEffect(() => {
    if (isOpen && listRef.current) {
      const selectedIdx = options.findIndex((opt) => opt.value === value);
      const targetIdx = focusedIndex >= 0 ? focusedIndex : selectedIdx;
      if (targetIdx >= 0) {
        setFocusedIndex(targetIdx);
        const items = listRef.current.querySelectorAll('li[role="option"]');
        if (items[targetIdx]) {
          (items[targetIdx] as HTMLElement).scrollIntoView({ block: "nearest" });
        }
      }
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle keyboard navigation in list
  const handleTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen(true);
      const idx = options.findIndex((opt) => opt.value === value);
      setFocusedIndex(idx >= 0 ? idx : 0);
    }
  };

  const handleListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < options.length) {
        onChange(options[focusedIndex].value);
        setIsOpen(false);
      }
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${className}`}
      style={{
        position: "relative",
        display: "inline-block",
        minWidth: minWidth || (size === "sm" ? "120px" : "150px"),
        zIndex: isOpen ? 60 : "auto",
        boxSizing: "border-box",
      }}
    >
      {label && (
        <label
          id={`${id}-label`}
          style={{
            display: "block",
            fontSize: "11px",
            fontWeight: 700,
            color: "#64748b",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: "4px",
          }}
        >
          {label}
        </label>
      )}

      {customTrigger ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={(e) => {
            if (!disabled && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              setIsOpen(!isOpen);
            }
          }}
        >
          {customTrigger(isOpen, selectedOption)}
        </div>
      ) : (
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby={label ? `${id}-label` : undefined}
          disabled={disabled}
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={handleTriggerKeyDown}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
            padding: size === "sm" ? "6px 10px" : "8px 12px",
            fontSize: size === "sm" ? "12px" : "13px",
            fontWeight: 600,
            background: "#ffffff",
            color: selectedOption ? "#0f172a" : "#64748b",
            border: isOpen ? "1px solid #4f46e5" : "1px solid #cbd5e1",
            borderRadius: "10px",
            boxShadow: isOpen
              ? "0 0 0 3px rgba(79, 70, 229, 0.12), 0 1px 2px rgba(0, 0, 0, 0.04)"
              : "0 1px 2px rgba(0, 0, 0, 0.03)",
            cursor: disabled ? "not-allowed" : "pointer",
            opacity: disabled ? 0.6 : 1,
            transition: "all 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
            textAlign: "left",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "7px", overflow: "hidden", minWidth: 0 }}>
            {(selectedOption?.icon || icon) && (
              <span style={{ color: "#4f46e5", display: "inline-flex", flexShrink: 0 }}>
                {selectedOption?.icon || icon}
              </span>
            )}
            <span
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </div>

          <ChevronDown
            size={size === "sm" ? 14 : 16}
            color="#64748b"
            style={{
              flexShrink: 0,
              transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.18s ease",
            }}
          />
        </button>
      )}

      {/* Dropdown Menu Popup with Smart Alignment & Collision Protection */}
      {isOpen && (
        <div
          className={openDirection === "up" ? "animate-dropdown-up" : "animate-dropdown"}
          style={{
            position: "absolute",
            [openDirection === "up" ? "bottom" : "top"]: "calc(100% + 5px)",
            [effectiveAlign === "right" ? "right" : "left"]: 0,
            width: "max-content",
            minWidth: "100%",
            maxWidth: "min(340px, 92vw)",
            zIndex: 100,
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            boxShadow: "0 12px 28px -4px rgba(15, 23, 42, 0.12), 0 6px 10px -4px rgba(15, 23, 42, 0.05)",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {header && (
            <div style={{ padding: "8px 12px", borderBottom: "1px solid #f1f5f9" }}>
              {header}
            </div>
          )}

          <ul
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            onKeyDown={handleListKeyDown}
            style={{
              listStyle: "none",
              margin: 0,
              padding: "4px",
              maxHeight: "260px",
              overflowY: "auto",
              overscrollBehavior: "contain",
            }}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              const isFocused = index === focusedIndex;

              return (
                <li
                  key={option.value}
                  role="option"
                  tabIndex={0}
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onChange(option.value);
                      setIsOpen(false);
                    }
                  }}
                  onMouseEnter={() => setFocusedIndex(index)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    padding: size === "sm" ? "7px 10px" : "8px 12px",
                    borderRadius: "8px",
                    fontSize: size === "sm" ? "12px" : "13px",
                    fontWeight: isSelected ? 700 : 500,
                    color: isSelected ? "#4338ca" : "#1e293b",
                    background: isSelected
                      ? "#eef2ff"
                      : isFocused
                      ? "#f8fafc"
                      : "transparent",
                    cursor: "pointer",
                    transition: "background-color 0.12s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                    {option.icon && (
                      <span style={{ color: isSelected ? "#4f46e5" : "#64748b", display: "inline-flex", flexShrink: 0 }}>
                        {option.icon}
                      </span>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {option.label}
                      </div>
                      {option.description && (
                        <div style={{ fontSize: "11px", color: "#64748b", fontWeight: 400, whiteSpace: "normal", maxWidth: "230px" }}>
                          {option.description}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
                    {option.badge && (
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          padding: "2px 7px",
                          borderRadius: "9999px",
                          background: isSelected ? "#c7d2fe" : "#f1f5f9",
                          color: isSelected ? "#312e81" : "#64748b",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {option.badge}
                      </span>
                    )}
                    {isSelected && <Check size={14} color="#4f46e5" />}
                  </div>
                </li>
              );
            })}
          </ul>

          {footer && (
            <div
              style={{
                padding: "8px 12px",
                borderTop: "1px solid #f1f5f9",
                background: "#f8fafc",
              }}
            >
              {footer}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
