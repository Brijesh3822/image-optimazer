import React, { useEffect, useRef, useState } from "react";
import {
  Menu,
  RefreshCw,
  Bell,
  CircleHelp,
  Store,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "../ui/Icons";
import { SelectDropdown, type DropdownOption } from "../ui/SelectDropdown";
import { Button } from "../ui/Button";

export interface HeaderProps {
  activeTabTitle: string;
  shopDomain: string;
  autoOptimize: boolean;
  onSync: () => void;
  syncing: boolean;
  onToggleMobileMenu: () => void;
  onOpenHelp?: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebarCollapse?: () => void;
  queueStats?: {
    pending?: number;
    processing?: number;
    failed?: number;
  };
  usagePercentage?: number;
  onNavigateTab?: (tab: "DASHBOARD" | "FILES" | "HISTORY" | "ANALYTICS" | "SETTINGS" | "BILLING") => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTabTitle,
  shopDomain,
  autoOptimize,
  onSync,
  syncing,
  onToggleMobileMenu,
  onOpenHelp,
  isSidebarCollapsed = false,
  onToggleSidebarCollapse,
  queueStats,
  usagePercentage = 0,
  onNavigateTab,
}) => {
  const [alertsOpen, setAlertsOpen] = useState(false);
  const alertsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!alertsOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAlertsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [alertsOpen]);

  const storeInitials = shopDomain
    ? shopDomain.replace(".myshopify.com", "").slice(0, 2).toUpperCase()
    : "SO";

  const storeDisplayName = shopDomain
    ? shopDomain.replace(".myshopify.com", "")
    : "My Store";

  const storeOptions: DropdownOption[] = [
    {
      value: shopDomain || "current",
      label: storeDisplayName,
      description: shopDomain || "Active store",
      icon: <Store size={14} />,
    },
  ];

  const activeJobs = (queueStats?.pending ?? 0) + (queueStats?.processing ?? 0);
  const failedJobs = queueStats?.failed ?? 0;
  const highUsage = usagePercentage >= 80;
  const hasAttention = activeJobs > 0 || failedJobs > 0 || highUsage;

  return (
    <header
      style={{
        height: "60px",
        background: "#ffffff",
        borderBottom: "1px solid #e2e8f0",
        position: "sticky",
        top: 0,
        zIndex: 30,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 16px",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.02)",
        gap: "10px",
        boxSizing: "border-box",
        width: "100%",
        maxWidth: "100%",
        overflow: "visible",
      }}
    >
      {/* Left: Sidebar Toggle & Breadcrumbs */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0, overflow: "hidden", flexShrink: 1 }}>
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined" && window.innerWidth < 1024) {
              onToggleMobileMenu();
            } else if (onToggleSidebarCollapse) {
              onToggleSidebarCollapse();
            }
          }}
          style={{
            background: isSidebarCollapsed ? "#eef2ff" : "#ffffff",
            border: `1px solid ${isSidebarCollapsed ? "#c7d2fe" : "#e2e8f0"}`,
            borderRadius: "8px",
            width: "34px",
            height: "34px",
            cursor: "pointer",
            color: isSidebarCollapsed ? "#4f46e5" : "#334155",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.15s ease",
            flexShrink: 0,
          }}
          title={isSidebarCollapsed ? "Open navigation menu" : "Collapse navigation menu"}
          aria-label={isSidebarCollapsed ? "Open navigation menu" : "Collapse navigation menu"}
        >
          <Menu size={17} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0, overflow: "hidden" }}>
          <span
            className="hidden xl:inline"
            style={{ fontSize: "12px", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}
          >
            Image Optimizer
          </span>
          <span
            className="hidden xl:inline"
            aria-hidden="true"
            style={{ fontSize: "12px", color: "#cbd5e1", whiteSpace: "nowrap" }}
          >
            /
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: "15px",
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.015em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {activeTabTitle}
          </h1>
        </div>
      </div>

      {/* Right: Store Selector, Auto-Optimize Pill, Sync, Help, Activity Popover, Avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
        <div className="hidden xl:block">
          <SelectDropdown
            options={storeOptions}
            value={shopDomain || "current"}
            onChange={() => {}}
            size="sm"
            align="right"
            minWidth="150px"
            footer={
              <a
                href={shopDomain ? `https://${shopDomain}/admin` : "#"}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "11px",
                  color: "#4f46e5",
                  fontWeight: 700,
                  textDecoration: "none",
                  padding: "2px 0",
                }}
              >
                <span>Open Shopify Admin</span>
                <ExternalLink size={12} />
              </a>
            }
          />
        </div>

        {/* Auto Optimize Status Pill */}
        <button
          type="button"
          onClick={() => onNavigateTab?.("SETTINGS")}
          className="hidden lg:inline-flex"
          title="Configure automatic optimization in Settings"
          style={{
            alignItems: "center",
            gap: "6px",
            padding: "5px 10px",
            borderRadius: "9999px",
            fontSize: "11px",
            fontWeight: 700,
            whiteSpace: "nowrap",
            flexShrink: 0,
            cursor: onNavigateTab ? "pointer" : "default",
            background: autoOptimize ? "#f0fdf4" : "#f8fafc",
            color: autoOptimize ? "#15803d" : "#475569",
            border: autoOptimize ? "1px solid #bbf7d0" : "1px solid #e2e8f0",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: autoOptimize ? "#16a34a" : "#94a3b8",
              flexShrink: 0,
            }}
          />
          <span>
            Auto-Optimize: <strong>{autoOptimize ? "ON" : "OFF"}</strong>
          </span>
        </button>

        {/* Sync Store Button */}
        <Button
          variant="primary"
          size="sm"
          onClick={onSync}
          disabled={syncing}
          loading={syncing}
          loadingText="Syncing..."
          icon={<RefreshCw size={13} />}
          aria-label="Sync Store"
          title="Sync store products and files from Shopify"
        >
          <span className="hidden sm:inline">Sync Store</span>
        </Button>

        {/* Help Button */}
        {onOpenHelp && (
          <button
            type="button"
            onClick={onOpenHelp}
            className="hidden md:flex"
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              width: "34px",
              height: "34px",
              cursor: "pointer",
              color: "#475569",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            title="Help & Documentation"
            aria-label="Help & Documentation"
          >
            <CircleHelp size={16} />
          </button>
        )}

        {/* Activity & Status Popover */}
        <div ref={alertsRef} style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setAlertsOpen((prev) => !prev)}
            aria-expanded={alertsOpen}
            aria-haspopup="dialog"
            aria-label="Queue and usage notifications"
            title="Queue and usage status"
            style={{
              background: alertsOpen ? "#eef2ff" : "#ffffff",
              border: `1px solid ${alertsOpen ? "#c7d2fe" : "#e2e8f0"}`,
              borderRadius: "8px",
              width: "34px",
              height: "34px",
              cursor: "pointer",
              color: alertsOpen ? "#4f46e5" : "#475569",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              flexShrink: 0,
            }}
          >
            <Bell size={16} />
            {hasAttention && (
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: "5px",
                  right: "5px",
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: failedJobs > 0 ? "#dc2626" : "#4f46e5",
                }}
              />
            )}
          </button>

          {alertsOpen && (
            <div
              role="dialog"
              aria-label="Store status notifications"
              className="animate-dropdown"
              style={{
                position: "absolute",
                right: 0,
                top: "calc(100% + 8px)",
                width: "280px",
                maxWidth: "calc(100vw - 24px)",
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                boxShadow: "0 12px 28px rgba(15, 23, 42, 0.14)",
                padding: "14px",
                zIndex: 60,
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ fontSize: "12px", fontWeight: 800, color: "#0f172a", display: "flex", justifyContent: "space-between" }}>
                <span>Store Status & Queue</span>
                <span style={{ color: "#64748b", fontWeight: 600 }}>{usagePercentage}% quota</span>
              </div>

              {activeJobs > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAlertsOpen(false);
                    onNavigateTab?.("DASHBOARD");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    background: "#eef2ff",
                    border: "1px solid #c7d2fe",
                    color: "#3730a3",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <Clock size={14} />
                  <span>{activeJobs} background optimization job(s) running</span>
                </button>
              )}

              {failedJobs > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setAlertsOpen(false);
                    onNavigateTab?.("HISTORY");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#991b1b",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <AlertCircle size={14} />
                  <span>{failedJobs} job(s) failed — review History</span>
                </button>
              )}

              {highUsage && (
                <button
                  type="button"
                  onClick={() => {
                    setAlertsOpen(false);
                    onNavigateTab?.("BILLING");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    background: "#fffbeb",
                    border: "1px solid #fde68a",
                    color: "#92400e",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <AlertCircle size={14} />
                  <span>Monthly quota at {usagePercentage}%</span>
                </button>
              )}

              {!hasAttention && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    color: "#15803d",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={14} />
                  <span>All systems idle. No pending alerts.</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Store Initials Avatar */}
        <div
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "8px",
            background: "linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)",
            color: "#3730a3",
            fontWeight: 800,
            fontSize: "12px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid #c7d2fe",
            flexShrink: 0,
            letterSpacing: "0.02em",
          }}
          title={shopDomain}
          aria-label={shopDomain ? `Store ${shopDomain}` : "Store"}
        >
          {storeInitials}
        </div>
      </div>
    </header>
  );
};
