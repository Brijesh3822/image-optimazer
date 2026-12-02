// Safety guard: ensure zero connections to external/baseline PostgreSQL databases
process.env.DATABASE_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.DIRECT_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.NODE_ENV = "test";

import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Button } from "../app/components/ui/Button";
import { StatusBadge } from "../app/components/ui/StatusBadge";
import { Pagination } from "../app/components/ui/Pagination";
import { Modal, ConfirmationDialog } from "../app/components/ui/Modal";
import { MetricCard } from "../app/components/ui/MetricCard";
import { EmptyState } from "../app/components/ui/EmptyState";
import { Header } from "../app/components/layout/Header";
import { Sidebar } from "../app/components/layout/Sidebar";
import { BillingCard } from "../app/components/BillingCard";
import { OptimizationSettingsCard } from "../app/components/OptimizationSettingsCard";
import { AnalyticsDashboard } from "../app/components/AnalyticsDashboard";
import { BulkOptimizationModal } from "../app/components/BulkOptimizationModal";
import {
  OptimizationPreviewModal,
  type OptimizationPreviewData,
} from "../app/components/OptimizationPreviewModal";
import { ShopifyFilesGrid, type ShopifyFile } from "../app/components/ShopifyFilesGrid";
import {
  OptimizationHistoryTable,
  type HistoryRecord,
} from "../app/components/OptimizationHistoryTable";
import { HelpModal } from "../app/components/HelpModal";
import { EditAltTextModal } from "../app/components/EditAltTextModal";
import { ImageSeoDetailsModal } from "../app/components/ImageSeoDetailsModal";
import { OptimizationDetailsModal } from "../app/components/OptimizationDetailsModal";
import type { MonthlyUsageInfo } from "../app/types/billing";
import type { AnalyticsResponse } from "../app/services/analytics.server";

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

let passedCount = 0;

function renderView(element: React.ReactElement): { html: string; text: string } {
  const html = renderToStaticMarkup(element);
  const text = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "");
  return { html, text };
}

function runTest(name: string, fn: () => void): void {
  fn();
  passedCount++;
  console.log(`PASS [${passedCount}] ${name}`);
}

const sampleFiles: ShopifyFile[] = Array.from({ length: 28 }, (_, idx) => ({
  id: `gid://shopify/MediaImage/${100 + idx}`,
  alt: idx % 3 === 0 ? null : `Product hero angle ${idx + 1}`,
  createdAt: "2026-11-20T10:00:00.000Z",
  updatedAt: "2026-11-20T10:00:00.000Z",
  fileStatus: "READY",
  type: "IMAGE",
  url: `https://cdn.shopify.com/s/files/1/0001/image-${idx + 1}.jpg`,
  width: 1600,
  height: 1200,
  fileSize: 420000 + idx * 1000,
  name: `product-image-${idx + 1}.jpg`,
}));

const sampleUsage: MonthlyUsageInfo = {
  used: 42,
  limit: 100,
  remaining: 58,
  percentage: 42,
  plan: "FREE",
  status: "ACTIVE",
  isApproachingLimit: false,
  isNearLimit: false,
  isLimitReached: false,
  periodStart: "2026-11-01T00:00:00.000Z",
  periodEnd: "2026-12-01T00:00:00.000Z",
  formattedPeriodStart: "Nov 1, 2026",
  formattedPeriodEnd: "Dec 1, 2026",
};

