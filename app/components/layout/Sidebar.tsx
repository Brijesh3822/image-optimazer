import React, { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Images,
  History,
  ChartNoAxesCombined,
  Settings2,
  CreditCard,
  Zap,
  ArrowUpRight,
  CircleHelp,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  type IconProps,
} from "../ui/Icons";

export type TabType = "DASHBOARD" | "FILES" | "HISTORY" | "ANALYTICS" | "SETTINGS" | "BILLING";

export interface SidebarUsageData {
  plan?: string;
  limit?: number;
  used?: number;
  count?: number;
  percentage?: number;
}

export interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  filesCount?: number;
  historyCount?: number;
  usage?: SidebarUsageData | null;
  shopDomain?: string;
  isOpen?: boolean;
  onClose?: () => void;
  onOpenHelp?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  filesCount = 0,
  historyCount = 0,
  usage,
  shopDomain = "",
  isOpen = false,
  onClose,
  onOpenHelp,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const [hoveredTab, setHoveredTab] = useState<TabType | "HELP" | null>(null);

  useEffect(() => {
    if (!isOpen || !onClose) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  const primaryNavItems: Array<{
    id: TabType;
    label: string;
    icon: React.FC<IconProps>;
    count?: number;
  }> = [
      { id: "DASHBOARD", label: "Dashboard", icon: LayoutDashboard },
      { id: "FILES", label: "Files", icon: Images, count: filesCount },
      { id: "HISTORY", label: "History", icon: History, count: historyCount },
      { id: "ANALYTICS", label: "Analytics", icon: ChartNoAxesCombined },
    ];

  const managementNavItems: Array<{
    id: TabType;
    label: string;
    icon: React.FC<IconProps>;
  }> = [
      { id: "SETTINGS", label: "Settings", icon: Settings2 },
      { id: "BILLING", label: "Billing", icon: CreditCard },
    ];

  const planName = usage?.plan || "FREE";
  const planLimit = usage?.limit || 100;
  const currentUsage = usage?.used ?? usage?.count ?? 0;
  const usagePercentage =
    usage?.percentage ?? Math.min(100, Math.round((currentUsage / (planLimit || 1)) * 100));

  const renderNavButton = (
    item: { id: TabType; label: string; icon: React.FC<IconProps>; count?: number },
    isCollapsedView = false
  ) => {
    const isActive = activeTab === item.id;
    const IconComponent = item.icon;
    const isHovered = hoveredTab === item.id;

    return (
      <div
        key={item.id}
        style={{ position: "relative" }}
        onMouseEnter={() => setHoveredTab(item.id)}
        onMouseLeave={() => setHoveredTab(null)}
      >
        <button
          type="button"
          onClick={() => {
            onSelectTab(item.id);
            if (onClose) onClose();
          }}
          aria-label={item.label}
          aria-current={isActive ? "page" : undefined}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: isCollapsedView ? "center" : "space-between",
            width: "100%",
            height: "40px",
            padding: isCollapsedView ? "0" : "0 12px",
            borderRadius: "10px",
            border: "none",
            background: isActive ? "#eef2ff" : isHovered ? "#f8fafc" : "transparent",
            color: isActive ? "#4338ca" : isHovered ? "#0f172a" : "#475569",
            fontWeight: isActive ? 700 : 500,
            fontSize: "13px",
            cursor: "pointer",
            transition: "all 180ms cubic-bezier(0.4, 0, 0.2, 1)",
            textAlign: "left",
            boxShadow: isActive ? "inset 0 0 0 1px rgba(99, 102, 241, 0.15)" : "none",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", overflow: "hidden" }}>
            <IconComponent
              size={18}
              color={isActive ? "#4f46e5" : isHovered ? "#0f172a" : "#64748b"}
              style={{ flexShrink: 0 }}
            />
            {!isCollapsedView && (
              <span
                style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.label}
              </span>
            )}
          </div>

          {!isCollapsedView && item.count !== undefined && item.count > 0 && (
            <span
              style={{
                background: isActive ? "#c7d2fe" : "#f1f5f9",
                color: isActive ? "#312e81" : "#64748b",
                padding: "2px 7px",
                borderRadius: "9999px",
                fontSize: "11px",
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              {item.count}
            </span>
          )}
        </button>

        {/* Collapsed Tooltip on Hover */}
        {isCollapsedView && isHovered && (
          <div
            style={{
              position: "absolute",
              left: "calc(100% + 10px)",
              top: "50%",
              transform: "translateY(-50%)",
              background: "#0f172a",
              color: "#ffffff",
              padding: "5px 10px",
              borderRadius: "6px",
              fontSize: "11px",
              fontWeight: 600,
              whiteSpace: "nowrap",
              zIndex: 100,
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
              pointerEvents: "none",
              animation: "fadeIn 0.15s ease-out",
            }}
          >
            {item.label}
            {item.count !== undefined && item.count > 0 ? ` (${item.count})` : ""}
          </div>
        )}
      </div>
    );
  };

  const renderSidebarContent = (collapsed: boolean, isMobileView: boolean = false) => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: "100%",
        padding: collapsed ? "16px 10px" : "18px 14px",
        background: "#ffffff",
        borderRight: "1px solid #e2e8f0",
        transition: "padding 0.2s ease",
        boxSizing: "border-box",
      }}
    >
      {/* Sticky Top Header & Brand */}
      <div>
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 30,
            background: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "space-between",
            paddingTop: collapsed ? "16px" : "18px",
            paddingBottom: "12px",
            paddingLeft: collapsed ? "10px" : "14px",
            paddingRight: collapsed ? "10px" : "14px",
            marginTop: collapsed ? "-16px" : "-18px",
            marginLeft: collapsed ? "-10px" : "-14px",
            marginRight: collapsed ? "-10px" : "-14px",
            marginBottom: "14px",
            borderBottom: "1px solid #f1f5f9",
          }}
        >
          <div
            role={collapsed && onToggleCollapse ? "button" : undefined}
            tabIndex={collapsed && onToggleCollapse ? 0 : undefined}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              overflow: "hidden",
              cursor: collapsed && onToggleCollapse ? "pointer" : "default",
            }}
            onClick={() => {
              if (collapsed && onToggleCollapse) onToggleCollapse();
            }}
            onKeyDown={(e) => {
              if (collapsed && onToggleCollapse && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onToggleCollapse();
              }
            }}
            title={collapsed ? "Click to expand sidebar" : undefined}
          >
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                boxShadow: "0 2px 8px rgba(79, 70, 229, 0.3)",
                flexShrink: 0,
              }}
            >
              <Zap size={19} color="#ffffff" />
            </div>
            {!collapsed && (
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontSize: "14px", fontWeight: 800, color: "#0f172a", letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
                  Image Optimizer
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: "#64748b",
                    fontWeight: 600,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    maxWidth: "135px",
                  }}
                  title={shopDomain}
                >
                  {shopDomain ? shopDomain.replace(".myshopify.com", "") : "Store App"}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle Button */}
          {!isMobileView && !collapsed && onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "8px",
                color: "#94a3b8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.15s ease",
              }}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              onMouseEnter={(e) => (e.currentTarget.style.color = "#0f172a")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#94a3b8")}
            >
              <PanelLeftClose size={16} />
            </button>
          )}

          {/* Mobile Close Button */}
          {isMobileView && onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "6px",
                borderRadius: "8px",
                color: "#64748b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Collapsed Expand Toggle Button */}
        {!isMobileView && collapsed && onToggleCollapse && (
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
            <button
              type="button"
              onClick={onToggleCollapse}
              style={{
                background: "#f8fafc",
                border: "1px solid #e2e8f0",
                cursor: "pointer",
                padding: "7px",
                borderRadius: "8px",
                color: "#64748b",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.15s ease",
              }}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#4f46e5";
                e.currentTarget.style.borderColor = "#c7d2fe";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#64748b";
                e.currentTarget.style.borderColor = "#e2e8f0";
              }}
            >
              <PanelLeftOpen size={16} />
            </button>
          </div>
        )}

        {/* Navigation Sections */}
        <nav aria-label="Main Navigation" style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
          {!collapsed && (
            <div style={{ fontSize: "10px", fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", padding: "6px 8px 4px 8px" }}>
              Menu
            </div>
          )}
          {primaryNavItems.map((item) => renderNavButton(item, collapsed))}

          {/* Divider */}
          <div style={{ height: "1px", background: "#f1f5f9", margin: "10px 4px" }} />

          {!collapsed && (
            <div style={{ fontSize: "10px", fontWeight: 800, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", padding: "6px 8px 4px 8px" }}>
              Management
            </div>
          )}
          {managementNavItems.map((item) => renderNavButton(item, collapsed))}
        </nav>
      </div>

      {/* Bottom Section: Plan Quota Card & Help */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "14px" }}>
        {/* Help Link */}
        {onOpenHelp && (
          <div
            style={{ position: "relative" }}
            onMouseEnter={() => setHoveredTab("HELP")}
            onMouseLeave={() => setHoveredTab(null)}
          >
            <button
              type="button"
              onClick={onOpenHelp}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: collapsed ? "center" : "flex-start",
                gap: "8px",
                width: "100%",
                height: "36px",
                padding: collapsed ? "0" : "0 10px",
                borderRadius: "8px",
                background: "transparent",
                border: "none",
                color: "#64748b",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              aria-label="Documentation & Support"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#0f172a";
                e.currentTarget.style.background = "#f1f5f9";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#64748b";
                e.currentTarget.style.background = "transparent";
              }}
            >
              <CircleHelp size={17} style={{ flexShrink: 0 }} />
              {!collapsed && <span>Help & Docs</span>}
            </button>

            {collapsed && hoveredTab === "HELP" && (
              <div
                style={{
                  position: "absolute",
                  left: "calc(100% + 10px)",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "#0f172a",
                  color: "#ffffff",
                  padding: "5px 10px",
                  borderRadius: "6px",
                  fontSize: "11px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  zIndex: 100,
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                  pointerEvents: "none",
                }}
              >
                Help & Docs
              </div>
            )}
          </div>
        )}

        {/* Plan Usage Card */}
        {collapsed ? (
          <div
            role="button"
            tabIndex={0}
            title={`${planName} Plan: ${currentUsage} / ${planLimit} images (${usagePercentage}%)`}
            onClick={() => {
              onSelectTab("BILLING");
              if (onClose) onClose();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectTab("BILLING");
                if (onClose) onClose();
              }
            }}
            style={{
              width: "44px",
              height: "44px",
              margin: "0 auto",
              borderRadius: "10px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#4f46e5")}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#e2e8f0")}
          >
            <span style={{ fontSize: "10px", fontWeight: 800, color: "#4f46e5" }}>
              {usagePercentage}%
            </span>
          </div>
        ) : (
          <div
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "12px 14px",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "11px", fontWeight: 800, color: "#0f172a", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {planName} Plan
              </span>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  color: usagePercentage >= 90 ? "#dc2626" : usagePercentage >= 75 ? "#d97706" : "#4f46e5",
                }}
              >
                {usagePercentage}%
              </span>
            </div>

            <div style={{ fontSize: "12px", color: "#64748b" }}>
              <strong style={{ color: "#0f172a" }}>{currentUsage}</strong> / {planLimit} images
            </div>

            {/* Mini Progress Bar */}
            <div
              style={{
                width: "100%",
                height: "6px",
                background: "#e2e8f0",
                borderRadius: "9999px",
                overflow: "hidden",
                margin: "2px 0",
              }}
            >
              <div
                style={{
                  width: `${usagePercentage}%`,
                  height: "100%",
                  background:
                    usagePercentage >= 90
                      ? "#ef4444"
                      : usagePercentage >= 75
                        ? "#f59e0b"
                        : "linear-gradient(90deg, #4f46e5 0%, #6366f1 100%)",
                  borderRadius: "9999px",
                  transition: "width 0.3s ease",
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectTab("BILLING");
                if (onClose) onClose();
              }}
              style={{
                background: "none",
                border: "none",
                padding: "2px 0 0 0",
                color: "#4f46e5",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "3px",
                textAlign: "left",
              }}
            >
              <span>Manage Plan</span>
              <ArrowUpRight size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block sidebar-no-scrollbar no-scrollbar"
        style={{
          position: "sticky",
          top: 0,
          left: 0,
          width: isCollapsed ? "68px" : "250px",
          minWidth: isCollapsed ? "68px" : "250px",
          maxWidth: isCollapsed ? "68px" : "250px",
          height: "100vh",
          maxHeight: "100vh",
          flexShrink: 0,
          zIndex: 40,
          transition: "width 200ms cubic-bezier(0.4, 0, 0.2, 1), min-width 200ms cubic-bezier(0.4, 0, 0.2, 1), max-width 200ms cubic-bezier(0.4, 0, 0.2, 1)",
          overflowY: "auto",
          overflowX: "hidden",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {renderSidebarContent(isCollapsed, false)}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close navigation sidebar"
          className="lg:hidden"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") onClose?.();
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.4)",
            backdropFilter: "blur(4px)",
            zIndex: 90,
            animation: "fadeIn 0.2s ease-out",
          }}
        />
      )}

      {/* Mobile Drawer Content */}
      <div
        className="lg:hidden sidebar-no-scrollbar no-scrollbar"
        style={{
          position: "fixed",
          top: 0,
          bottom: 0,
          left: 0,
          width: "270px",
          zIndex: 100,
          transform: isOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          boxShadow: isOpen ? "0 10px 25px rgba(0,0,0,0.15)" : "none",
          overflowY: "auto",
          overflowX: "hidden",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {renderSidebarContent(false, true)}
      </div>
    </>
  );
};
