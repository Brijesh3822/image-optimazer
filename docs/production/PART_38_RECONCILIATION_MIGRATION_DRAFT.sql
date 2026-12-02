-- =============================================================================
-- PART 38 — REVIEWED PRISMA RECONCILIATION MIGRATION ARTIFACT (DRAFT ONLY)
-- =============================================================================
-- STATUS: NOT APPLIED TO ANY DATABASE. FOR REVIEW ONLY.
-- DO NOT place directly into prisma/migrations/ or run prisma migrate deploy
-- until live read-only inspection of the target Neon staging branch
-- (ep-shy-leaf-axbe5lhf) confirms exact table/enum/index parity and owner sign-off.
--
-- Derived strictly from:
--   - prisma/schema.prisma (10 models, 5 enums, 6 FKs, 47 PK/unique/indexes)
--   - prisma/migrations/20260811154931_init/migration.sql
--   - prisma/migrations/20260814162455_add_shopify_session_user_id/migration.sql
--   - docs/deployment/PART_33_MIGRATION_GAP_AUDIT_REPORT.md
-- =============================================================================

-- 1. Missing Enums (Idempotent guards if baseline/pushed schema already defines them)
DO $$
BEGIN
    CREATE TYPE "OptimizationRecordStatus" AS ENUM (
        'PENDING',
        'PROCESSING',
        'COMPLETED',
        'FAILED',
        'RESTORED',
        'SKIPPED'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE "PlanTier" AS ENUM ('FREE', 'PRO', 'GROWTH');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
    CREATE TYPE "SubscriptionStatus" AS ENUM (
        'PENDING',
        'ACTIVE',
        'CANCELLED',
        'EXPIRED',
        'DECLINED',
        'FROZEN'
    );
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 2. Missing Tables
CREATE TABLE IF NOT EXISTS "ImageOptimization" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "originalFileName" TEXT,
    "optimizedFileName" TEXT,
    "originalUrl" TEXT NOT NULL,
    "optimizedUrl" TEXT,
    "originalSize" INTEGER NOT NULL,
    "optimizedSize" INTEGER NOT NULL,
    "savedBytes" INTEGER NOT NULL,
    "savedPercentage" DOUBLE PRECISION NOT NULL,
    "originalFormat" TEXT,
    "optimizedFormat" TEXT,
    "originalWidth" INTEGER,
    "originalHeight" INTEGER,
    "optimizedWidth" INTEGER,
    "optimizedHeight" INTEGER,
    "status" "OptimizationRecordStatus" NOT NULL DEFAULT 'COMPLETED',
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ImageOptimization_pkey" PRIMARY KEY ("id")
);

-- Legacy / currently unused by settings.server.ts (which writes ShopSettings),
-- included solely to match current prisma/schema.prisma & shop/redact cleanup.
CREATE TABLE IF NOT EXISTS "OptimizationSettings" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "outputFormat" TEXT NOT NULL DEFAULT 'webp',
    "compressionQuality" INTEGER NOT NULL DEFAULT 80,
    "preserveDimensions" BOOLEAN NOT NULL DEFAULT true,
    "skipLargerFiles" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OptimizationSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ImageAltTextHistory" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "previousAltText" TEXT,
    "newAltText" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'MANUAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ImageAltTextHistory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Subscription" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "shopifySubscriptionId" TEXT,
    "plan" "PlanTier" NOT NULL DEFAULT 'FREE',
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "billingInterval" TEXT NOT NULL DEFAULT 'EVERY_30_DAYS',
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "currentPeriodEnd" TIMESTAMP(3),
    "activatedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- 3. Missing Unique & Composite Indexes (Existing tables + New tables)
CREATE INDEX IF NOT EXISTS "Image_shopId_status_idx" ON "Image"("shopId", "status");
CREATE INDEX IF NOT EXISTS "Image_shopId_createdAt_idx" ON "Image"("shopId", "createdAt");

CREATE INDEX IF NOT EXISTS "OptimizationJob_shopId_status_idx" ON "OptimizationJob"("shopId", "status");
CREATE INDEX IF NOT EXISTS "OptimizationJob_shopId_imageId_idx" ON "OptimizationJob"("shopId", "imageId");
CREATE INDEX IF NOT EXISTS "OptimizationJob_shopId_createdAt_idx" ON "OptimizationJob"("shopId", "createdAt");
CREATE INDEX IF NOT EXISTS "OptimizationJob_shopId_completedAt_idx" ON "OptimizationJob"("shopId", "completedAt");

CREATE UNIQUE INDEX IF NOT EXISTS "ImageOptimization_shop_fileId_key" ON "ImageOptimization"("shop", "fileId");
CREATE INDEX IF NOT EXISTS "ImageOptimization_shop_idx" ON "ImageOptimization"("shop");
CREATE INDEX IF NOT EXISTS "ImageOptimization_fileId_idx" ON "ImageOptimization"("fileId");
CREATE INDEX IF NOT EXISTS "ImageOptimization_shop_status_idx" ON "ImageOptimization"("shop", "status");
CREATE INDEX IF NOT EXISTS "ImageOptimization_shop_createdAt_idx" ON "ImageOptimization"("shop", "createdAt");
CREATE INDEX IF NOT EXISTS "ImageOptimization_shop_updatedAt_idx" ON "ImageOptimization"("shop", "updatedAt");

CREATE UNIQUE INDEX IF NOT EXISTS "OptimizationSettings_shop_key" ON "OptimizationSettings"("shop");
CREATE INDEX IF NOT EXISTS "OptimizationSettings_shop_idx" ON "OptimizationSettings"("shop");

CREATE INDEX IF NOT EXISTS "ImageAltTextHistory_shop_idx" ON "ImageAltTextHistory"("shop");
CREATE INDEX IF NOT EXISTS "ImageAltTextHistory_fileId_idx" ON "ImageAltTextHistory"("fileId");

CREATE UNIQUE INDEX IF NOT EXISTS "Subscription_shopId_key" ON "Subscription"("shopId");
CREATE UNIQUE INDEX IF NOT EXISTS "Subscription_shopifySubscriptionId_key" ON "Subscription"("shopifySubscriptionId");
CREATE INDEX IF NOT EXISTS "Subscription_shopId_idx" ON "Subscription"("shopId");
CREATE INDEX IF NOT EXISTS "Subscription_status_idx" ON "Subscription"("status");
CREATE INDEX IF NOT EXISTS "Subscription_plan_idx" ON "Subscription"("plan");

-- 4. Missing Foreign Key
DO $$
BEGIN
    ALTER TABLE "Subscription"
        ADD CONSTRAINT "Subscription_shopId_fkey"
        FOREIGN KEY ("shopId") REFERENCES "Shop"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