const sampleAnalytics: AnalyticsResponse = {
  success: true,
  shop: "demo-store.myshopify.com",
  range: "30d",
  dateRange: {
    from: "2026-11-01T00:00:00.000Z",
    to: "2026-12-01T00:00:00.000Z",
  },
  overview: {
    totalImages: 12,
    optimizedImages: 10,
    pendingImages: 1,
    processingImages: 0,
    failedImages: 1,
    totalOriginalBytes: 5_000_000,
    totalOptimizedBytes: 1_800_000,
    bytesSaved: 3_200_000,
    percentageSaved: 64,
    averageCompression: 64,
    successRate: 91,
    formattedTotalStorage: "4.77 MB",
    formattedOptimizedStorage: "1.72 MB",
    formattedBytesSaved: "3.05 MB",
  },
  activity: [
    {
      date: "2026-11-29",
      label: "Nov 29",
      optimizedCount: 6,
      failedCount: 0,
      totalJobs: 6,
    },
    {
      date: "2026-11-30",
      label: "Nov 30",
      optimizedCount: 4,
      failedCount: 1,
      totalJobs: 5,
    },
  ],
  storageSavings: [
    {
      date: "2026-11-29",
      label: "Nov 29",
      originalBytes: 3_000_000,
      optimizedBytes: 1_000_000,
      savedBytes: 2_000_000,
      formattedSaved: "1.91 MB",
    },
  ],
  recentOptimizations: [
    {
      id: "opt-1",
      fileId: "gid://shopify/MediaImage/100",
      name: "hero-banner.webp",
      imageUrl: "https://cdn.shopify.com/s/files/1/0001/hero.jpg",
      optimizedUrl: "https://cdn.shopify.com/s/files/1/0001/hero.webp",
      status: "COMPLETED",
      originalSize: 1_000_000,
      optimizedSize: 320_000,
      savedBytes: 680_000,
      compressionPercent: 68,
      completedAt: "2026-11-30T10:00:00.000Z",
      errorMessage: null,
      formattedOriginalSize: "976.56 KB",
      formattedOptimizedSize: "312.50 KB",
      formattedSavedBytes: "664.06 KB",
    },
  ],
  topSavings: [
    {
      id: "opt-1",
      fileId: "gid://shopify/MediaImage/100",
      name: "hero-banner.webp",
      imageUrl: "https://cdn.shopify.com/s/files/1/0001/hero.jpg",
      originalSize: 1_000_000,
      optimizedSize: 320_000,
      savedBytes: 680_000,
      compressionPercent: 68,
      formattedOriginalSize: "976.56 KB",
      formattedOptimizedSize: "312.50 KB",
      formattedSavedBytes: "664.06 KB",
    },
  ],
  queueStats: {
    pending: 1,
    processing: 0,
    completed: 10,
    failed: 1,
    cancelled: 0,
    total: 12,
  },
};

const sampleHistory: HistoryRecord[] = Array.from({ length: 14 }, (_, idx) => ({
  id: `hist-${idx + 1}`,
  fileId: `gid://shopify/MediaImage/${100 + idx}`,
  originalFileName: `catalog-shot-${idx + 1}.jpg`,
  optimizedFileName: `catalog-shot-${idx + 1}.webp`,
  originalUrl: `https://cdn.shopify.com/s/files/1/0001/catalog-${idx + 1}.jpg`,
  optimizedUrl: `https://cdn.shopify.com/s/files/1/0001/catalog-${idx + 1}.webp`,
  originalSize: 500_000,
  optimizedSize: 180_000,
  savedBytes: 320_000,
  savedPercentage: 64,
  originalFormat: "jpeg",
  optimizedFormat: "webp",
  originalWidth: 1600,
  originalHeight: 1200,
  optimizedWidth: 1600,
  optimizedHeight: 1200,
  status: idx === 0 ? "FAILED" : idx === 1 ? "SKIPPED" : "COMPLETED",
  errorMessage:
    idx === 0
      ? "Shopify API rate limit retry exhausted"
      : idx === 1
      ? "Skipped because compressed output was larger"
      : null,
  createdAt: "2026-11-30T11:00:00.000Z",
  updatedAt: "2026-11-30T11:00:00.000Z",
}));

runTest("Design tokens: Button primary Indigo #4f46e5, success Emerald #047857, accessible loading state", () => {
  const primaryHtml = renderToStaticMarkup(
    React.createElement(Button, { variant: "primary" }, "Optimize Images")
  );
  assert(primaryHtml.includes("#4f46e5"), "Primary button should use Indigo #4f46e5");
  assert(primaryHtml.includes('type="button"'), "Button default type should be button");

  const successHtml = renderToStaticMarkup(
    React.createElement(Button, { variant: "success" }, "Confirm Safe Replace")
  );
  assert(successHtml.includes("#047857"), "Success button should use Emerald #047857");

  const loadingHtml = renderToStaticMarkup(
    React.createElement(Button, { loading: true, loadingText: "Syncing..." }, "Sync")
  );
  assert(loadingHtml.includes("Syncing..."), "Loading text should render cleanly");
  assert(loadingHtml.includes("disabled"), "Loading button must be disabled");
});

