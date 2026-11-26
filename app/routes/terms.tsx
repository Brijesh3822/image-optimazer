import type { MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { getLegalContactConfig } from "../utils/legalConfig.server";

export const meta: MetaFunction = () => {
  return [
    { title: "Terms of Service | Image Optimizer for Shopify" },
    {
      name: "description",
      content:
        "Terms of Service governing the use of the Image Optimizer Shopify application.",
    },
  ];
};

export const loader = async () => {
  return {
    legal: getLegalContactConfig(),
  };
};

export default function TermsOfService() {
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
              backgroundColor: "#fef3c7",
              color: "#92400e",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            Terms of Service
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
          Terms of Service
        </h1>
        <p style={{ fontSize: "16px", color: "#64748b", marginBottom: "32px" }}>
          Please review these Terms of Service (&quot;Terms&quot;) carefully before using the <strong>Image Optimizer</strong> application (&quot;the App&quot;) operated by <strong>{operatorName}</strong> (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;).
        </p>

        <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "24px" }}>
          {/* Section 1 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "24px", marginBottom: "12px" }}>
            1. Acceptance of Terms & Eligibility
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            By installing the App from the Shopify App Store or accessing our services, you agree to be bound by these Terms and our Privacy Policy. If you are entering into these Terms on behalf of an entity or business, you represent and warrant that you possess the authority to bind such entity. You must maintain an active, valid Shopify merchant account in good standing.
          </p>

          {/* Section 2 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            2. Description of Service
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            The App provides digital image compression, format conversion (including WebP and AVIF formats), bulk file processing, and image metadata analysis for files stored within your Shopify store admin. We reserve the right to modify, enhance, or deprecate specific features with reasonable notice.
          </p>

          {/* Section 3 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            3. Image Optimization, Quality & File Replacement
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            <strong>Optimization Nature:</strong> Compression algorithms (including WebP and AVIF encoding) alter the byte structure of your image files to reduce file weight. While our default presets are tuned to prevent human-perceptible degradation, you acknowledge that compression involves lossy or lossless digital transformation.
          </p>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            <strong>File Replacement on Shopify CDN:</strong> When you execute manual, bulk, or automated image replacement, the App updates the corresponding file record in your Shopify store. Because files are updated in-place on Shopify&apos;s CDN, <strong>you are solely responsible for maintaining offline, uncompressed master backup copies of critical brand graphics and high-resolution photography</strong>.
          </p>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <strong>Safety Safeguards:</strong> Our optimizer includes automated safety checks. If an optimized version produces a larger file size than the original asset, our systems automatically skip replacing the image.
          </p>

          {/* Section 4 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            4. Plans, Billing & Quotas
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            <strong>Shopify Billing:</strong> All billing, invoicing, trial periods, and subscriptions are processed exclusively through Shopify&apos;s App Subscription API. Recurring charges occur on a standard 30-day billing cycle managed by Shopify.
          </p>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            <strong>Tier Limits:</strong> Each plan level includes a specific monthly image optimization allowance:
          </p>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            <li><strong>Free Tier:</strong> 100 optimized images per monthly cycle, manual/bulk WebP/JPEG/PNG.</li>
            <li><strong>Pro Tier ($9.99/mo):</strong> 1,000 images per monthly cycle, WebP/AVIF, automated new upload optimization, priority queue.</li>
            <li><strong>Growth Tier ($29.99/mo):</strong> 5,000 images per monthly cycle, WebP/AVIF, automated optimization, dedicated worker throughput.</li>
          </ul>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <strong>Overage & Gating:</strong> Once your monthly quota is exhausted, further optimization requests are paused until your billing cycle resets or you upgrade your subscription. Unused monthly image quotas do not roll over to subsequent months.
          </p>

          {/* Section 5 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            5. Acceptable Use Policy
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            You agree not to use the App to process:
          </p>
          <ul style={{ paddingLeft: "24px", fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            <li>Images that infringe upon copyrights, trademarks, or proprietary rights of third parties</li>
            <li>Unlawful, harassing, defamatory, or prohibited material violating Shopify&apos;s Acceptable Use Policy</li>
            <li>Decompression bombs, corrupt payloads, or scripts engineered to disrupt server infrastructure</li>
            <li>Excessive, automated scraping or denial-of-service traffic outside documented API boundaries</li>
          </ul>

          {/* Section 6 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            6. Service Availability & Third-Party Dependencies
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            The App relies on third-party infrastructure, including the Shopify Admin API, Shopify CDN, cloud networks, and database providers. While we strive for high uptime and rapid queue execution, we do not warrant that service operations will be uninterrupted, error-free, or exempt from external latency during peak global traffic events.
          </p>

          {/* Section 7 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            7. Disclaimer of Warranties & Limitation of Liability
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "12px" }}>
            THE APP IS PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE DISCLAIM ALL WARRANTIES, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          </p>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            IN NO EVENT SHALL <strong>{operatorName}</strong> BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES (INCLUDING LOSS OF PROFITS, DATA LOSS, STORE DOWNTIME, OR REPLACEMENT COSTS) ARISING FROM THE USE OR INABILITY TO USE THE APP. OUR TOTAL AGGREGATE LIABILITY SHALL NOT EXCEED THE TOTAL FEES PAID BY YOU FOR THE APP IN THE THREE (3) MONTHS PRECEDING THE CLAIM.
          </p>

          {/* Section 8 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            8. Termination
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            You may terminate these Terms at any time by uninstalling the App from your Shopify store admin. We reserve the right to suspend or terminate your access immediately if you breach any provision of these Terms or engage in abusive activity.
          </p>

          {/* Section 9 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            9. Governing Law & Jurisdiction
          </h2>
          <p style={{ fontSize: "15px", color: "#334155", marginBottom: "16px" }}>
            {legal.governingLaw
              ? `These Terms shall be governed by and construed in accordance with the laws of ${legal.governingLaw}, without regard to conflict of law principles.`
              : "These Terms shall be governed by applicable commercial and data protection laws in the app operator's jurisdiction, without prejudice to mandatory local consumer or merchant protections."}
          </p>

          {/* Section 10 */}
          <h2 style={{ fontSize: "20px", fontWeight: 700, color: "#1e293b", marginTop: "32px", marginBottom: "12px" }}>
            10. Contact Information
          </h2>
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
              <div style={{ marginTop: "4px" }}><strong>Support Email:</strong> {legal.supportEmail}</div>
            )}
            {legal.businessAddress && (
              <div style={{ marginTop: "4px" }}><strong>Address:</strong> {legal.businessAddress}</div>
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
