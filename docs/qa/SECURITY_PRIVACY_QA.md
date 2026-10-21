# Security and Privacy Quality Assurance Audit

**Project:** Shopify Image Optimizer (`image-optimazer`)  
**Audit Date:** October 21, 2026  
**Auditor:** Antigravity QA Engine  
**Evidence Source:** `scripts/test-part14-security-hardening.ts`, `scripts/test-privacy-webhooks.ts`, Code Inspection  

---

## 1. Executive Security Summary

The application implements defense-in-depth across multi-tenancy, server-side request forgery (SSRF), image decompression bombs, rate limiting, secret masking, and mandatory GDPR compliance. All security policies are enforced on the server.

---

## 2. Multi-Tenant Shop Isolation

| Test ID | Test Scenario | Expected Behavior | Actual Behavior | Evidence / Result |
| :--- | :--- | :--- | :--- | :---: |
| **SEC-01** | Cross-Shop Image Record Access | Shop A cannot query, read, or list image records belonging to Shop B. | Prisma queries enforce `where: { shopId }` or `where: { shop }`. Cross-tenant lookup returns `null` or empty set. | **PASS** (`test-part14` Test 1) |
| **SEC-02** | Cross-Shop Optimization Job Access | Shop A cannot inspect active or historical optimization jobs of Shop B. | Job lookup enforces `where: { id, shopId }`. Cross-tenant lookup returns `null`. | **PASS** (`test-part14` Test 1) |
| **SEC-03** | Cross-Shop Job Mutation / Cancellation | Shop A cannot retry, cancel, or modify jobs owned by Shop B. | Mutation endpoints reject jobs not belonging to the authenticated shop. | **PASS** (`test-part14` Test 1) |
| **SEC-04** | Cross-Shop Analytics Segregation | Shop A metrics do not include any saved bytes or counts from Shop B. | Analytics queries aggregate exclusively on `shop = session.shop`. | **PASS** (`test_analytics.ts` & `test_billing.ts` Test 4) |

---

## 3. Server-Side Request Forgery (SSRF) Defense

All image download requests pass through `validateSafeDownloadUrl` in `app/utils/security.server.ts` before network calls:

| Attack Vector | Input Test Vector | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| IPv4 Loopback | `http://127.0.0.1/evil.png` | Blocked (Private IP) | Blocked | **PASS** |
| IPv4 Localhost Hostname | `http://localhost:3000/image.png` | Blocked (Private IP) | Blocked | **PASS** |
| AWS / Cloud Metadata | `http://169.254.169.254/latest/meta-data/` | Blocked (Link-Local / Metadata) | Blocked | **PASS** |
| Private Class A | `http://10.0.0.1/admin.png` | Blocked (RFC 1918 Private) | Blocked | **PASS** |
| Private Class B | `http://172.16.0.1/internal.jpg` | Blocked (RFC 1918 Private) | Blocked | **PASS** |
| Private Class C | `http://192.168.1.1/secret.png` | Blocked (RFC 1918 Private) | Blocked | **PASS** |
| IPv6 Loopback | `http://[::1]/leak.png` | Blocked (IPv6 Loopback) | Blocked | **PASS** |
| IPv6 Unspecified | `http://[::]/leak.png` | Blocked (IPv6 Unspecified) | Blocked | **PASS** |
| IPv6 Unique Local | `http://[fd00::1]/test.png` | Blocked (IPv6 ULA) | Blocked | **PASS** |
| IPv6 Link Local | `http://[fe80::1]/test.png` | Blocked (IPv6 Link Local) | Blocked | **PASS** |
| Decimal IP Obfuscation | `http://2130706433/test.png` (127.0.0.1) | Blocked (Decimal Loopback) | Blocked | **PASS** |
| Hexadecimal IP Obfuscation | `http://0x7f000001/test.png` (127.0.0.1) | Blocked (Hex Loopback) | Blocked | **PASS** |
| Octal IP Obfuscation | `http://0177.0.0.1/test.png` (127.0.0.1) | Blocked (Octal Loopback) | Blocked | **PASS** |
| File Protocol Scheme | `file:///etc/passwd` | Blocked (Disallowed Scheme) | Blocked | **PASS** |
| Gopher Scheme | `gopher://127.0.0.1:70/` | Blocked (Disallowed Scheme) | Blocked | **PASS** |
| Data URI Scheme | `data:text/html,<script>` | Blocked (Disallowed Scheme) | Blocked | **PASS** |
| Valid Shopify CDN | `https://cdn.shopify.com/s/files/1/prod.jpg` | Allowed (HTTPS Public CDN) | Allowed | **PASS** |

*All 16 SSRF attack vectors were verified blocked in automated suite `scripts/test-part14-security-hardening.ts` Test 2.*

---

