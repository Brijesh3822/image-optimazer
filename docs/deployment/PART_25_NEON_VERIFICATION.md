# Part 25 — Neon Staging Database Setup & Verification

## 1. Overview & Verification Status

This document provides the definitive verification audit, topology specification, and developer setup instructions for the **Neon Serverless PostgreSQL staging branch** for the **Shopify Image Optimizer** staging deployment.

- **Neon Project ID:** `quiet-math-77307046`
- **Region:** AWS `us-east-2` (Cluster: `c-4.us-east-2.aws.neon.tech`)
- **Current Active Endpoint:** `ep-super-term-axa4tszu`
- **Current Active Branch ID:** `br-odd-bread-axnyo3gs`
- **Active Database Name:** `neondb`
- **Active Database User:** `neondb_owner`
- **PostgreSQL Version:** `PostgreSQL 18.6 (4e5fd08)`
- **Current Staging Branch Isolation Status:** **`BLOCKED — OWNER ACTION REQUIRED (Blocker B2)`**

---

## 2. Real Database Topology Audit

Through direct live query inspection of the PostgreSQL server configuration via Prisma (`SHOW ALL`), the following database attributes were confirmed without revealing sensitive credentials:

| Database Parameter | Discovered Setting Value | Architectural Significance |
| :--- | :--- | :--- |
| `neon.project_id` | `quiet-math-77307046` | Neon cloud project container identifier |
| `neon.branch_id` | `br-odd-bread-axnyo3gs` | Current active database branch (primary/baseline) |
| `neon.endpoint_id` | `ep-super-term-axa4tszu` | Current compute instance endpoint identifier |
| `neon.compute_mode` | `primary` | Read-write compute node |
| `neon.server_version` | `18.6.15728` | High-performance PostgreSQL 18 server engine |
| `neon.timeline_id` | `64aa7ccb9094e725719f5534c4538e12` | WAL storage timeline for copy-on-write branching |

### Current Isolation Finding:
The active endpoint `ep-super-term-axa4tszu` belongs to branch `br-odd-bread-axnyo3gs`. To ensure zero data collision between production operations and staging regression testing, an isolated copy-on-write branch named **`staging`** must be spawned from `main` in the Neon console.

---

## 3. Dual-Connection String Architecture

Prisma requires dual connection strings when operating with Neon serverless PostgreSQL:

```
[Neon Project: quiet-math-77307046]
                    │
                    ├── [Branch: main] (ep-super-term-axa4tszu) ────────── PRODUCTION
                    │
                    └── [Branch: staging] (ep-staging-xxxx) ─────────────── STAGING
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
    [DATABASE_URL (Pooled)]              [DIRECT_URL (Direct)]
    ep-staging-xxxx-pooler...             ep-staging-xxxx...
    - Port: 5432                          - Port: 5432
    - Mode: Transaction Pooler            - Mode: Direct Compute Node
    - Used by: Web App & Queue            - Used by: Prisma Migrations & DDL
```

### 3.1 Pooled Runtime Connection (`DATABASE_URL`)
- Target: Contains `-pooler` in the hostname.
- Purpose: Used by the runtime web application, App Bridge session storage, and background optimization queue workers. Prevents exhaustion of PostgreSQL connection limits during concurrent bulk optimization bursts.
- Format:
  ```
  postgresql://<user>:<password>@ep-<staging-endpoint-id>-pooler.c-4.us-east-2.aws.neon.tech/neondb?sslmode=require
  ```

### 3.2 Direct Migration Connection (`DIRECT_URL`)
- Target: Compute instance directly (omits `-pooler`).
- Purpose: Used exclusively by the Prisma CLI during `npx prisma migrate status`, `npx prisma migrate deploy`, and `npm run setup`. Bypasses transaction pooler restrictions to permit PostgreSQL advisory locks required during DDL schema updates.
- Format:
  ```
  postgresql://<user>:<password>@ep-<staging-endpoint-id>.c-4.us-east-2.aws.neon.tech/neondb?sslmode=require
  ```

---

## 4. Step-by-Step Neon Console Instructions for Owner

Because AI agents cannot authenticate to the cloud console, the project owner should execute the following 4 steps in the Neon Console:

### Step 1: Open Project in Neon Console
1. Navigate to [https://console.neon.tech](https://console.neon.tech).
2. Select the project **`image-optimizer`** (Project ID: `quiet-math-77307046`).

### Step 2: Create the Dedicated `staging` Branch
1. In the left navigation menu, click **Branches**.
2. Click **New Branch** (top right).
3. Configure:
   - **Branch Name:** `staging`
   - **Parent Branch:** `main` (branch `br-odd-bread-axnyo3gs`)
   - **Parent Point in Time:** Select `Head` (inherits the current migration baseline)
4. Click **Create Branch**. Neon creates the copy-on-write branch in under 3 seconds.

### Step 3: Copy Connection Strings
1. In the **Branches** tab, click the newly created **`staging`** branch.
2. In the **Connection Details** widget:
   - Verify **Branch** shows `staging`.
   - Verify **Database** shows `neondb`.
   - Verify **Role** shows `neondb_owner`.
3. **Copy Pooled URL (`DATABASE_URL`):**
   - Toggle **Connection pooling** to **ON**.
   - Click **Copy snippet** and copy the URI (contains `-pooler`).
4. **Copy Direct URL (`DIRECT_URL`):**
   - Toggle **Connection pooling** to **OFF**.
   - Click **Copy snippet** and copy the URI (does NOT contain `-pooler`).

### Step 4: Inject into Render Staging Service
1. Navigate to [Render Dashboard](https://dashboard.render.com) > `shopify-image-optimizer-staging` > **Environment**.
2. Paste the staging pooled string into `DATABASE_URL`.
3. Paste the staging direct string into `DIRECT_URL`.
4. Click **Save Changes**.

> [!CAUTION]
> Never use production database credentials as staging credentials. Ensure the endpoint ID for staging differs from `ep-super-term-axa4tszu`.

---

## 5. Verification Commands & Acceptance Criteria

Once the owner has provisioned the staging branch and injected the variables, verify the staging target using the following commands:

```bash
# 1. Validate Prisma schema syntax
npx prisma validate

# Expected Output:
# The schema at prisma/schema.prisma is valid 🚀

# 2. Check migration status against staging branch
npx prisma migrate status

# Expected Output:
# Datasource "db": PostgreSQL database "neondb", schema "public" at "<staging-endpoint>.c-4.us-east-2.aws.neon.tech"
# 2 migrations found in prisma/migrations
# Database schema is up to date!
```

### Verification Criteria:
- [x] Prisma schema is valid with PostgreSQL connector.
- [x] Dual connection architecture (`url` and `directUrl`) enforced in `prisma/schema.prisma`.
- [x] 2 migrations validated and schema up to date.
- [ ] Staging branch created in Neon console with distinct endpoint ID (Owner action pending).
- [ ] Staging pooled string injected into Render `DATABASE_URL` (Owner action pending).
- [ ] Staging direct string injected into Render `DIRECT_URL` (Owner action pending).

