import { URL } from "node:url";

/**
 * Known trusted Shopify CDN and asset domains.
 */
export const TRUSTED_SHOPIFY_DOMAINS = [
  "cdn.shopify.com",
  "shopifycdn.com",
  "shopifycdn.net",
  "myshopify.com",
  "shopify.com",
  "shopify-assets.shopifycdn.com",
];

/**
 * Checks if an IPv4 address string (standard dotted-quad) falls within private, loopback, or metadata ranges.
 */
function isPrivateOrReservedIpv4(ip: string): { blocked: boolean; reason?: string } {
  const parts = ip.split(".").map((p) => {
    if (p.startsWith("0x") || p.startsWith("0X")) return parseInt(p, 16);
    if (p.startsWith("0") && p.length > 1) return parseInt(p, 8);
    return parseInt(p, 10);
  });

  if (parts.length !== 4 || parts.some((p) => isNaN(p) || p < 0 || p > 255)) {
    return { blocked: false };
  }

  const [a, b] = parts;

  // 0.0.0.0/8 (Current network)
  if (a === 0) {
    return { blocked: true, reason: "Access to 0.0.0.0/8 network is blocked (SSRF protection)." };
  }

  // 127.0.0.0/8 (Loopback)
  if (a === 127) {
    return { blocked: true, reason: "Access to loopback address (127.0.0.0/8) is blocked (SSRF protection)." };
  }

  // 10.0.0.0/8 (Private Class A)
  if (a === 10) {
    return { blocked: true, reason: "Access to private IP range 10.0.0.0/8 is blocked (SSRF protection)." };
  }

  // 172.16.0.0/12 (Private Class B: 172.16.0.0 - 172.31.255.255)
  if (a === 172 && b >= 16 && b <= 31) {
    return { blocked: true, reason: "Access to private IP range 172.16.0.0/12 is blocked (SSRF protection)." };
  }

  // 192.168.0.0/16 (Private Class C)
  if (a === 192 && b === 168) {
    return { blocked: true, reason: "Access to private IP range 192.168.0.0/16 is blocked (SSRF protection)." };
  }

  // 169.254.0.0/16 (Link-Local & Cloud Metadata Endpoints: AWS, GCP, Azure, DO)
  if (a === 169 && b === 254) {
    return { blocked: true, reason: "Access to link-local and cloud metadata endpoint (169.254.0.0/16) is blocked (SSRF protection)." };
  }

  // 100.64.0.0/10 (Carrier-Grade NAT: 100.64.0.0 - 100.127.255.255)
  if (a === 100 && b >= 64 && b <= 127) {
    return { blocked: true, reason: "Access to carrier-grade NAT IP range is blocked (SSRF protection)." };
  }

  // 198.18.0.0/15 (Benchmarking)
  if (a === 198 && (b === 18 || b === 19)) {
    return { blocked: true, reason: "Access to benchmark testing network is blocked (SSRF protection)." };
  }

  // 224.0.0.0/4 (Multicast: 224.0.0.0 - 239.255.255.255)
  if (a >= 224 && a <= 239) {
    return { blocked: true, reason: "Access to multicast address is blocked (SSRF protection)." };
  }

  // 240.0.0.0/4 (Reserved / Future Use)
  if (a >= 240) {
    return { blocked: true, reason: "Access to reserved IP space is blocked (SSRF protection)." };
  }

  return { blocked: false };
}

/**
 * Validates a download URL against SSRF (Server-Side Request Forgery) attacks.
 * Blocks loopback, private LAN, AWS/GCP/Azure cloud metadata, link-local, IPv6 loopback,
 * integer/hex/octal IP obfuscation, and dangerous protocols.
 */
