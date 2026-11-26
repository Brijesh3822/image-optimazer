import type { MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { getLegalContactConfig } from "../utils/legalConfig.server";

export const meta: MetaFunction = () => {
  return [
    { title: "Privacy Policy | Image Optimizer for Shopify" },
    {
      name: "description",
      content:
        "Privacy Policy for Image Optimizer Shopify application detailing data collection, processing, and security practices.",
    },
  ];
};

export const loader = async () => {
  return {
    legal: getLegalContactConfig(),
  };
};

export default function PrivacyPolicy() {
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
              backgroundColor: "#e0e7ff",
              color: "#3730a3",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            Legal & Compliance
          </span>
          <span style={{ fontSize: "14px", color: "#64748b" }}>
            Last Updated: October 21, 2026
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
          Privacy Policy
        </h1>
        <p style={{ fontSize: "16px", color: "#64748b", marginBottom: "32px" }}>
          This Privacy Policy explains how <strong>{operatorName}</strong> (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) collects, uses, processes, and safeguards information when you install and use the <strong>Image Optimizer</strong> application (&quot;the App&quot;) on the Shopify platform.
        </p>

        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "24px" }}>
          {/* Section 1 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "24px", marginBottom: "12px" }}>
            1. Overview of Data We Collect
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            The App is engineered to optimize and manage digital images and media files in your Shopify store. To provide this service, we access and store specific technical metadata. <strong>We do not collect, store, or process personal identifiable information (PII) of your retail customers</strong> (such as customer names, physical addresses, payment cards, or customer order histories).
          </p>

          <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", marginBottom: "8px" }}>
            A. Store & Merchant Information
          </h3>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <li>Shopify store domain (e.g., <code>your-store.myshopify.com</code>)</li>
            <li>Store display name, primary contact email, currency code, and timezone</li>
            <li>Shopify OAuth offline access tokens and rotating refresh tokens to authenticate background API calls</li>
          </ul>

          <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", marginBottom: "8px" }}>
            B. Product & Media Metadata
          </h3>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <li>Shopify Product IDs, titles, handles, and total image counts</li>
            <li>Image IDs, original URLs on Shopify CDN, filenames, mime types, and original byte sizes</li>
            <li>Optimized image URLs, dimensions (width/height), format (WebP, AVIF, JPEG, PNG), and compression savings percentage</li>
            <li>Image alt text historical records for accessibility audits</li>
          </ul>

          <h3 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", marginBottom: "8px" }}>
            C. Subscription & Plan Data
          </h3>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <li>Shopify App Subscription ID and active plan tier (FREE, PRO, or GROWTH)</li>
            <li>Monthly usage counters (total optimized images processed within the active billing cycle)</li>
            <li>Subscription billing status (Active, Pending, Cancelled)</li>
          </ul>

          {/* Section 2 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            2. How We Use and Process Data
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            We strictly use collected information to:
          </p>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <li>Download, compress, convert, and replace product and store media files at your explicit instruction</li>
            <li>Enforce plan boundaries and display transparent real-time optimization analytics</li>
            <li>Trigger automatic compression upon new product uploads when enabled in your store settings</li>
            <li>Maintain an audit log of space saved and optimization history</li>
          </ul>

          {/* Section 3 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            3. Image Processing & Third-Party Infrastructure
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            Our infrastructure is designed with security and data minimization at every layer:
          </p>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <li><strong>Shopify Platform:</strong> All media operations are performed using official Shopify GraphQL APIs and Staged Upload endpoints. Optimized assets are uploaded directly back to your Shopify CDN.</li>
            <li><strong>Database Hosting:</strong> Application state, session tokens, and metadata are persisted in secure, encrypted-at-rest PostgreSQL databases hosted via Neon/AWS.</li>
            <li><strong>Local Server Processing:</strong> Images are processed in transient server memory using <code>libvips / sharp</code>. Uncompressed buffers are discarded immediately following compression and upload. We do not maintain an external repository of your raw image files.</li>
          </ul>

          {/* Section 4 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            4. Data Security Practices
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            We implement strict security standards:
          </p>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <li>All external network requests occur over encrypted HTTPS / TLS connections.</li>
            <li>Shopify OAuth tokens are protected via rotating offline access tokens where enabled.</li>
            <li>Strict multi-tenant shop isolation ensures no store can ever view or modify another store&apos;s assets or analytics.</li>
            <li>Server-side request forgery (SSRF) filters and decompression bomb bounds protect server infrastructure.</li>
          </ul>

          {/* Section 5 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            5. Data Retention, Uninstallation & Deletion Rights
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            <strong>Upon Uninstallation:</strong> When you uninstall the App from your Shopify store, Shopify triggers an <code>app/uninstalled</code> webhook. Our systems immediately delete your active sessions, revoke OAuth credentials, cancel pending background jobs, and mark the store inactive.
          </p>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            <strong>Mandatory GDPR Erasure (Shop Redact):</strong> 48 hours following uninstallation, Shopify issues a <code>shop/redact</code> compliance webhook. In response, all historical optimization records, product mappings, and store settings associated with your shop are permanently purged or anonymized.
          </p>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <strong>Customer Data Requests:</strong> Because our application does not store retail customer personal records, when a customer submits a data request or erasure request under GDPR/CCPA, our verified compliance webhooks immediately confirm that no consumer records exist.
          </p>

          {/* Section 6 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            6. Changes to this Privacy Policy
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            We may update this Privacy Policy from time to time to reflect operational or regulatory changes. Any modifications will be posted directly to this page with an updated &quot;Last Updated&quot; date.
          </p>

          {/* Section 7 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            7. Contact Information
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            For privacy inquiries, data deletion requests, or questions regarding our compliance practices, please contact:
          </p>
          <div
            style={{
              padding: "16px 20px",
              backgroundColor: "#f1f5f9",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              fontSize: "14px",
              color: "#1e293b",
            }}
          >
            <div><strong>Application Operator:</strong> {operatorName}</div>
            {legal.supportEmail && (
              <div style={{ marginTop: "4px" }}><strong>Contact Email:</strong> {legal.supportEmail}</div>
            )}
            {legal.businessAddress && (
              <div style={{ marginTop: "4px" }}><strong>Physical Address:</strong> {legal.businessAddress}</div>
            )}
            {!legal.supportEmail && (
              <div style={{ marginTop: "4px" }}>
                <strong>Support Channel:</strong> Please reach out via the support details listed on the Image Optimizer app listing in Shopify Admin.
              </div>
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
