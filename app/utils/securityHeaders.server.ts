/**
 * Security headers utility for Shopify embedded applications.
 *
 * Configures headers to prevent MIME sniffing, clickjacking from unauthorized origins,
 * and data injection, while preserving Shopify Admin framing and App Bridge compatibility.
 */
export function getSecurityHeaders(shopDomain?: string): HeadersInit {
  // Allow framing only by Shopify Admin and specific store domain
  const frameAncestors = shopDomain
    ? `frame-ancestors https://${shopDomain} https://*.myshopify.com https://admin.shopify.com;`
    : `frame-ancestors https://*.myshopify.com https://admin.shopify.com;`;

  return {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy": `${frameAncestors} default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval';`,
  };
}

/**
 * Attaches standard security headers to a Response object.
 */
export function addSecurityHeaders(response: Response, shopDomain?: string): Response {
  const headers = getSecurityHeaders(shopDomain);
  for (const [key, value] of Object.entries(headers)) {
    if (!response.headers.has(key)) {
      response.headers.set(key, value);
    }
  }
  return response;
}