export function validateSafeDownloadUrl(url: string): { valid: boolean; error?: string; parsedUrl?: URL } {
  if (!url || typeof url !== "string" || !url.trim()) {
    return { valid: false, error: "Image URL is required and must be a non-empty string." };
  }

  const trimmed = url.trim();

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return { valid: false, error: `Malformed URL: '${trimmed}' is not a valid URL.` };
  }

  // 1. Protocol check (only HTTP and HTTPS allowed)
  const protocol = parsedUrl.protocol.toLowerCase();
  if (protocol !== "http:" && protocol !== "https:") {
    return {
      valid: false,
      error: `Disallowed protocol '${protocol}'. Only HTTP and HTTPS protocols are permitted.`,
    };
  }

  let hostname = parsedUrl.hostname.toLowerCase();

  // Strip enclosing brackets for IPv6
  if (hostname.startsWith("[") && hostname.endsWith("]")) {
    hostname = hostname.slice(1, -1);
  }

  // 2. Reject empty hostname
  if (!hostname) {
    return { valid: false, error: "Invalid URL: Hostname is empty." };
  }

  // 3. Reject Localhost and known local/internal hostnames (unless explicitly allowed in dedicated mock tests)
  const isTestLoopbackAllowed = process.env.ALLOW_TEST_LOOPBACK === "true";

  if (!isTestLoopbackAllowed) {
    if (
      hostname === "localhost" ||
      hostname.endsWith(".localhost") ||
      hostname === "local" ||
      hostname.endsWith(".local") ||
      hostname === "internal" ||
      hostname.endsWith(".internal") ||
      hostname === "metadata.google.internal" ||
      hostname.endsWith(".metadata.google.internal") ||
      hostname === "instance-data"
    ) {
      return {
        valid: false,
        error: "Access to loopback or local internal hostnames is blocked for security (SSRF protection).",
      };
    }
  }

  // 4. Check decimal / integer IP obfuscation (e.g. http://2130706433/ or http://0x7f000001)
  if (/^(\d+|0x[0-9a-fA-F]+)$/.test(hostname)) {
    let num: number;
    if (hostname.startsWith("0x") || hostname.startsWith("0X")) {
      num = parseInt(hostname, 16);
    } else {
      num = parseInt(hostname, 10);
    }

    if (!isNaN(num) && num >= 0 && num <= 0xffffffff) {
      const a = (num >>> 24) & 0xff;
      const b = (num >>> 16) & 0xff;
      const c = (num >>> 8) & 0xff;
      const d = num & 0xff;
      const convertedIp = `${a}.${b}.${c}.${d}`;
      const check = isPrivateOrReservedIpv4(convertedIp);
      if (check.blocked) {
        return { valid: false, error: check.reason || "Access to numeric-encoded private IP is blocked (SSRF protection)." };
      }
    }
  }

  // 5. Check Dotted IPv4 (including octal/hex segments like 127.0.0.1, 0177.0.0.1, 0x7f.1)
  const ipv4Segments = hostname.split(".");
  if (ipv4Segments.length >= 2 && ipv4Segments.length <= 4) {
    const isAllNumericOrHex = ipv4Segments.every((s) => /^(0x[0-9a-fA-F]+|\d+)$/i.test(s));
    if (isAllNumericOrHex) {
      let fullIp = hostname;
      // Convert partial IP representations (e.g., 127.1 -> 127.0.0.1)
      if (ipv4Segments.length === 2) {
        fullIp = `${ipv4Segments[0]}.0.0.${ipv4Segments[1]}`;
      } else if (ipv4Segments.length === 3) {
        fullIp = `${ipv4Segments[0]}.${ipv4Segments[1]}.0.${ipv4Segments[2]}`;
      }

      const ipCheck = isPrivateOrReservedIpv4(fullIp);
      if (ipCheck.blocked && (!isTestLoopbackAllowed || !fullIp.startsWith("127."))) {
        return { valid: false, error: ipCheck.reason };
      }
    }
  }

  // 6. Check IPv6 (Loopback, Link-Local, Site-Local, IPv4-mapped IPv6)
  if (hostname === "::1" || hostname === "0:0:0:0:0:0:0:1" || hostname === "::") {
    return {
      valid: false,
      error: "Access to IPv6 loopback address (::1) is blocked (SSRF protection).",
    };
  }

  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  if (hostname.startsWith("::ffff:") || hostname.startsWith("0:0:0:0:0:ffff:")) {
    const v4Part = hostname.split(":").pop() || "";
    if (v4Part.includes(".")) {
      const check = isPrivateOrReservedIpv4(v4Part);
      if (check.blocked) {
        return { valid: false, error: check.reason || "Access to IPv4-mapped private IP is blocked (SSRF protection)." };
      }
    } else {
      return { valid: false, error: "Access to IPv4-mapped IPv6 address is blocked (SSRF protection)." };
    }
  }

  // IPv6 Unique Local (fc00::/7) and Link-Local (fe80::/10)
  if (
    hostname.startsWith("fc") ||
    hostname.startsWith("fd") ||
    hostname.startsWith("fe8") ||
    hostname.startsWith("fe9") ||
    hostname.startsWith("fea") ||
    hostname.startsWith("feb")
  ) {
    return {
      valid: false,
      error: "Access to IPv6 private/link-local address space is blocked (SSRF protection).",
    };
  }

  return { valid: true, parsedUrl };
}

