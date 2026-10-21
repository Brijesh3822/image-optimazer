# Production Security & Multi-Tenant Audit

**Project:** Shopify Image Optimizer  
**Audit Standard:** [Shopify App Security Requirements](https://shopify.dev/docs/apps/build/security) & OWASP Top 10  
**Audit Date:** October 21, 2026  
**Auditor:** Antigravity Engineering  
**Test Suite:** `scripts/test-part14-security-hardening.ts` (22/22 Tests Passed)

---

## 1. Executive Summary

A comprehensive security audit of the **Shopify Image Optimizer** codebase was conducted covering multi-tenancy, authorization, authentication token safety, webhook HMAC verification, SSRF vulnerabilities, denial-of-service risks, credential disclosure, and rate limiting.

All automated security tests executed with **100% pass rate (22/22 tests passed)**.

---

## 2. Authentication, OAuth & Session Token Security

1. **OAuth Implementation:** Handled via `@shopify/shopify-app-react-router` adhering to the official Shopify App Bridge embedded OAuth flow.
2. **Rotating Refresh Tokens:**
   - In [`app/shopify.server.ts`](file:///d:/project/image-optimazer/app/shopify.server.ts), the template enables `future: { expiringOfflineAccessTokens: true }`.
   - The PostgreSQL `Session` table schema stores `accessToken`, `refreshToken`, and `refreshTokenExpires`. Tokens are automatically rotated before expiry, mitigating risks associated with long-lived static tokens.
3. **Session Verification on Protected Endpoints:**
   - Every API loader and action in `app/routes/api.*` invokes `await authenticate.admin(request)`.
   - Invalid, expired, or tampered session tokens immediately throw an unauthenticated response, preventing unauthorized access.

---

## 3. Strict Multi-Tenant Shop Isolation

A critical requirement of the Shopify App Store is ensuring that a merchant can never view, mutate, or delete another store's data:
- **Shop Scoping:** All database queries are explicitly scoped using `session.shop` (e.g., `where: { shop: session.shop }` or `where: { shop: { shopifyDomain: session.shop } }`).
- **Test Evidence (Test 1):**
  - Confirmed: Shop A cannot query or access Shop B's image records (`count === 0`).
  - Confirmed: Shop A cannot view or inspect Shop B's optimization jobs (`count === 0`).
  - Confirmed: Shop A cannot retry, cancel, or modify Shop B's optimization jobs (`updateMany` returned 0 affected records).

---

## 4. Webhook Integrity & Signature Verification

1. **HMAC Validation:** Every incoming webhook route (`webhooks.app.uninstalled.tsx`, `webhooks.products.create.tsx`, `webhooks.customers.data_request.tsx`, `webhooks.customers.redact.tsx`, `webhooks.shop.redact.tsx`) delegates signature verification to `authenticate.webhook(request)`.
2. **Timing-Safe Comparison:** The underlying Shopify API library verifies `X-Shopify-Hmac-Sha256` using constant-time cryptographic comparison, eliminating timing attack vectors. Requests with invalid or missing signatures are rejected with HTTP 401.
3. **Idempotency:** Webhook actions are designed to be idempotent; duplicate arrivals do not corrupt data or trigger multiple billing cancellations.

---

## 5. Server-Side Request Forgery (SSRF) Protection

Because the application downloads images from remote URLs to compress them, SSRF protection is mandatory to prevent attackers from querying internal cloud networks or metadata endpoints:
- **Filter Implementation:** Located in [`app/utils/security.server.ts`](file:///d:/project/image-optimazer/app/utils/security.server.ts) (`validateSafeDownloadUrl`).
- **Blocked Vectors (Test 2):**
  - `http://127.0.0.1/admin` (Loopback) — **BLOCKED**
  - `http://localhost:8080` (Localhost) — **BLOCKED**
  - `http://169.254.169.254/latest/meta-data/` (AWS/GCP/Azure Cloud Metadata) — **BLOCKED**
  - `http://10.0.0.1/internal` (Class A Private Network) — **BLOCKED**
  - `http://172.16.0.1/secret` (Class B Private Network) — **BLOCKED**
  - `http://192.168.1.1/router` (Class C Private Network) — **BLOCKED**
  - `http://[::1]/` (IPv6 Loopback) — **BLOCKED**
  - `http://2130706433/` (Integer-encoded 127.0.0.1) — **BLOCKED**
  - `http://0x7f000001/` (Hex-encoded 127.0.0.1) — **BLOCKED**
  - `http://0177.0.0.1/` (Octal-encoded 127.0.0.1) — **BLOCKED**
  - `http://metadata.google.internal` (GCP Metadata Hostname) — **BLOCKED**
  - Non-HTTP protocols (`file:///etc/passwd`, `gopher://`, `ftp://`) — **BLOCKED**
  - Legitimate Shopify CDN HTTPS URLs (`https://cdn.shopify.com/...`) — **ALLOWED**

---

## 6. Denial-of-Service & Decompression Bomb Defense

Uncontrolled image decoding can cause out-of-memory crashes:
- **Image Bounds (Test 3):**
  - Maximum dimension capped at 10,000 pixels (width/height).
  - Maximum total pixel resolution capped at 40,000,000 pixels (40 Megapixels).
  - Pathological images (e.g. 50,000px wide or decompression bombs) are rejected before buffer allocation in Sharp.

---

## 7. Rate Limiting & Abuse Prevention

- **Implementation:** [`app/services/rateLimiter.server.ts`](file:///d:/project/image-optimazer/app/services/rateLimiter.server.ts) enforces per-shop sliding-window rate limits.
- **Test Evidence (Test 4):**
  - Within limit: Requests 1 through 5 allowed.
  - Exceeding limit: 6th request blocked with HTTP 429 Too Many Requests and standard `Retry-After` headers.

---

## 8. Information Disclosure & Error Sanitization

- **Implementation:** [`app/utils/security.server.ts`](file:///d:/project/image-optimazer/app/utils/security.server.ts) (`sanitizeErrorMessage`).
- **Test Evidence (Test 9):**
  - Strips Prisma Client error messages, SQL fragments (`SELECT`, `INSERT`), table names, foreign key constraints, connection URLs (`DATABASE_URL`, `DIRECT_URL`), and authorization tokens before returning error responses to the client.
  - Client receives clean, actionable feedback without system architecture disclosures.

---

## 9. Security Headers

- Configured via `addDocumentResponseHeaders(request, responseHeaders)` in [`app/entry.server.tsx`](file:///d:/project/image-optimazer/app/entry.server.tsx).
- Enforces Content-Security-Policy (CSP) with `frame-ancestors https://*.myshopify.com https://admin.shopify.com` to prevent clickjacking while allowing embedded rendering inside Shopify Admin.
