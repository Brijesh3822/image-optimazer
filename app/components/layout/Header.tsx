import React from "react";
import {
  Menu,
  RefreshCw,
  Sparkles,
  User,
  Bell,
  CircleHelp,
  Store,
  ExternalLink,
} from "../ui/Icons";
import { SelectDropdown, type DropdownOption } from "../ui/SelectDropdown";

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
}) => {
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
        padding: "0 14px",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.02)",
        gap: "10px",
        boxSizing: "border-box",
        width: "100%",
        maxWidth: "100%",
        overflow: "hidden",
      }}
    >
      {/* Left: Sidebar Menu Toggle Button & Breadcrumbs */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, overflow: "hidden", flexShrink: 1 }}>
        {/* Sidebar Menu Toggle Button */}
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
            background: isSidebarCollapsed ? "#f1f5f9" : "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            width: "34px",
            height: "34px",
            cursor: "pointer",
            color: isSidebarCollapsed ? "#4f46e5" : "#334155",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.15s ease",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04)",
            flexShrink: 0,
          }}
          title={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
          aria-label={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#f1f5f9";
            e.currentTarget.style.borderColor = "#cbd5e1";
            e.currentTarget.style.color = "#0f172a";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = isSidebarCollapsed ? "#f1f5f9" : "#ffffff";
            e.currentTarget.style.borderColor = "#e2e8f0";
            e.currentTarget.style.color = isSidebarCollapsed ? "#4f46e5" : "#334155";
          }}
        >
          <Menu size={17} />
        </button>

        {/* Page Breadcrumb / Title */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", minWidth: 0, overflow: "hidden" }}>
          <span
            className="hidden xl:inline"
            style={{ fontSize: "12px", fontWeight: 600, color: "#94a3b8", whiteSpace: "nowrap" }}
          >
            Optimizer
          </span>
          <span
            className="hidden xl:inline"
            style={{ fontSize: "12px", color: "#cbd5e1", whiteSpace: "nowrap" }}
          >
            /
          </span>
          <h1
            style={{
              margin: 0,
              fontSize: "14px",
              fontWeight: 800,
              color: "#0f172a",
              letterSpacing: "-0.01em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {activeTabTitle}
          </h1>
        </div>
      </div>

      {/* Right: Store Selector, Auto-Optimize Pill, Sync, Help, Notifications, Avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: "7px", flexShrink: 0 }}>
        {/* Modern Store Selector Dropdown */}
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
                <span>Shopify Admin</span>
                <ExternalLink size={12} />
              </a>
            }
          />
        </div>

        {/* Auto Optimize Status Pill */}
        <div
          className="hidden lg:inline-flex"
          style={{
            alignItems: "center",
            gap: "5px",
            padding: "4px 9px",
            borderRadius: "9999px",
            fontSize: "11px",
            fontWeight: 700,
            whiteSpace: "nowrap",
            flexShrink: 0,
            background: autoOptimize ? "#f0fdf4" : "#f8fafc",
            color: autoOptimize ? "#15803d" : "#64748b",
            border: autoOptimize ? "1px solid #bbf7d0" : "1px solid #e2e8f0",
          }}
        >
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: autoOptimize ? "#16a34a" : "#94a3b8",
              flexShrink: 0,
            }}
          />
          <span>
            Auto-Optimize: <strong style={{ color: autoOptimize ? "#15803d" : "#475569" }}>{autoOptimize ? "ON" : "OFF"}</strong>
          </span>
        </div>

        {/* Sync Store Button */}
        <button
          type="button"
          onClick={onSync}
          disabled={syncing}
          style={{
            background: syncing ? "#f1f5f9" : "#4f46e5",
            color: syncing ? "#94a3b8" : "#ffffff",
            border: "none",
            borderRadius: "8px",
            height: "34px",
            padding: "0 11px",
            fontSize: "12px",
            fontWeight: 700,
            cursor: syncing ? "not-allowed" : "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            whiteSpace: "nowrap",
            flexShrink: 0,
            boxShadow: syncing ? "none" : "0 1px 3px rgba(79, 70, 229, 0.25)",
            transition: "all 0.15s ease",
          }}
          title="Sync store products and files from Shopify"
          aria-label="Sync Store"
        >
          <RefreshCw size={13} className={syncing ? "animate-spin" : ""} style={{ flexShrink: 0 }} />
          <span className="hidden sm:inline" style={{ whiteSpace: "nowrap" }}>
            {syncing ? "Syncing..." : "Sync Store"}
          </span>
        </button>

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
              color: "#64748b",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.15s ease",
            }}
            title="Help & Documentation"
            aria-label="Help & Documentation"
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#0f172a";
              e.currentTarget.style.background = "#f8fafc";
              e.currentTarget.style.borderColor = "#cbd5e1";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#64748b";
              e.currentTarget.style.background = "#ffffff";
              e.currentTarget.style.borderColor = "#e2e8f0";
            }}
          >
            <CircleHelp size={16} />
          </button>
        )}

        {/* Notifications Bell */}
        <button
          type="button"
          style={{
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            width: "34px",
            height: "34px",
            cursor: "pointer",
            color: "#64748b",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            flexShrink: 0,
            transition: "all 0.15s ease",
          }}
          title="Notifications"
          aria-label="Notifications"
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#0f172a";
            e.currentTarget.style.background = "#f8fafc";
            e.currentTarget.style.borderColor = "#cbd5e1";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#64748b";
            e.currentTarget.style.background = "#ffffff";
            e.currentTarget.style.borderColor = "#e2e8f0";
          }}
        >
          <Bell size={16} />
          <span
            style={{
              position: "absolute",
              top: "5px",
              right: "5px",
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              background: "#4f46e5",
            }}
          />
        </button>

        {/* User / Store Avatar */}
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
            cursor: "default",
            letterSpacing: "0.02em",
          }}
          title={shopDomain}
        >
          {storeInitials}
        </div>
      </div>
    </header>
  );
};