## 4. Resource Exhaustion & Denial of Service (DoS) Defense

| Test ID | Security Control | Specification | Actual Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **DOS-01** | Decompression Bomb (Megapixels) | Limits maximum image pixel count to 25 Megapixels (`MAX_IMAGE_PIXELS`). 81 MP image rejected. | Rejected with descriptive dimension error before decoding. | **PASS** |
| **DOS-02** | Extreme Single Dimension | Maximum single dimension 10,000px (`MAX_IMAGE_DIMENSION`). 50,000px image rejected. | Rejected immediately. | **PASS** |
| **DOS-03** | Zero or Negative Dimensions | Dimensions `<= 0` rejected. | Rejected. | **PASS** |
| **DOS-04** | Maximum Download Payload | Download buffer capped at 20 MB (`MAX_IMAGE_SIZE_BYTES`). | Aborted on `Content-Length > 20MB` or stream byte count. | **PASS** |
| **DOS-05** | Server-Side Rate Limiter | Sliding window token bucket: 10/min for bulk, 30/min for settings, 60/min for single optimizer. | Exceeding calls return HTTP 429 with `Retry-After`. | **PASS** |
| **DOS-06** | Queue Retry Ceiling | Maximum retry count = 3 (`MAX_RETRIES`). | Jobs with `retryCount >= 3` rejected from further retries. | **PASS** |

---

## 5. Information Disclosure & Error Sanitization

| Test ID | Area | Expected Behavior | Actual Behavior | Status |
| :--- | :--- | :--- | :--- | :---: |
| **INFO-01** | Database Error Sanitization | Prisma query errors (table names, constraints, SQL syntax) masked from API responses. | Client receives generic message: `"Database operation failed. Please try again."` | **PASS** |
| **INFO-02** | Filesystem Path Masking | Local Windows/Linux paths (`D:\project\...`) stripped from error messages. | Client receives generic message: `"Internal processing error. Please contact support."` | **PASS** |
| **INFO-03** | Access Token Redaction | `shpat_` or `shpca_` tokens masked if caught in logs or errors. | Redacted with `[REDACTED_SHOPIFY_TOKEN]`. | **PASS** |
| **INFO-04** | Health Endpoint Leakage | `/health` endpoint does not expose credentials, hosts, or schema details. | Returns only `status: "healthy"` and `latencyMs`. | **PASS** |

---

## 6. Mandatory Shopify GDPR Compliance Webhooks

All 3 mandatory privacy webhooks are implemented and configured in `shopify.app.toml`:

### 6.1 `customers/data_request` (`/webhooks/customers/data_request`)
- **Authentication:** Validates Shopify HMAC header (`X-Shopify-Hmac-Sha256`). Invalid HMAC returns HTTP 401.
- **Payload Privacy:** Does not log customer email, phone, or name.
- **Response:** Returns HTTP 200 within 2 seconds. Informs Shopify that the application only optimizes product catalog assets and retains zero customer personal data.
- **Automated Evidence:** `scripts/test-privacy-webhooks.ts` Test 4 passed.

### 6.2 `customers/redact` (`/webhooks/customers/redact`)
- **Authentication:** Validates Shopify HMAC header.
- **Behavior:** Returns HTTP 200. Confirmed that the database contains 0 customer tables or records to redact.
- **Automated Evidence:** `scripts/test-privacy-webhooks.ts` Test 3 & 4 passed.

### 6.3 `shop/redact` (`/webhooks/shop/redact`)
- **Authentication:** Validates Shopify HMAC header.
- **Behavior:** Received 48 hours after app uninstallation. Permanently purges all shop records:
  - `prisma.optimizationJob.deleteMany({ where: { shopId } })`
  - `prisma.image.deleteMany({ where: { shopId } })`
  - `prisma.product.deleteMany({ where: { shopId } })`
  - `prisma.imageOptimization.deleteMany({ where: { shop } })`
  - `prisma.shopSettings.deleteMany({ where: { shopId } })`
  - `prisma.subscription.deleteMany({ where: { shopId } })`
  - `prisma.session.deleteMany({ where: { shop } })`
  - `prisma.shop.delete({ where: { shopifyDomain } })`
- **Shop Isolation Verification:** Purge is strictly scoped to the targeted store domain. Adjacent tenant stores retain 100% of their data without corruption.
- **Automated Evidence:** `scripts/test-privacy-webhooks.ts` Test 2 passed (Zero remnant data).

---

## 7. Security Conclusion

The security architecture satisfies all Shopify App Store requirements:
1. Zero retail customer PII is collected or stored.
2. Tenant data isolation is enforced at the database query level on every endpoint.
3. Network SSRF and file processing vulnerabilities are protected via strict validation before resource consumption.
4. HMAC validation protects webhook ingress points.
5. Error sanitization prevents leakage of internal infrastructure details.