runTest("StatusBadge renders distinct labels for COMPLETED, UNOPTIMIZED, PENDING, PROCESSING, FAILED, SKIPPED", () => {
  const completed = renderToStaticMarkup(React.createElement(StatusBadge, { status: "COMPLETED" }));
  const unoptimized = renderToStaticMarkup(React.createElement(StatusBadge, { status: "UNOPTIMIZED" }));
  const pending = renderToStaticMarkup(React.createElement(StatusBadge, { status: "PENDING" }));
  const processing = renderToStaticMarkup(React.createElement(StatusBadge, { status: "PROCESSING" }));
  const failed = renderToStaticMarkup(React.createElement(StatusBadge, { status: "FAILED" }));
  const skipped = renderToStaticMarkup(React.createElement(StatusBadge, { status: "SKIPPED" }));

  assert(completed.includes("Optimized"), "COMPLETED renders Optimized");
  assert(unoptimized.includes("Not Optimized"), "UNOPTIMIZED renders Not Optimized");
  assert(pending.includes("Pending"), "PENDING renders Pending");
  assert(processing.includes("Processing") && processing.includes("#eef2ff"), "PROCESSING renders Indigo badge");
  assert(failed.includes("Failed"), "FAILED renders Failed");
  assert(skipped.includes("Skipped"), "SKIPPED renders Skipped");
});

runTest("Pagination compresses long page ranges with ellipsis and hides for <=1 page", () => {
  const singleHtml = renderToStaticMarkup(
    React.createElement(Pagination, {
      currentPage: 1,
      totalItems: 10,
      itemsPerPage: 24,
      onPageChange: () => {},
    })
  );
  assert(singleHtml === "", "Pagination should render empty string when totalPages <= 1");

  const multiHtml = renderToStaticMarkup(
    React.createElement(Pagination, {
      currentPage: 5,
      totalItems: 240,
      itemsPerPage: 24,
      onPageChange: () => {},
      itemLabel: "images",
    })
  );
  assert(multiHtml.includes('aria-label="Pagination"'), "Should render accessible nav landmark");
  assert(multiHtml.includes('aria-current="page"'), "Active page should expose aria-current=page");
  assert(multiHtml.includes("…"), "Large page count should use ellipsis compression");
  assert(multiHtml.includes("images"), "Should include itemLabel");
});

runTest("Modal & ConfirmationDialog render ARIA dialog attributes and close cleanly when closed", () => {
  const closedHtml = renderToStaticMarkup(
    React.createElement(
      Modal,
      {
        isOpen: false,
        onClose: () => {},
        title: "Hidden",
      },
      "Body"
    )
  );
  assert(closedHtml === "", "Closed Modal should render nothing");

  const openHtml = renderToStaticMarkup(
    React.createElement(
      Modal,
      {
        isOpen: true,
        onClose: () => {},
        title: "Settings Review",
        eyebrow: "Queue",
        primaryAction: { label: "Save", onClick: () => {}, variant: "primary" },
      },
      "Dialog body content"
    )
  );
  assert(openHtml.includes('role="dialog"'), "Modal must include role=dialog");
  assert(openHtml.includes('aria-modal="true"'), "Modal must include aria-modal=true");
  assert(openHtml.includes('aria-labelledby="'), "Modal must bind aria-labelledby");
  assert(openHtml.includes("Settings Review"), "Modal must render title");
  assert(openHtml.includes("Save"), "Modal must render primary action button");

  const confirmHtml = renderToStaticMarkup(
    React.createElement(ConfirmationDialog, {
      isOpen: true,
      onClose: () => {},
      onConfirm: () => {},
      title: "Downgrade Subscription?",
      message: "Revert to Free tier cleanly.",
      confirmLabel: "Yes, Downgrade",
      cancelLabel: "Keep Plan",
      variant: "danger",
    })
  );
  assert(
    confirmHtml.includes('role="dialog"') &&
      confirmHtml.includes("Yes, Downgrade") &&
      confirmHtml.includes("Keep Plan"),
    "ConfirmationDialog renders"
  );
});