/**
 * Validates image dimensions against decompression bombs and pathological sizes.
 * Max dimension limit: 10,000px width/height.
 * Max total pixels limit: 40,000,000 pixels (40 MP).
 */
export function validateImageDimensions(
  width: number,
  height: number,
  maxDimension: number = 10000,
  maxPixels: number = 40000000
): { valid: boolean; error?: string } {
  if (width <= 0 || height <= 0) {
    return {
      valid: false,
      error: `Invalid image dimensions: ${width}x${height}. Width and height must be positive integers.`,
    };
  }

  if (width > maxDimension || height > maxDimension) {
    return {
      valid: false,
      error: `Image dimension (${width}x${height}) exceeds the maximum allowed dimension of ${maxDimension}px to prevent memory exhaustion.`,
    };
  }

  const totalPixels = width * height;
  if (totalPixels > maxPixels) {
    return {
      valid: false,
      error: `Total image resolution (${totalPixels.toLocaleString()} pixels) exceeds safety limit of ${maxPixels.toLocaleString()} pixels (decompression bomb protection).`,
    };
  }

  return { valid: true };
}

/**
 * Sanitizes server error messages to prevent disclosing database internals,
 * SQL queries, filesystem paths, or credentials to client responses.
 */
export function sanitizeErrorMessage(err: unknown, defaultMessage = "An unexpected error occurred."): string {
  if (!err) return defaultMessage;

  const rawMessage = err instanceof Error ? err.message : String(err);

  // Mask sensitive credentials, tokens, connection URIs, and authorization values
  if (
    /access_?token|api_?secret|refresh_?token|bearer\s+|password|authorization:|cookie:|postgres(?:ql)?:\/\/|rediss?:\/\/|[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^@\s]+@|\bshpat_[a-z0-9_]+|\bshpss_[a-z0-9_]+|\bnpg_[a-z0-9_]+|SHOPIFY_API_SECRET/i.test(
      rawMessage
    )
  ) {
    return "An authorization or credential error occurred. Please refresh the page.";
  }

  // Mask sensitive database strings and stack signatures
  if (
    rawMessage.includes("PrismaClient") ||
    rawMessage.includes("SELECT ") ||
    rawMessage.includes("INSERT ") ||
    rawMessage.includes("UPDATE ") ||
    rawMessage.includes("DELETE ") ||
    rawMessage.includes("relation \"") ||
    rawMessage.includes("table \"") ||
    rawMessage.includes("column \"") ||
    rawMessage.includes("Unique constraint failed") ||
    rawMessage.includes("Foreign key constraint") ||
    rawMessage.includes("connection pool") ||
    rawMessage.includes("DATABASE_URL") ||
    rawMessage.includes("DIRECT_URL")
  ) {
    return "A database operation error occurred. Please retry your request.";
  }

  // Mask filesystem paths (Windows or Unix)
  if (rawMessage.includes(":\\") || rawMessage.includes("/node_modules/") || rawMessage.includes("/app/")) {
    return "A server resource error occurred. Please try again.";
  }

  // Cap length to prevent huge error payloads
  return rawMessage.slice(0, 300);
}
