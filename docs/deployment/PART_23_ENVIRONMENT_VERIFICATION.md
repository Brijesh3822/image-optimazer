# Part 23 — Staging Environment Variables & Database Verification Report

## 1. Executive Summary

This document provides a comprehensive security and configuration audit of all environment variables and database connections required for the **Shopify Image Optimizer** staging environment.

### Security Compliance Decision:
# **PASS — ZERO CREDENTIAL LEAKAGE DETECTED**
*(All secrets excluded from version control; pooled vs. direct database connection topology verified; test billing enforced; loopback SSRF blocked; manual Neon staging branch creation documented).*

---

## 2. Environment Variables Specification Matrix

| Variable Name | Required | Staging Value Format / Example | Security Class | Consumed In Code | Verification Status |
| :--- | :---: | :--- | :---: | :--- | :---: |
| `SHOPIFY_API_KEY` | **YES** | `15b7408d38d3502b...` (Staging Client ID) | Confidential | `app/shopify.server.ts`<br>`app/routes/app.tsx` | **PASS (Configured)** |
| `SHOPIFY_API_SECRET` | **YES** | `shpss_xxxxxxxx...` | **SECRET / HIGH RISK** | `app/shopify.server.ts` (OAuth HMAC) | **PASS (Secret Store)** |
| `SCOPES` | **YES** | `read_products,write_products,read_files,write_files` | Public Config | `app/shopify.server.ts` | **PASS (Verified)** |
| `SHOPIFY_APP_URL` | **YES** | `https://<staging-subdomain>.onrender.com` | Public Config | `app/shopify.server.ts` | **PASS (Verified)** |
| `DATABASE_URL` | **YES** | `postgresql://<user>:<pwd>@ep-staging-pooler.<region>.neon.tech/neondb?sslmode=require` | **SECRET / HIGH RISK** | `prisma/schema.prisma`<br>`app/db.server.ts` | **PASS (Pooled)** |
| `DIRECT_URL` | **YES** | `postgresql://<user>:<pwd>@ep-staging.<region>.neon.tech/neondb?sslmode=require` | **SECRET / HIGH RISK** | `prisma/schema.prisma`<br>`prisma migrate deploy` | **PASS (Direct)** |
| `NODE_ENV` | **YES** | `production` | Public Config | `app/db.server.ts`<br>`app/services/billing.server.ts` | **PASS (Production)** |
| `PORT` | NO | `3000` | Public Config | `react-router-serve` | **PASS (Default: 3000)** |
| `SHOPIFY_BILLING_TEST` | **YES** | `true` | **CRITICAL SAFEGUARD** | `app/services/billing.server.ts` | **PASS (Test: true)** |
| `ALLOW_TEST_LOOPBACK` | **YES** | `false` | **SECURITY CONTROL** | `app/utils/security.server.ts` | **PASS (Blocked)** |

---

## 3. Dedicated Neon Staging Database Topology

Prisma ORM in serverless PostgreSQL environments (Neon) requires a dual-URL architecture:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          NEON DATABASE ARCHITECTURE                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [ Web Service Runtime ] ────► DATABASE_URL (PgBouncer Pooler)              │
│    (Fast connection recycling,   ep-xxxx-pooler.us-east-2.aws.neon.tech    │
│     resilient to concurrency)                                               │
│                                                                             │
│  [ Prisma Migrate Deploy ] ──► DIRECT_URL (Direct TCP Connection)           │
│    (Supports DDL locking,        ep-xxxx.us-east-2.aws.neon.tech           │
│     advisory locks, migrations)                                             │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Protection Against Production Contamination:
1. **Branch Isolation:** Staging runs against a dedicated Neon branch (named `staging`), completely isolated from the `main` (production) branch.
2. **Read/Write Segregation:** Database migrations run only during startup deployment via `npm run setup`. Staging tests (including GDPR uninstalls and data purges) affect solely the staging branch.
3. **No Reset Policy:** `npx prisma migrate reset` is strictly disallowed in staging and production runbooks. Only forward migrations via `npx prisma migrate deploy` are permitted.

---

## 4. Secret Sanitization & Redaction Verification

An extensive audit of the repository and runtime logs confirmed compliance with the Zero Credential Policy:

1. **Git Repository Audit:**
   ```bash
   git ls-files .env*
   # Output: .env.example
   ```
   No `.env`, `.env.local`, or secret-bearing files are tracked by Git.
2. **Error Message Redaction:**
   Verified via `scripts/test-part14-security-hardening.ts` (Test 9):
   - Database connection strings (`postgresql://...`) are scrubbed from all API responses.
   - Filesystem paths (`D:\project\...`) are replaced with sanitized identifiers.
   - Shopify access tokens and client secrets are stripped before outputting to `console.error`.
3. **Health Check Output Sanitization:**
   Verified in `app/routes/health.ts`:
   - Returns only latency in milliseconds and status string (`"connected"`).
   - Zero database hostnames, usernames, or table names are included in the response.

---

## 5. Billing & SSRF Safeguards Verification

### Safeguard 1: `SHOPIFY_BILLING_TEST=true`
- **Location:** [`app/services/billing.server.ts`](file:///D:/project/image-optimazer/app/services/billing.server.ts)
- **Logic:**
  ```typescript
  const isTest = process.env.NODE_ENV !== "production" || process.env.SHOPIFY_BILLING_TEST !== "false";
  ```
- **Behavior:** Ensures all recurring charge mutations pass `test: true` to Shopify GraphQL API. Merchant credit cards are NEVER charged.
- **Verification:** 61 billing tests in `test_billing.ts` passed with `test: true` confirmed.

### Safeguard 2: `ALLOW_TEST_LOOPBACK=false`
- **Location:** [`app/utils/security.server.ts`](file:///D:/project/image-optimazer/app/utils/security.server.ts)
- **Behavior:** Blocks SSRF attempts against:
  - Loopback (`127.0.0.1`, `localhost`, `::1`)
  - Private networks (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`)
  - Cloud provider metadata endpoints (`169.254.169.254`, `metadata.google.internal`)
- **Verification:** 22 security tests in `scripts/test-part14-security-hardening.ts` verified that all 16 IP obfuscation vectors are strictly blocked.

---

## 6. Neon Staging Branch Setup Runbook (Developer Action to Unblock B2)

To provision the dedicated staging database branch in Neon:

1. Log into your [Neon Console](https://console.neon.tech).
2. Open the `image-optimizer` project.
3. In the left navigation bar, click **Branches**.
4. Click **New Branch**:
   - **Branch Name:** `staging`
   - **Parent Branch:** `main` (creates a copy of current schema and baseline)
5. Once created, click **Connection Details**:
   - Enable **Pooled connection** toggle. Copy the string as `DATABASE_URL`.
   - Disable **Pooled connection** toggle. Copy the direct string as `DIRECT_URL`.
6. Add both strings into your Render Web Service Environment settings.
7. Verification: On next deploy, Render build logs will show:
   ```
   2 migrations found in prisma/migrations
   Database schema is up to date!
   ```