runTest("Header & Sidebar render accessible nav state, active queue status popover button, and sync control", () => {
  const headerHtml = renderToStaticMarkup(
    React.createElement(Header, {
      activeTabTitle: "Dashboard Overview",
      shopDomain: "demo-store.myshopify.com",
      autoOptimize: true,
      onSync: () => {},
      syncing: false,
      onToggleMobileMenu: () => {},
      queueStats: { pending: 2, processing: 1, failed: 0 },
      usagePercentage: 85,
      onNavigateTab: () => {},
    })
  );
  assert(headerHtml.includes("Dashboard Overview"), "Header renders page title");
  assert(headerHtml.includes('aria-expanded="false"'), "Status popover trigger exposes aria-expanded");
  assert(headerHtml.includes("Sync Store"), "Header renders Sync button");
  assert(headerHtml.includes("demo-store"), "Header renders formatted store name");

  const { html: sidebarHtml, text: sidebarText } = renderView(
    React.createElement(Sidebar, {
      activeTab: "FILES",
      onSelectTab: () => {},
      filesCount: 28,
      historyCount: 14,
      usage: { plan: "FREE", used: 42, limit: 100, percentage: 42 },
      shopDomain: "demo-store.myshopify.com",
    })
  );
  assert(sidebarHtml.includes('aria-current="page"'), "Active nav item exposes aria-current=page");
  assert(sidebarHtml.includes(">Files<"), "Sidebar renders Files nav item");
  assert(sidebarText.includes("42 / 100 images"), "Sidebar renders quota usage progress");
});

runTest("MetricCard & EmptyState handle normal and loading states cleanly", () => {
  const metricHtml = renderToStaticMarkup(
    React.createElement(MetricCard, {
      label: "Storage Saved",
      value: "3.05 MB",
      tone: "success",
      subtext: "Across 10 optimized assets",
      icon: React.createElement("span", null, "icon"),
    })
  );
  assert(metricHtml.includes("Storage Saved") && metricHtml.includes("3.05 MB"), "MetricCard renders label/value");

  const loadingHtml = renderToStaticMarkup(
    React.createElement(MetricCard, {
      label: "Storage Saved",
      value: "",
      loading: true,
      icon: React.createElement("span", null, "icon"),
    })
  );
  assert(
    loadingHtml.includes("animate-shimmer"),
    "MetricCard renders loading shimmer when initial value is empty"
  );

  const emptyHtml = renderToStaticMarkup(
    React.createElement(EmptyState, {
      title: "No images match",
      description: "Reset filters to view all media.",
      actionText: "Reset Filters",
      onAction: () => {},
    })
  );
  assert(emptyHtml.includes("No images match") && emptyHtml.includes("Reset Filters"), "EmptyState renders CTA");
});

runTest("BillingCard & OptimizationSettingsCard render accessible controls, quota progress, and brand tokens", () => {
  const { html: billingHtml, text: billingText } = renderView(
    React.createElement(BillingCard, {
      usage: sampleUsage,
      shopDomain: "demo-store.myshopify.com",
    })
  );
  assert(billingText.includes("Monthly Optimization Usage"), "BillingCard renders quota header");
  assert(billingText.includes("42 / 100 images"), "BillingCard renders quota usage counts");
  assert(billingHtml.includes("Pro") && billingHtml.includes("Growth"), "BillingCard displays paid plan tiers");
  assert(billingText.includes("Current Plan"), "BillingCard marks active Free plan");

  const settingsHtml = renderToStaticMarkup(
    React.createElement(OptimizationSettingsCard, {
      settings: {
        outputFormat: "webp",
        quality: 80,
        skipLargerFiles: true,
        preserveDimensions: true,
        maxWidth: null,
        autoOptimize: true,
      },
      onChange: () => {},
    })
  );
  assert(settingsHtml.includes('aria-pressed="true"'), "Presets/formats render semantic aria-pressed buttons");
  assert(settingsHtml.includes("Safety Guard: Skip Larger Files"), "Settings renders Safety Guard toggle");
  assert(settingsHtml.includes("Automatic Optimization"), "Settings renders Auto-Optimize toggle");
  assert(settingsHtml.includes("#4f46e5"), "Settings active selection aligns to Indigo #4f46e5");
});

runTest("AnalyticsDashboard renders KPI overview, charts, and Recent Activity badges without throwing", () => {
  const analyticsHtml = renderToStaticMarkup(
    React.createElement(AnalyticsDashboard, {
      initialAnalytics: sampleAnalytics,
      shopDomain: "demo-store.myshopify.com",
    })
  );
  assert(analyticsHtml.includes("Total Storage Saved") || analyticsHtml.includes("Storage Saved"), "Analytics overview renders savings");
  assert(analyticsHtml.includes("3.05 MB"), "Analytics renders formatted savings");
  assert(analyticsHtml.includes("hero-banner.webp"), "Analytics Recent Activity renders recent optimization item");
  assert(analyticsHtml.includes("Optimized"), "Analytics Recent Activity uses shared StatusBadge labels");
});

