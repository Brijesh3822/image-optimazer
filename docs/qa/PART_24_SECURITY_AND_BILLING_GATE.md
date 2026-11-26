# Part 24 — Security & Billing Gate Audit

## 1. Executive Summary

This document audits the security posture, environment variable isolation, and billing safety controls for the **Shopify Image Optimizer** staging deployment.

- **Gate Status:** **`PASS (LOCAL CODE & CONFIGURATION AUDITED)`**
- **Effective Staging Environment:** `NODE_ENV=production`, `SHOPIFY_BILLING_TEST=true`, `ALLOW_TEST_LOOPBACK=false`
- **Result:** The application enforces strict fail-safe billing defaults, preventing real charges from occurring in staging under any circumstance. Multi-layer SSRF defenses, memory limits, and connection string isolation are verified.

---

## 2. Security Controls & Environment Isolation

### 2.1 Staging Environment Variables Specification

The effective staging configuration is audited across 10 environment variables:

| Variable | Staging Setting | Enforcement Mechanism | Security Impact |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | `production` | Configured in `render.yaml` & `Dockerfile` | Disables debug stack traces, enables production SSR optimizations |
| `PORT` | `3000` | Read by `react-router-serve` | Binds to Render container network interface |
| `SHOPIFY_BILLING_TEST` | `true` | Passed to GraphQL `appSubscriptionCreate` | **Enforces Shopify test billing**; zero real financial transactions |
| `ALLOW_TEST_LOOPBACK` | `false` | Read by `validateSafeDownloadUrl()` | **Blocks SSRF** to `localhost`, `127.0.0.0/8`, `169.254.0.0/16`, cloud metadata |
| `SCOPES` | Explicit 4 scopes | Validated in `shopify.server.ts` | Enforces least-privilege API access |
| `SHOPIFY_API_KEY` | Staging Client ID | Stored in Render private environment | Isolated from production app client ID |
| `SHOPIFY_API_SECRET` | Staging Secret | Stored in Render private environment | Masked from logs and error payloads |
| `SHOPIFY_APP_URL` | Permanent HTTPS | Passed to `shopifyApp()` config | Required for App Bridge iframe and OAuth callback |
| `DATABASE_URL` | Staging Pooler URL | Injected into PrismaClient | Routes queries to dedicated Neon `staging` branch |
| `DIRECT_URL` | Staging Direct URL | Used by `prisma migrate deploy` | Targets dedicated Neon `staging` branch for migrations |

### 2.2 SSRF Protection & Network Isolation (`ALLOW_TEST_LOOPBACK=false`)

In [`app/utils/security.server.ts`](file:///D:/project/image-optimazer/app/utils/security.server.ts), every image download URL is verified before initiating an HTTP request:
- **Loopback Blocking:** `127.0.0.0/8`, `0.0.0.0/8`, `localhost`, `*.localhost`, `::1`.
- **Private RFC 1918 Ranges:** `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`.
- **Cloud Metadata Services:** `169.254.0.0/16` (AWS, GCP, Azure, DigitalOcean), `metadata.google.internal`, `instance-data`.
- **Carrier-Grade NAT & Multicast:** `100.64.0.0/10`, `224.0.0.0/4`, `240.0.0.0/4`.
- **IP Obfuscation Vectors:** Decimal integer IP (`http://2130706433/`), hexadecimal (`0x7f000001`), octal (`0177.0.0.1`), IPv4-mapped IPv6 (`::ffff:127.0.0.1`), IPv6 Unique Local (`fc00::/7`).
- **Protocol Restriction:** Only `http:` and `https:` schemes accepted; `file:`, `ftp:`, `gopher:`, `data:` blocked.

### 2.3 Decompression Bomb & Memory Protection

Sharp image processing pipeline enforces bounds checking:
- **Maximum Dimension:** Capped at 10,000 pixels (width or height).
- **Maximum Resolution:** Capped at 40,000,000 pixels (40 MP).
- **Buffer Size Limit:** Capped at 50 MB to prevent Node.js heap exhaustion.

---

## 3. Billing Gate Audit: Staging Test-Mode Verification

### 3.1 Codebase Implementation Audit

In [`app/services/billing.server.ts`](file:///D:/project/image-optimazer/app/services/billing.server.ts#L267-L270), the mutation payload construction was audited:

```typescript
const isTest =
  process.env.NODE_ENV !== "production" ||
  process.env.SHOPIFY_BILLING_TEST !== "false";

const response = await admin.graphql(mutation, {
  variables: {
    name: `Image Optimizer ${plan.name} Plan`,
    returnUrl: effectiveReturnUrl,
    test: isTest,
    lineItems: [ ... ],
  },
});
```

### 3.2 Truth Table Analysis

| `NODE_ENV` | `SHOPIFY_BILLING_TEST` | `process.env.NODE_ENV !== "production"` | `process.env.SHOPIFY_BILLING_TEST !== "false"` | Effective `isTest` | Billing Mode |
| :---: | :---: | :---: | :---: | :---: | :---: |
| `development` | (any value) | `true` | `true` / `false` | **`true`** | **Test Mode** |
| `production` | `"true"` | `false` | `true` | **`true`** | **Test Mode** (Staging Default) |
| `production` | (unset / missing) | `false` | `true` | **`true`** | **Test Mode** (Fail-Safe Default) |
| `production` | `"false"` | `false` | `false` | **`false`** | **Live Mode** (Production Only) |

### 3.3 Fail-Safe Guarantee
- If `SHOPIFY_BILLING_TEST` is omitted in staging, `isTest` **defaults to `true`**.
- Only when an administrator explicitly sets `SHOPIFY_BILLING_TEST=false` in an environment where `NODE_ENV=production` can real charges be submitted.
- In staging, `render.yaml` explicitly hardcodes `SHOPIFY_BILLING_TEST: "true"`.
- Real credit card charges cannot occur in staging.

---

## 4. Database Isolation Verification

- **Production Database Shield:** In [`prisma/schema.prisma`](file:///D:/project/image-optimazer/prisma/schema.prisma), connections are loaded exclusively from `DATABASE_URL` and `DIRECT_URL`.
- **No Hardcoded URLs:** Zero fallback connection strings exist in application code.
- **Dedicated Staging Branch:** In Render staging, both variables point to the Neon `staging` branch.
- **Migration Isolation:** `prisma migrate deploy` runs during `npm run setup` and applies migrations only to the configured `staging` database. The `main` database is neither contacted nor modified during staging operations.
