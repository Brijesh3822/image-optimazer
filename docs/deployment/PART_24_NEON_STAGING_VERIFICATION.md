# Part 24 — Neon Staging Database Setup & Verification

## 1. Overview & Verification Status

This document establishes the architecture, isolation requirements, and step-by-step procedures for provisioning the dedicated **Neon Serverless PostgreSQL staging branch** for the **Shopify Image Optimizer** staging deployment.

- **Neon Project:** `image-optimizer` (Region: AWS `us-east-2`, cluster: `c-4.us-east-2.aws.neon.tech`)
- **Isolation Status:** **`BLOCKED — OWNER ACTION REQUIRED (Blocker B2)`**
- **Reason:** Neon branch creation requires developer credentials in the Neon Console (`console.neon.tech`). AI agents do not possess cloud console credentials or API tokens.

---

## 2. Database Topology & Isolation Architecture

### 2.1 Branch Isolation Model

Neon provides instant, copy-on-write database branching. Staging must operate on its own independent branch to protect merchant production data:

```
[Neon Project: image-optimizer]
             │
             ├── [Branch: main / production] ────────── PRODUCTION TRAFFIC ONLY
             │       - Live merchant sessions
             │       - Production image optimization logs
             │       - Real subscriptions
             │
             └── [Branch: staging] (Parent: main) ───── STAGING TRAFFIC ONLY
                     - Cloned initial schema baseline
                     - Staging dev store test sessions
                     - Test image optimization records
                     - Isolated test billing data
                     - Isolated automated test suites
```

### 2.2 Dual-Connection Architecture

Prisma requires two connection strings when connecting to serverless PostgreSQL:

1. **Runtime Connection (`DATABASE_URL`):**
   - Uses Neon's connection pooler endpoint (contains `-pooler` in the hostname).
   - Handles concurrent web requests, background job queue workers, and session management efficiently without exhausting database connection limits.
   - Format: `postgresql://<user>:<password>@ep-<endpoint-id>-pooler.<region>.aws.neon.tech/neondb?sslmode=require`
2. **Direct Migration Connection (`DIRECT_URL`):**
   - Connects directly to the compute instance (omits `-pooler`).
   - Required by Prisma CLI for `prisma migrate deploy`, `npx prisma migrate status`, and schema modifications that require advisory locking (which transaction poolers do not support).
   - Format: `postgresql://<user>:<password>@ep-<endpoint-id>.<region>.aws.neon.tech/neondb?sslmode=require`

### 2.3 Fail-Safe Guard Against Accidental Production Fallback

The codebase has been verified to enforce strict fail-safe behavior:
- In [`prisma/schema.prisma`](file:///D:/project/image-optimazer/prisma/schema.prisma):
  ```prisma
  datasource db {
    provider  = "postgresql"
    url       = env("DATABASE_URL")
    directUrl = env("DIRECT_URL")
  }
  ```
- In [`app/db.server.ts`](file:///D:/project/image-optimazer/app/db.server.ts):
  - PrismaClient initializes strictly from `process.env.DATABASE_URL`.
  - There are **no hardcoded fallbacks** to localhost or production endpoints.
  - If either variable is unset or invalid, the application throws an immediate, fatal initialization error rather than silently connecting to another database.
- Startup migrations target exclusively the staging database:
  - `startCommand: npm run setup && npm run start` runs `prisma migrate deploy`, which resolves `env("DIRECT_URL")`. In Render staging, this variable points to the staging endpoint.

---

## 3. Step-by-Step Neon Staging Setup Guide

The project owner should execute the following steps in the Neon console:

### Step 1: Log in to Neon Console
1. Navigate to [https://console.neon.tech](https://console.neon.tech).
2. Open the project **`image-optimizer`**.

### Step 2: Create the `staging` Branch
1. In the left navigation bar, click **Branches**.
2. Click **New Branch** in the upper right.
3. Configure the branch:
   - **Branch Name:** `staging`
   - **Parent Branch:** `main` (or default production branch)
   - **Parent Point in Time:** Select `Head` (to inherit the existing applied migration state)
4. Click **Create Branch**. Neon creates the isolated branch within seconds.

### Step 3: Copy Staging Connection Strings
1. In the **Branches** tab, select the newly created **`staging`** branch.
2. In the **Connection Details** widget on the branch overview page:
   - Ensure **Branch** is set to `staging`.
   - Ensure **Database** is set to `neondb`.
   - Ensure **Role** is set to `neondb_owner` (or your staging role).
3. **Obtain Pooled String (`DATABASE_URL`):**
   - Toggle **Connection pooling** to **ON**.
   - Copy the connection string (it will contain `-pooler`).
4. **Obtain Direct String (`DIRECT_URL`):**
   - Toggle **Connection pooling** to **OFF**.
   - Copy the direct connection string (it will NOT contain `-pooler`).

> [!WARNING]
> Never share, paste, or commit either connection string into Git repositories, issue trackers, pull requests, or chat interfaces.

### Step 4: Inject into Render Staging Service
1. Open the [Render Dashboard](https://dashboard.render.com).
2. Navigate to the `shopify-image-optimizer-staging` service > **Environment**.
3. Set:
   - `DATABASE_URL` = [Pooled Connection String from Step 3]
   - `DIRECT_URL` = [Direct Connection String from Step 3]
4. Click **Save Changes**. Render will automatically trigger a re-deploy with the new database configuration.

---

## 4. Verification & Acceptance Criteria

Once configured, verify the staging database isolation using the following criteria:

| Check | Expected Result | Verification Method |
| :--- | :--- | :--- |
| **Branch Existence** | Branch named `staging` visible in Neon console | Neon Console Branches view |
| **Endpoint Isolation** | Staging endpoint ID differs from production endpoint ID | Inspect hostnames in Render environment |
| **Migration Sync** | `prisma migrate deploy` reports 2 migrations found and schema up to date | Render build/deploy logs |
| **Database Connectivity** | `/health` returns HTTP 200 with `"services": {"database": {"status": "connected"}}` | `curl -i https://<staging-app>/health` |
| **Zero Production Impact** | Zero records written to `main` branch during staging operations | Inspect Neon metrics on `main` branch |