runTest("BulkOptimizationModal starts cleanly in pre-flight confirm phase instead of executing immediately", () => {
  const bulkHtml = renderToStaticMarkup(
    React.createElement(BulkOptimizationModal, {
      isOpen: true,
      files: sampleFiles.slice(0, 3),
      shopDomain: "demo-store.myshopify.com",
      format: "webp",
      quality: 82,
      width: 2048,
      onClose: () => {},
      onItemComplete: () => {},
    })
  );
  assert(bulkHtml.includes('role="dialog"'), "Bulk modal uses accessible dialog");
  assert(
    bulkHtml.includes("Confirm Bulk Optimization (3 images)"),
    "Bulk modal opens on pre-flight confirmation title"
  );
  assert(bulkHtml.includes("Start Optimization (3)"), "Bulk modal requires explicit start click");
  assert(bulkHtml.includes("WEBP") && bulkHtml.includes("82%"), "Bulk confirmation displays active compression settings");
  assert(bulkHtml.includes("Max 2048px wide"), "Bulk confirmation displays max width guardrail");
  assert(bulkHtml.includes("product-image-1.jpg"), "Bulk confirmation lists selected images");
});

runTest("OptimizationPreviewModal renders Interactive Slider & Side-by-Side comparison and Skipped Notice", () => {
  const previewData: OptimizationPreviewData = {
    success: true,
    originalFileName: "product-image-1.jpg",
    optimizedFileName: "product-image-1.webp",
    originalSize: 500_000,
    optimizedSize: 150_000,
    savedBytes: 350_000,
    savedPercentage: 70,
    originalWidth: 1600,
    originalHeight: 1200,
    optimizedWidth: 1600,
    optimizedHeight: 1200,
    originalFormat: "jpeg",
    optimizedFormat: "webp",
    optimizedDataUrl: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=",
  };

  const previewHtml = renderToStaticMarkup(
    React.createElement(OptimizationPreviewModal, {
      isOpen: true,
      file: sampleFiles[0],
      format: "webp",
      quality: 80,
      loading: false,
      data: previewData,
      error: null,
      onClose: () => {},
    })
  );
  assert(previewHtml.includes("Comparison Slider"), "Preview modal exposes Comparison Slider toggle");
  assert(previewHtml.includes("Side-by-Side"), "Preview modal exposes Side-by-Side toggle");
  assert(previewHtml.includes("s-checkerboard"), "Preview modal uses neutral checkerboard surface");
  assert(previewHtml.includes('type="range"'), "Preview slider uses accessible range input");
  assert(
    previewHtml.includes("Optimize &amp; Replace") || previewHtml.includes("Optimize & Replace"),
    "Preview modal includes primary replace CTA"
  );
  assert(
    previewHtml.includes("Visually inspect edges and text details"),
    "Preview modal includes honest visual inspection guidance"
  );

  const skippedHtml = renderToStaticMarkup(
    React.createElement(OptimizationPreviewModal, {
      isOpen: true,
      file: sampleFiles[0],
      format: "webp",
      quality: 95,
      loading: false,
      data: {
        success: false,
        error: "Skipped because compressed output is larger than the original image.",
        originalSize: 200_000,
        optimizedSize: 230_000,
        savedBytes: 0,
        savedPercentage: 0,
      },
      error: null,
      onClose: () => {},
    })
  );
  assert(
    skippedHtml.includes("Optimization Skipped (Original Kept)"),
    "Preview modal surfaces safety guard notice when compressed output is not smaller"
  );
});

