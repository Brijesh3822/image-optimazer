# Staging Database Live Read-Only Inspection Report (Part 46D Safeguards)

**Inspected At (UTC):** `2026-12-02T08:54:17.429Z`
**Status:** **`PASS — READ-ONLY STAGING INSPECTION COMPLETE`**
**Classified Scenario:** **Scenario 3 — Partially migrated or drifted schema**

---

## 1. Connection & Identity Verification

| Check | Verified Value |
|---|---|
| Pooled Host (`STAGING_DATABASE_URL`) | `ep-shy-leaf-axbe5lhf-pooler.c-4.us-east-2.aws.neon.tech` (`pooler=true`, `baseline=false`) |
| Direct Host (`STAGING_DIRECT_URL`) | `ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech` (`pooler=false`, `baseline=false`) |
| Active Database (`current_database()`) | `neondb` |
| Database Role (`current_user`) | `neondb_owner` |
| Schema (`current_schema()`) | `public` |
| Transaction `transaction_read_only` | `on` (`rolled_back=true`) |
| PostgreSQL Version | PostgreSQL 18.7 (3190d2f) on aarch64-unknown-linux-gnu, compiled by gcc (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0, 64-bit |
| Application Tables Present (`public`) | 10 (Image, ImageAltTextHistory, ImageOptimization, OptimizationJob, OptimizationSettings, Product, Session, Shop, ShopSettings, Subscription) |
| `_prisma_migrations` Table Exists | Yes (2 row(s)) |

---

## 2. Tables Inventory

| Schema | Table Name | Type |
|---|---|---|
| public | `Image` | BASE TABLE |
| public | `ImageAltTextHistory` | BASE TABLE |
| public | `ImageOptimization` | BASE TABLE |
| public | `OptimizationJob` | BASE TABLE |
| public | `OptimizationSettings` | BASE TABLE |
| public | `Product` | BASE TABLE |
| public | `Session` | BASE TABLE |
| public | `Shop` | BASE TABLE |
| public | `ShopSettings` | BASE TABLE |
| public | `Subscription` | BASE TABLE |
| public | `_prisma_migrations` | BASE TABLE |

---

## 3. Enum Types Inventory (`public`)

| Enum Name | Values (ordered) |
|---|---|
| `ImageStatus` | `PENDING`, `PROCESSING`, `OPTIMIZED`, `FAILED` |
| `JobStatus` | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `CANCELLED` |
| `OptimizationRecordStatus` | `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`, `RESTORED`, `SKIPPED` |
| `PlanTier` | `FREE`, `PRO`, `GROWTH` |
| `SubscriptionStatus` | `PENDING`, `ACTIVE`, `CANCELLED`, `EXPIRED`, `DECLINED`, `FROZEN` |

---

## 4. Prisma Migration History (`_prisma_migrations`)

| Migration Name | Started At | Finished At | Rolled Back At | Applied Steps | Has Logs |
|---|---|---|---|---:|---|
| `20260811154931_init` | 2026-08-11 15:49:33.138971+00 | 2026-08-11 15:49:34.711039+00 | — | 1 | No |
| `20260814162455_add_shopify_session_user_id` | 2026-08-14 16:24:56.826538+00 | 2026-08-14 16:24:58.876543+00 | — | 1 | No |

---

## 5. Reconciliation Summary (Live Staging vs Codebase)

- **Missing Base Tables (expected 6):** None (all 6 present)
- **Missing Part 38 Tables (expected 4):** None (all 4 present)
- **Missing Part 38 Key/Composite Indexes checked:** OptimizationJob_shopId_imageId_idx
- **Missing Part 39 `OptimizationJob` Columns:** workerId, leaseToken, leaseExpiresAt, heartbeatAt, nextRunAt, maxRetries, lastErrorAt
- **Missing Part 39 Worker Indexes:** OptimizationJob_status_nextRunAt_createdAt_idx, OptimizationJob_status_leaseExpiresAt_idx, OptimizationJob_workerId_status_idx
- **Part 42 `BillingEvent` Table Present:** No
- **Missing Part 42 `Subscription` Columns:** pendingPlan, pendingShopifySubscriptionId, shopifyEventUpdatedAt, lastSyncedAt
- **Enum Drift vs Code:** None (all 5 enums & values match)

---

## 6. Columns Inventory (`public`)

| Table | # | Column | Data Type (`udt_name`) | Nullable | Default |
|---|---:|---|---|---|---|
| `Image` | 1 | `id` | `text` (`text`) | NO | `—` |
| `Image` | 2 | `shopId` | `text` (`text`) | NO | `—` |
| `Image` | 3 | `productId` | `text` (`text`) | NO | `—` |
| `Image` | 4 | `shopifyImageId` | `text` (`text`) | NO | `—` |
| `Image` | 5 | `shopifyMediaId` | `text` (`text`) | YES | `—` |
| `Image` | 6 | `originalUrl` | `text` (`text`) | NO | `—` |
| `Image` | 7 | `originalFileName` | `text` (`text`) | YES | `—` |
| `Image` | 8 | `originalFormat` | `text` (`text`) | YES | `—` |
| `Image` | 9 | `originalWidth` | `integer` (`int4`) | YES | `—` |
| `Image` | 10 | `originalHeight` | `integer` (`int4`) | YES | `—` |
| `Image` | 11 | `originalSizeBytes` | `integer` (`int4`) | YES | `—` |
| `Image` | 12 | `optimizedUrl` | `text` (`text`) | YES | `—` |
| `Image` | 13 | `optimizedFileName` | `text` (`text`) | YES | `—` |
| `Image` | 14 | `optimizedFormat` | `text` (`text`) | YES | `—` |
| `Image` | 15 | `optimizedWidth` | `integer` (`int4`) | YES | `—` |
| `Image` | 16 | `optimizedHeight` | `integer` (`int4`) | YES | `—` |
| `Image` | 17 | `optimizedSizeBytes` | `integer` (`int4`) | YES | `—` |
| `Image` | 18 | `compressionPercent` | `double precision` (`float8`) | YES | `—` |
| `Image` | 19 | `savedBytes` | `integer` (`int4`) | YES | `—` |
| `Image` | 20 | `status` | `USER-DEFINED` (`ImageStatus`) | NO | `'PENDING'::"ImageStatus"` |
| `Image` | 21 | `optimizedAt` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Image` | 22 | `lastError` | `text` (`text`) | YES | `—` |
| `Image` | 23 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `Image` | 24 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `ImageAltTextHistory` | 1 | `id` | `text` (`text`) | NO | `—` |
| `ImageAltTextHistory` | 2 | `shop` | `text` (`text`) | NO | `—` |
| `ImageAltTextHistory` | 3 | `fileId` | `text` (`text`) | NO | `—` |
| `ImageAltTextHistory` | 4 | `previousAltText` | `text` (`text`) | YES | `—` |
| `ImageAltTextHistory` | 5 | `newAltText` | `text` (`text`) | NO | `—` |
| `ImageAltTextHistory` | 6 | `source` | `text` (`text`) | NO | `'MANUAL'::text` |
| `ImageAltTextHistory` | 7 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `ImageOptimization` | 1 | `id` | `text` (`text`) | NO | `—` |
| `ImageOptimization` | 2 | `shop` | `text` (`text`) | NO | `—` |
| `ImageOptimization` | 3 | `fileId` | `text` (`text`) | NO | `—` |
| `ImageOptimization` | 4 | `originalFileName` | `text` (`text`) | YES | `—` |
| `ImageOptimization` | 5 | `optimizedFileName` | `text` (`text`) | YES | `—` |
| `ImageOptimization` | 6 | `originalUrl` | `text` (`text`) | NO | `—` |
| `ImageOptimization` | 7 | `optimizedUrl` | `text` (`text`) | YES | `—` |
| `ImageOptimization` | 8 | `originalSize` | `integer` (`int4`) | NO | `—` |
| `ImageOptimization` | 9 | `optimizedSize` | `integer` (`int4`) | NO | `—` |
| `ImageOptimization` | 10 | `savedBytes` | `integer` (`int4`) | NO | `—` |
| `ImageOptimization` | 11 | `savedPercentage` | `double precision` (`float8`) | NO | `—` |
| `ImageOptimization` | 12 | `originalFormat` | `text` (`text`) | YES | `—` |
| `ImageOptimization` | 13 | `optimizedFormat` | `text` (`text`) | YES | `—` |
| `ImageOptimization` | 14 | `originalWidth` | `integer` (`int4`) | YES | `—` |
| `ImageOptimization` | 15 | `originalHeight` | `integer` (`int4`) | YES | `—` |
| `ImageOptimization` | 16 | `optimizedWidth` | `integer` (`int4`) | YES | `—` |
| `ImageOptimization` | 17 | `optimizedHeight` | `integer` (`int4`) | YES | `—` |
| `ImageOptimization` | 18 | `status` | `USER-DEFINED` (`OptimizationRecordStatus`) | NO | `'COMPLETED'::"OptimizationRecordStatus"` |
| `ImageOptimization` | 19 | `errorMessage` | `text` (`text`) | YES | `—` |
| `ImageOptimization` | 20 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `ImageOptimization` | 21 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `OptimizationJob` | 1 | `id` | `text` (`text`) | NO | `—` |
| `OptimizationJob` | 2 | `shopId` | `text` (`text`) | NO | `—` |
| `OptimizationJob` | 3 | `productId` | `text` (`text`) | NO | `—` |
| `OptimizationJob` | 4 | `imageId` | `text` (`text`) | NO | `—` |
| `OptimizationJob` | 5 | `status` | `USER-DEFINED` (`JobStatus`) | NO | `'PENDING'::"JobStatus"` |
| `OptimizationJob` | 6 | `targetFormat` | `text` (`text`) | YES | `—` |
| `OptimizationJob` | 7 | `quality` | `integer` (`int4`) | YES | `—` |
| `OptimizationJob` | 8 | `startedAt` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `OptimizationJob` | 9 | `completedAt` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `OptimizationJob` | 10 | `originalSizeBytes` | `integer` (`int4`) | YES | `—` |
| `OptimizationJob` | 11 | `optimizedSizeBytes` | `integer` (`int4`) | YES | `—` |
| `OptimizationJob` | 12 | `savedBytes` | `integer` (`int4`) | YES | `—` |
| `OptimizationJob` | 13 | `compressionPercent` | `double precision` (`float8`) | YES | `—` |
| `OptimizationJob` | 14 | `errorMessage` | `text` (`text`) | YES | `—` |
| `OptimizationJob` | 15 | `retryCount` | `integer` (`int4`) | NO | `0` |
| `OptimizationJob` | 16 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `OptimizationJob` | 17 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `OptimizationSettings` | 1 | `id` | `text` (`text`) | NO | `—` |
| `OptimizationSettings` | 2 | `shop` | `text` (`text`) | NO | `—` |
| `OptimizationSettings` | 3 | `outputFormat` | `text` (`text`) | NO | `'webp'::text` |
| `OptimizationSettings` | 4 | `compressionQuality` | `integer` (`int4`) | NO | `80` |
| `OptimizationSettings` | 5 | `preserveDimensions` | `boolean` (`bool`) | NO | `true` |
| `OptimizationSettings` | 6 | `skipLargerFiles` | `boolean` (`bool`) | NO | `true` |
| `OptimizationSettings` | 7 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `OptimizationSettings` | 8 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `Product` | 1 | `id` | `text` (`text`) | NO | `—` |
| `Product` | 2 | `shopId` | `text` (`text`) | NO | `—` |
| `Product` | 3 | `shopifyProductId` | `text` (`text`) | NO | `—` |
| `Product` | 4 | `title` | `text` (`text`) | NO | `—` |
| `Product` | 5 | `handle` | `text` (`text`) | YES | `—` |
| `Product` | 6 | `status` | `text` (`text`) | YES | `—` |
| `Product` | 7 | `vendor` | `text` (`text`) | YES | `—` |
| `Product` | 8 | `productType` | `text` (`text`) | YES | `—` |
| `Product` | 9 | `lastSyncedAt` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Product` | 10 | `imageCount` | `integer` (`int4`) | NO | `0` |
| `Product` | 11 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `Product` | 12 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `Session` | 1 | `id` | `text` (`text`) | NO | `—` |
| `Session` | 2 | `shop` | `text` (`text`) | NO | `—` |
| `Session` | 3 | `state` | `text` (`text`) | NO | `—` |
| `Session` | 4 | `isOnline` | `boolean` (`bool`) | NO | `false` |
| `Session` | 5 | `scope` | `text` (`text`) | YES | `—` |
| `Session` | 6 | `expires` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Session` | 7 | `accessToken` | `text` (`text`) | NO | `—` |
| `Session` | 8 | `firstName` | `text` (`text`) | YES | `—` |
| `Session` | 9 | `lastName` | `text` (`text`) | YES | `—` |
| `Session` | 10 | `email` | `text` (`text`) | YES | `—` |
| `Session` | 11 | `accountOwner` | `boolean` (`bool`) | NO | `false` |
| `Session` | 12 | `locale` | `text` (`text`) | YES | `—` |
| `Session` | 13 | `collaborator` | `boolean` (`bool`) | YES | `false` |
| `Session` | 14 | `emailVerified` | `boolean` (`bool`) | YES | `false` |
| `Session` | 15 | `refreshToken` | `text` (`text`) | YES | `—` |
| `Session` | 16 | `refreshTokenExpires` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Session` | 17 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `Session` | 18 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `Session` | 19 | `userId` | `bigint` (`int8`) | YES | `—` |
| `Shop` | 1 | `id` | `text` (`text`) | NO | `—` |
| `Shop` | 2 | `shopifyDomain` | `text` (`text`) | NO | `—` |
| `Shop` | 3 | `shopifyShopId` | `text` (`text`) | YES | `—` |
| `Shop` | 4 | `name` | `text` (`text`) | YES | `—` |
| `Shop` | 5 | `email` | `text` (`text`) | YES | `—` |
| `Shop` | 6 | `currencyCode` | `text` (`text`) | YES | `—` |
| `Shop` | 7 | `timezone` | `text` (`text`) | YES | `—` |
| `Shop` | 8 | `installed` | `boolean` (`bool`) | NO | `true` |
| `Shop` | 9 | `installedAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `Shop` | 10 | `uninstalledAt` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Shop` | 11 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `Shop` | 12 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `ShopSettings` | 1 | `id` | `text` (`text`) | NO | `—` |
| `ShopSettings` | 2 | `shopId` | `text` (`text`) | NO | `—` |
| `ShopSettings` | 3 | `autoOptimize` | `boolean` (`bool`) | NO | `false` |
| `ShopSettings` | 4 | `enableWebP` | `boolean` (`bool`) | NO | `true` |
| `ShopSettings` | 5 | `enableAvif` | `boolean` (`bool`) | NO | `false` |
| `ShopSettings` | 6 | `compressionQuality` | `integer` (`int4`) | NO | `80` |
| `ShopSettings` | 7 | `enableResize` | `boolean` (`bool`) | NO | `false` |
| `ShopSettings` | 8 | `maxWidth` | `integer` (`int4`) | YES | `—` |
| `ShopSettings` | 9 | `maxHeight` | `integer` (`int4`) | YES | `—` |
| `ShopSettings` | 10 | `enableAiAltText` | `boolean` (`bool`) | NO | `false` |
| `ShopSettings` | 11 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `ShopSettings` | 12 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `Subscription` | 1 | `id` | `text` (`text`) | NO | `—` |
| `Subscription` | 2 | `shopId` | `text` (`text`) | NO | `—` |
| `Subscription` | 3 | `shopifySubscriptionId` | `text` (`text`) | YES | `—` |
| `Subscription` | 4 | `plan` | `USER-DEFINED` (`PlanTier`) | NO | `'FREE'::"PlanTier"` |
| `Subscription` | 5 | `status` | `USER-DEFINED` (`SubscriptionStatus`) | NO | `'ACTIVE'::"SubscriptionStatus"` |
| `Subscription` | 6 | `billingInterval` | `text` (`text`) | NO | `'EVERY_30_DAYS'::text` |
| `Subscription` | 7 | `price` | `double precision` (`float8`) | NO | `0.0` |
| `Subscription` | 8 | `currency` | `text` (`text`) | NO | `'USD'::text` |
| `Subscription` | 9 | `currentPeriodEnd` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Subscription` | 10 | `activatedAt` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Subscription` | 11 | `cancelledAt` | `timestamp without time zone` (`timestamp`) | YES | `—` |
| `Subscription` | 12 | `createdAt` | `timestamp without time zone` (`timestamp`) | NO | `CURRENT_TIMESTAMP` |
| `Subscription` | 13 | `updatedAt` | `timestamp without time zone` (`timestamp`) | NO | `—` |
| `_prisma_migrations` | 1 | `id` | `character varying` (`varchar`) | NO | `—` |
| `_prisma_migrations` | 2 | `checksum` | `character varying` (`varchar`) | NO | `—` |
| `_prisma_migrations` | 3 | `finished_at` | `timestamp with time zone` (`timestamptz`) | YES | `—` |
| `_prisma_migrations` | 4 | `migration_name` | `character varying` (`varchar`) | NO | `—` |
| `_prisma_migrations` | 5 | `logs` | `text` (`text`) | YES | `—` |
| `_prisma_migrations` | 6 | `rolled_back_at` | `timestamp with time zone` (`timestamptz`) | YES | `—` |
| `_prisma_migrations` | 7 | `started_at` | `timestamp with time zone` (`timestamptz`) | NO | `now()` |
| `_prisma_migrations` | 8 | `applied_steps_count` | `integer` (`int4`) | NO | `0` |

---

## 7. Primary Key & Unique Constraints (`public`)

| Table | Type | Constraint Name | Columns |
|---|---|---|---|
| `Image` | PRIMARY KEY | `Image_pkey` | `id` |
| `ImageAltTextHistory` | PRIMARY KEY | `ImageAltTextHistory_pkey` | `id` |
| `ImageOptimization` | PRIMARY KEY | `ImageOptimization_pkey` | `id` |
| `OptimizationJob` | PRIMARY KEY | `OptimizationJob_pkey` | `id` |
| `OptimizationSettings` | PRIMARY KEY | `OptimizationSettings_pkey` | `id` |
| `Product` | PRIMARY KEY | `Product_pkey` | `id` |
| `Session` | PRIMARY KEY | `Session_pkey` | `id` |
| `Shop` | PRIMARY KEY | `Shop_pkey` | `id` |
| `ShopSettings` | PRIMARY KEY | `ShopSettings_pkey` | `id` |
| `Subscription` | PRIMARY KEY | `Subscription_pkey` | `id` |
| `_prisma_migrations` | PRIMARY KEY | `_prisma_migrations_pkey` | `id` |

---

## 8. Foreign Keys (`public`)

| Table | Constraint Name | Columns | References | Delete Rule |
|---|---|---|---|---|
| `Image` | `Image_productId_fkey` | `productId` | `Product(id)` | CASCADE |
| `Image` | `Image_shopId_fkey` | `shopId` | `Shop(id)` | CASCADE |
| `OptimizationJob` | `OptimizationJob_imageId_fkey` | `imageId` | `Image(id)` | CASCADE |
| `OptimizationJob` | `OptimizationJob_productId_fkey` | `productId` | `Product(id)` | CASCADE |
| `OptimizationJob` | `OptimizationJob_shopId_fkey` | `shopId` | `Shop(id)` | CASCADE |
| `Product` | `Product_shopId_fkey` | `shopId` | `Shop(id)` | CASCADE |
| `ShopSettings` | `ShopSettings_shopId_fkey` | `shopId` | `Shop(id)` | CASCADE |
| `Subscription` | `Subscription_shopId_fkey` | `shopId` | `Shop(id)` | CASCADE |

---

## 9. Indexes (`public`)

| Table | Index Name | Definition |
|---|---|---|
| `Image` | `Image_pkey` | `CREATE UNIQUE INDEX "Image_pkey" ON public."Image" USING btree (id)` |
| `Image` | `Image_productId_idx` | `CREATE INDEX "Image_productId_idx" ON public."Image" USING btree ("productId")` |
| `Image` | `Image_shopId_createdAt_idx` | `CREATE INDEX "Image_shopId_createdAt_idx" ON public."Image" USING btree ("shopId", "createdAt")` |
| `Image` | `Image_shopId_idx` | `CREATE INDEX "Image_shopId_idx" ON public."Image" USING btree ("shopId")` |
| `Image` | `Image_shopId_shopifyImageId_key` | `CREATE UNIQUE INDEX "Image_shopId_shopifyImageId_key" ON public."Image" USING btree ("shopId", "shopifyImageId")` |
| `Image` | `Image_shopId_status_idx` | `CREATE INDEX "Image_shopId_status_idx" ON public."Image" USING btree ("shopId", status)` |
| `Image` | `Image_status_idx` | `CREATE INDEX "Image_status_idx" ON public."Image" USING btree (status)` |
| `ImageAltTextHistory` | `ImageAltTextHistory_fileId_idx` | `CREATE INDEX "ImageAltTextHistory_fileId_idx" ON public."ImageAltTextHistory" USING btree ("fileId")` |
| `ImageAltTextHistory` | `ImageAltTextHistory_pkey` | `CREATE UNIQUE INDEX "ImageAltTextHistory_pkey" ON public."ImageAltTextHistory" USING btree (id)` |
| `ImageAltTextHistory` | `ImageAltTextHistory_shop_idx` | `CREATE INDEX "ImageAltTextHistory_shop_idx" ON public."ImageAltTextHistory" USING btree (shop)` |
| `ImageOptimization` | `ImageOptimization_fileId_idx` | `CREATE INDEX "ImageOptimization_fileId_idx" ON public."ImageOptimization" USING btree ("fileId")` |
| `ImageOptimization` | `ImageOptimization_pkey` | `CREATE UNIQUE INDEX "ImageOptimization_pkey" ON public."ImageOptimization" USING btree (id)` |
| `ImageOptimization` | `ImageOptimization_shop_createdAt_idx` | `CREATE INDEX "ImageOptimization_shop_createdAt_idx" ON public."ImageOptimization" USING btree (shop, "createdAt")` |
| `ImageOptimization` | `ImageOptimization_shop_fileId_key` | `CREATE UNIQUE INDEX "ImageOptimization_shop_fileId_key" ON public."ImageOptimization" USING btree (shop, "fileId")` |
| `ImageOptimization` | `ImageOptimization_shop_idx` | `CREATE INDEX "ImageOptimization_shop_idx" ON public."ImageOptimization" USING btree (shop)` |
| `ImageOptimization` | `ImageOptimization_shop_status_idx` | `CREATE INDEX "ImageOptimization_shop_status_idx" ON public."ImageOptimization" USING btree (shop, status)` |
| `ImageOptimization` | `ImageOptimization_shop_updatedAt_idx` | `CREATE INDEX "ImageOptimization_shop_updatedAt_idx" ON public."ImageOptimization" USING btree (shop, "updatedAt")` |
| `OptimizationJob` | `OptimizationJob_imageId_idx` | `CREATE INDEX "OptimizationJob_imageId_idx" ON public."OptimizationJob" USING btree ("imageId")` |
| `OptimizationJob` | `OptimizationJob_pkey` | `CREATE UNIQUE INDEX "OptimizationJob_pkey" ON public."OptimizationJob" USING btree (id)` |
| `OptimizationJob` | `OptimizationJob_productId_idx` | `CREATE INDEX "OptimizationJob_productId_idx" ON public."OptimizationJob" USING btree ("productId")` |
| `OptimizationJob` | `OptimizationJob_shopId_completedAt_idx` | `CREATE INDEX "OptimizationJob_shopId_completedAt_idx" ON public."OptimizationJob" USING btree ("shopId", "completedAt")` |
| `OptimizationJob` | `OptimizationJob_shopId_createdAt_idx` | `CREATE INDEX "OptimizationJob_shopId_createdAt_idx" ON public."OptimizationJob" USING btree ("shopId", "createdAt")` |
| `OptimizationJob` | `OptimizationJob_shopId_idx` | `CREATE INDEX "OptimizationJob_shopId_idx" ON public."OptimizationJob" USING btree ("shopId")` |
| `OptimizationJob` | `OptimizationJob_shopId_status_idx` | `CREATE INDEX "OptimizationJob_shopId_status_idx" ON public."OptimizationJob" USING btree ("shopId", status)` |
| `OptimizationJob` | `OptimizationJob_status_idx` | `CREATE INDEX "OptimizationJob_status_idx" ON public."OptimizationJob" USING btree (status)` |
| `OptimizationSettings` | `OptimizationSettings_pkey` | `CREATE UNIQUE INDEX "OptimizationSettings_pkey" ON public."OptimizationSettings" USING btree (id)` |
| `OptimizationSettings` | `OptimizationSettings_shop_idx` | `CREATE INDEX "OptimizationSettings_shop_idx" ON public."OptimizationSettings" USING btree (shop)` |
| `OptimizationSettings` | `OptimizationSettings_shop_key` | `CREATE UNIQUE INDEX "OptimizationSettings_shop_key" ON public."OptimizationSettings" USING btree (shop)` |
| `Product` | `Product_pkey` | `CREATE UNIQUE INDEX "Product_pkey" ON public."Product" USING btree (id)` |
| `Product` | `Product_shopId_idx` | `CREATE INDEX "Product_shopId_idx" ON public."Product" USING btree ("shopId")` |
| `Product` | `Product_shopId_shopifyProductId_key` | `CREATE UNIQUE INDEX "Product_shopId_shopifyProductId_key" ON public."Product" USING btree ("shopId", "shopifyProductId")` |
| `Product` | `Product_shopifyProductId_idx` | `CREATE INDEX "Product_shopifyProductId_idx" ON public."Product" USING btree ("shopifyProductId")` |
| `Session` | `Session_pkey` | `CREATE UNIQUE INDEX "Session_pkey" ON public."Session" USING btree (id)` |
| `Session` | `Session_shop_idx` | `CREATE INDEX "Session_shop_idx" ON public."Session" USING btree (shop)` |
| `Shop` | `Shop_pkey` | `CREATE UNIQUE INDEX "Shop_pkey" ON public."Shop" USING btree (id)` |
| `Shop` | `Shop_shopifyDomain_idx` | `CREATE INDEX "Shop_shopifyDomain_idx" ON public."Shop" USING btree ("shopifyDomain")` |
| `Shop` | `Shop_shopifyDomain_key` | `CREATE UNIQUE INDEX "Shop_shopifyDomain_key" ON public."Shop" USING btree ("shopifyDomain")` |
| `Shop` | `Shop_shopifyShopId_key` | `CREATE UNIQUE INDEX "Shop_shopifyShopId_key" ON public."Shop" USING btree ("shopifyShopId")` |
| `ShopSettings` | `ShopSettings_pkey` | `CREATE UNIQUE INDEX "ShopSettings_pkey" ON public."ShopSettings" USING btree (id)` |
| `ShopSettings` | `ShopSettings_shopId_key` | `CREATE UNIQUE INDEX "ShopSettings_shopId_key" ON public."ShopSettings" USING btree ("shopId")` |
| `Subscription` | `Subscription_pkey` | `CREATE UNIQUE INDEX "Subscription_pkey" ON public."Subscription" USING btree (id)` |
| `Subscription` | `Subscription_plan_idx` | `CREATE INDEX "Subscription_plan_idx" ON public."Subscription" USING btree (plan)` |
| `Subscription` | `Subscription_shopId_idx` | `CREATE INDEX "Subscription_shopId_idx" ON public."Subscription" USING btree ("shopId")` |
| `Subscription` | `Subscription_shopId_key` | `CREATE UNIQUE INDEX "Subscription_shopId_key" ON public."Subscription" USING btree ("shopId")` |
| `Subscription` | `Subscription_shopifySubscriptionId_key` | `CREATE UNIQUE INDEX "Subscription_shopifySubscriptionId_key" ON public."Subscription" USING btree ("shopifySubscriptionId")` |
| `Subscription` | `Subscription_status_idx` | `CREATE INDEX "Subscription_status_idx" ON public."Subscription" USING btree (status)` |
| `_prisma_migrations` | `_prisma_migrations_pkey` | `CREATE UNIQUE INDEX _prisma_migrations_pkey ON public._prisma_migrations USING btree (id)` |

---

## 10. Safety Attestation

- Connected exclusively via `STAGING_DIRECT_URL` after host (`ep-shy-leaf-axbe5lhf.c-4.us-east-2.aws.neon.tech`) and database (`neondb`) validation.
- `.env`, `DATABASE_URL`, `DIRECT_URL`, and baseline `ep-super-term-axa4tszu` were never accessed or used.
- Executed strictly `SELECT`-only inspection queries inside an explicit `SET TRANSACTION READ ONLY` transaction (verified `transaction_read_only='on'`) and rolled back cleanly on exit; zero database writes, migrations, or schema modifications occurred.
- No passwords, usernames, or connection strings are recorded in console output or this file.
