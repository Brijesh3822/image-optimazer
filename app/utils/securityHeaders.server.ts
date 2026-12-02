/**
 * Security headers utility for Shopify embedded applications.
 *
 * Configures headers to prevent MIME sniffing, clickjacking from unauthorized origins,
 * and data injection, while preserving Shopify Admin framing and App Bridge compatibility.
 */
const VALID_SHOP_DOMAIN_RE = /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i;

export function getSecurityHeaders(shopDomain?: string, options?: { isApi?: boolean; noStore?: boolean }): HeadersInit {
  const safeShopDomain = shopDomain && VALID_SHOP_DOMAIN_RE.test(shopDomain.trim()) ? shopDomain.trim().toLowerCase() : undefined;

  // Allow framing only by Shopify Admin and validated store domain
  const frameAncestors = safeShopDomain
    ? `frame-ancestors https://${safeShopDomain} https://*.myshopify.com https://admin.shopify.com;`
    : `frame-ancestors https://*.myshopify.com https://admin.shopify.com;`;

  const csp = options?.isApi
    ? "default-src 'none'; frame-ancestors 'none';"
    : `${frameAncestors} default-src 'self' https: data: blob:; script-src 'self' https://cdn.shopify.com 'unsafe-inline'; style-src 'self' https://cdn.shopify.com 'unsafe-inline'; img-src 'self' https: data: blob:;`;

  const headers: Record<string, string> = {
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Content-Security-Policy": csp,
  };

  if (options?.isApi || options?.noStore) {
    headers["Cache-Control"] = "no-store, no-cache, must-revalidate, private";
  }

  return headers;
}

/**
 * Attaches standard security headers to a Response object or Headers instance.
 */
export function addSecurityHeaders(
  response: Response,
  shopDomain?: string,
  options?: { isApi?: boolean; noStore?: boolean }
): Response {
  const headers = getSecurityHeaders(shopDomain, options);
  for (const [key, value] of Object.entries(headers)) {
    if (!response.headers.has(key)) {
      response.headers.set(key, value);
    }
  }
  return response;
}

/**
 * Attaches standard security headers directly onto a Headers bag (e.g. React Router SSR document headers).
 */
export function applySecurityHeadersToHeaders(
  responseHeaders: Headers,
  shopDomain?: string,
  options?: { isApi?: boolean; noStore?: boolean }
): Headers {
  const headers = getSecurityHeaders(shopDomain, options);
  for (const [key, value] of Object.entries(headers)) {
    if (!responseHeaders.has(key)) {
      responseHeaders.set(key, value);
    }
  }
  return responseHeaders;
}

/**
 * Convenience helper for API route JSON responses with security headers applied consistently.
 */
export function secureJsonResponse(
  data: unknown,
  init?: ResponseInit,
  shopDomain?: string
): Response {
  const response = Response.json(data, init);
  return addSecurityHeaders(response, shopDomain, { isApi: true, noStore: true });
}