runTest("ShopifyFilesGrid supports Grid/Table view, 24-per-page pagination, distinct Not Optimized status, and Empty States", () => {
  const filesHtml = renderToStaticMarkup(
    React.createElement(ShopifyFilesGrid, {
      files: sampleFiles,
      filesError: null,
      shopDomain: "demo-store.myshopify.com",
      optimizationsMap: {
        [sampleFiles[0].id]: {
          savedBytes: 250_000,
          savedPercentage: 60,
          optimizedSize: 170_000,
          optimizedFormat: "webp",
          status: "COMPLETED",
        },
      },
    })
  );
  assert(filesHtml.includes("Not Optimized"), "Untouched images display neutral Not Optimized badge");
  assert(filesHtml.includes("Optimized"), "Optimized image displays Optimized badge");
  assert(filesHtml.includes('aria-label="Pagination"'), "28 images (>24) renders shared Pagination");
  assert(filesHtml.includes("Select All Visible"), "Single Select All Visible action present");
  assert(filesHtml.includes("Grid") && filesHtml.includes("Table"), "Grid/Table view switcher present");
  assert(filesHtml.includes("product-image-24.jpg"), "Page 1 includes 24th image");
  assert(!filesHtml.includes("product-image-25.jpg"), "Page 1 does not dump 25th image into DOM");

  const emptyStoreHtml = renderToStaticMarkup(
    React.createElement(ShopifyFilesGrid, {
      files: [],
      filesError: null,
      onSync: () => {},
    })
  );
  assert(emptyStoreHtml.includes("No store images loaded yet"), "Empty store renders distinct EmptyState");
});

runTest("OptimizationHistoryTable & secondary modals render cleanly with accessible semantics", () => {
  const historyHtml = renderToStaticMarkup(
    React.createElement(OptimizationHistoryTable, {
      history: sampleHistory,
      onRetry: () => {},
    })
  );
  assert(historyHtml.includes("s-table-container"), "History wraps table in responsive s-table-container");
  assert(historyHtml.includes('aria-label="Pagination"'), "14 records (>10) renders shared Pagination");
  assert(historyHtml.includes("Retry"), "Failed history row includes Retry action");

  const helpHtml = renderToStaticMarkup(React.createElement(HelpModal, { isOpen: true, onClose: () => {} }));
  const editAltHtml = renderToStaticMarkup(
    React.createElement(EditAltTextModal, {
      isOpen: true,
      file: sampleFiles[0],
      onClose: () => {},
      onSaveSuccess: () => {},
    })
  );
  const seoHtml = renderToStaticMarkup(
    React.createElement(ImageSeoDetailsModal, {
      isOpen: true,
      file: sampleFiles[0],
      onClose: () => {},
    })
  );
  const detailsHtml = renderToStaticMarkup(
    React.createElement(OptimizationDetailsModal, {
      isOpen: true,
      record: sampleHistory[0],
      onClose: () => {},
      onReoptimize: () => {},
    })
  );

  assert(helpHtml.includes('role="dialog"') && helpHtml.includes("Help &amp; Documentation"), "HelpModal uses shared Modal");
  assert(editAltHtml.includes('role="dialog"') && editAltHtml.includes("Edit Image Alt Text"), "EditAltTextModal uses shared Modal");
  assert(seoHtml.includes('role="dialog"') && seoHtml.includes("SEO"), "ImageSeoDetailsModal uses shared Modal");
  assert(detailsHtml.includes('role="dialog"') && detailsHtml.includes("Optimization Details"), "OptimizationDetailsModal uses shared Modal");
});

runTest("Static codebase invariants: theme.css utilities, clean embedded nav, and dashboard route wiring", () => {
  const rootDir = path.resolve(process.cwd());
  const themeCss = fs.readFileSync(path.join(rootDir, "app/styles/theme.css"), "utf8");
  const appLayout = fs.readFileSync(path.join(rootDir, "app/routes/app.tsx"), "utf8");
  const indexRoute = fs.readFileSync(path.join(rootDir, "app/routes/app._index.tsx"), "utf8");

  assert(themeCss.includes(".app-container"), "theme.css defines .app-container");
  assert(themeCss.includes(".s-checkerboard"), "theme.css defines .s-checkerboard");
  assert(themeCss.includes(".s-card-interactive"), "theme.css defines .s-card-interactive");
  assert(themeCss.includes(".sr-only"), "theme.css defines .sr-only");

  assert(!appLayout.includes("Additional page"), "app.tsx must not expose template 'Additional page' nav link");
  assert(indexRoute.includes('className="app-container"'), "Dashboard main container uses .app-container");
  assert(indexRoute.includes("focusFileId"), "Dashboard wires History Retry deep-link via focusFileId");
  assert(indexRoute.includes("extraDbCompleted"), "Dashboard reconciles KPI totals beyond 500 loaded rows");
  assert(indexRoute.includes("Math.min(100,"), "Dashboard clamps optimization rate to 100%");
  assert(!indexRoute.includes('<div\n                        role="button"'), "Quick actions must use semantic buttons");
});

console.log(`\nALL PART 41 UI POLISH CHECKS PASSED (${passedCount}/${passedCount})`);
