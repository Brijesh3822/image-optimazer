import type { MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { getLegalContactConfig } from "../utils/legalConfig.server";

export const meta: MetaFunction = () => {
  return [
    { title: "Merchant Support & Help Center | Image Optimizer" },
    {
      name: "description",
      content:
        "Documentation, onboarding guides, FAQs, and support contact for Image Optimizer on Shopify.",
    },
  ];
};

export const loader = async () => {
  return {
    legal: getLegalContactConfig(),
  };
};

export default function SupportPage() {
  const { legal } = useLoaderData<typeof loader>();
  const operatorName = legal.legalEntityName || "Image Optimizer";

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
        color: "#0f172a",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        lineHeight: 1.6,
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          maxWidth: "840px",
          margin: "0 auto",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)",
          padding: "48px 40px",
        }}
      >
        {/* Header Badge */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
          <span
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "9999px",
              backgroundColor: "#dcfce7",
              color: "#166534",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            Help Center & Support
          </span>
          <span style={{ fontSize: "14px", color: "#64748b" }}>
            Updated: October 21, 2026
          </span>
        </div>

        <h1
          style={{
            fontSize: "32px",
            fontWeight: 800,
            color: "#0f172a",
            marginBottom: "8px",
            letterSpacing: "-0.02em",
          }}
        >
          Image Optimizer Help & Documentation
        </h1>
        <p style={{ fontSize: "16px", color: "#64748b", marginBottom: "32px" }}>
          Everything you need to know about optimizing your Shopify product images, configuring next-gen WebP/AVIF formats, and managing your store&apos;s image health.
        </p>

        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "24px" }}>
          {/* Quick Start Guide */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "24px", marginBottom: "16px" }}>
            🚀 3-Minute Quick Start Guide
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "32px" }}>
            <div style={{ padding: "16px", backgroundColor: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a", marginBottom: "4px" }}>
                Step 1: Check Your Image Health Score
              </div>
              <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>
                Upon launching the app, the <strong>Overview</strong> dashboard analyzes your product images and calculates your store&apos;s Image Health score. It identifies heavy PNG and JPEG assets eligible for modern WebP compression.
              </p>
            </div>

            <div style={{ padding: "16px", backgroundColor: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a", marginBottom: "4px" }}>
                Step 2: Inspect Before & After Quality
              </div>
              <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>
                Open the <strong>Shopify Files</strong> tab, select any unoptimized image, and click <strong>Preview</strong>. Use the interactive comparison slider to verify that image clarity is preserved before making changes.
              </p>
            </div>

            <div style={{ padding: "16px", backgroundColor: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a", marginBottom: "4px" }}>
                Step 3: Run Bulk Optimization
              </div>
              <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>
                Select multiple images or click <strong>Optimize All</strong>. The queue processes your images smoothly in the background while you continue managing your store. You can track progress and bytes saved in the <strong>History</strong> tab.
              </p>
            </div>

            <div style={{ padding: "16px", backgroundColor: "#f8fafc", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
              <div style={{ fontWeight: 700, fontSize: "15px", color: "#0f172a", marginBottom: "4px" }}>
                Step 4: Enable Automated Background Optimization (Pro & Growth)
              </div>
              <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>
                In the <strong>Settings</strong> tab, toggle on <em>Auto-Optimize</em>. Any newly uploaded product images will be compressed and converted automatically in the background.
              </p>
            </div>
          </div>

          {/* Frequently Asked Questions */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "16px" }}>
            💡 Frequently Asked Questions
          </h2>

          <div style={{ marginBottom: "20px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", marginBottom: "6px" }}>
              What is the difference between WebP and AVIF?
            </h3>
            <p style={{ fontSize: "14px", color: "#475569" }}>
              <strong>WebP</strong> is supported by 97%+ of modern browsers and delivers 25–35% smaller file sizes than traditional JPEGs with virtually identical quality. <strong>AVIF</strong> is the newest next-generation image codec, providing up to 50% higher compression efficiency than JPEG, especially on high-resolution product photography.
            </p>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", marginBottom: "6px" }}>
              Will optimizing images break my theme or links?
            </h3>
            <p style={{ fontSize: "14px", color: "#475569" }}>
              No. Our app updates files in-place using Shopify&apos;s official Staged Uploads API. Your existing Shopify image URLs and theme liquid templates remain completely intact.
            </p>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", marginBottom: "6px" }}>
              What happens if an optimized image turns out larger than the original?
            </h3>
            <p style={{ fontSize: "14px", color: "#475569" }}>
              Our optimizer enforces a <em>Skip Larger Files</em> safety rule. If compression fails to produce a smaller file, the optimizer automatically keeps your original file and records the item as skipped in your history log.
            </p>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", marginBottom: "6px" }}>
              How do I uninstall the application?
            </h3>
            <p style={{ fontSize: "14px", color: "#475569" }}>
              You can uninstall Image Optimizer at any time from <strong>Shopify Admin &gt; Settings &gt; Apps and sales channels &gt; Uninstall</strong>. Uninstallation immediately revokes our API access tokens and stops recurring billing. All images already optimized and saved to your Shopify CDN remain untouched in your store.
            </p>
          </div>

          {/* Contact Support Section */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "16px" }}>
            📬 Need Help or Have Questions?
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            Our developer support team is here to assist with catalog audits, custom compression tuning, and technical inquiries.
          </p>

          <div
            style={{
              padding: "20px 24px",
              backgroundColor: "#f1f5f9",
              borderRadius: "12px",
              border: "1px solid #cbd5e1",
              fontSize: "14px",
              color: "#1e293b",
            }}
          >
            <div><strong>Application Operator:</strong> {operatorName}</div>
            {legal.supportEmail ? (
              <div style={{ marginTop: "6px" }}><strong>Support Desk Email:</strong> {legal.supportEmail}</div>
            ) : (
              <div style={{ marginTop: "6px" }}>
                <strong>Support Channel:</strong> Please submit inquiries through the official support contact listed on the Image Optimizer app page in Shopify Admin.
              </div>
            )}
            {legal.businessAddress && (
              <div style={{ marginTop: "6px" }}><strong>Business Address:</strong> {legal.businessAddress}</div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ marginTop: "40px", paddingTop: "20px", borderTop: "1px solid #e2e8f0", textAlign: "center", fontSize: "13px", color: "#94a3b8" }}>
          &copy; {new Date().getFullYear()} {operatorName}. All rights reserved.
        </div>
      </div>
    </div>
  );
}
