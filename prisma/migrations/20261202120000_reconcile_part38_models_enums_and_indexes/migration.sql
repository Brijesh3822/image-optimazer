-- =============================================================================
-- Migration A (Part 38): Reconcile Part 38 Models, Enums, Indexes & Parity
-- =============================================================================
-- Safe, non-destructive forward migration:
--   1. Creates missing enums & ensures 'SKIPPED' exists on OptimizationRecordStatus.
--   2. Creates missing Part 38 tables non-destructively (IF NOT EXISTS).
--   3. Creates missing composite/unique indexes including OptimizationJob_shopId_imageId_idx.
--   4. Adds Subscription_shopId_fkey (ON DELETE CASCADE) if absent.
--   5. Verifies exact column, enum, FK, and index parity (never blindly trusting IF NOT EXISTS).
-- =============================================================================

BEGIN;

-- 1. Ensure Part 38 Enums Exist & Preserve All Values (Including 'SKIPPED')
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

ALTER TYPE "OptimizationRecordStatus" ADD VALUE IF NOT EXISTS 'SKIPPED';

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

-- 2. Non-Destructively Create Missing Part 38 Tables (Preserves Existing Data)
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

-- 3. Create Missing Composite, Unique & Single-Column Indexes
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

-- 4. Add Missing Subscription Foreign Key (CASCADE)
DO $$
BEGIN
    ALTER TABLE "Subscription"
        ADD CONSTRAINT "Subscription_shopId_fkey"
        FOREIGN KEY ("shopId") REFERENCES "Shop"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 5. Strict Parity Assertions: Verify Enums, Columns, Types, Nullability, Defaults, Indexes & FK (Fail Fast on Drift)
-- Note: Unrelated extra objects or forward-additive Part 42 Subscription columns are not rejected here
-- so re-entrancy against partially upgraded databases stays safe; every required Part 38 contract is enforced strictly.
DO $$
DECLARE
    v_missing_item TEXT;
BEGIN
    -- 5A. Required Enum Names & Values
    SELECT req.enum_name || '.' || req.enum_val INTO v_missing_item
    FROM (VALUES
        ('OptimizationRecordStatus', 'PENDING'),
        ('OptimizationRecordStatus', 'PROCESSING'),
        ('OptimizationRecordStatus', 'COMPLETED'),
        ('OptimizationRecordStatus', 'FAILED'),
        ('OptimizationRecordStatus', 'RESTORED'),
        ('OptimizationRecordStatus', 'SKIPPED'),
        ('PlanTier', 'FREE'),
        ('PlanTier', 'PRO'),
        ('PlanTier', 'GROWTH'),
        ('SubscriptionStatus', 'PENDING'),
        ('SubscriptionStatus', 'ACTIVE'),
        ('SubscriptionStatus', 'CANCELLED'),
        ('SubscriptionStatus', 'EXPIRED'),
        ('SubscriptionStatus', 'DECLINED'),
        ('SubscriptionStatus', 'FROZEN')
    ) AS req(enum_name, enum_val)
    WHERE NOT EXISTS (
        SELECT 1
        FROM pg_type t
        JOIN pg_enum e ON e.enumtypid = t.oid
        JOIN pg_namespace n ON n.oid = t.typnamespace
        WHERE n.nspname = current_schema()
          AND t.typname = req.enum_name
          AND e.enumlabel = req.enum_val
    )
    LIMIT 1;

    IF v_missing_item IS NOT NULL THEN
        RAISE EXCEPTION 'Reconciliation parity error (Migration A): expected enum value % missing in schema %.', v_missing_item, current_schema();
    END IF;

    -- 5B. Required Part 38 Table Columns, PostgreSQL Types, Nullability & Column Defaults
    SELECT req.tbl || '.' || req.col || ' (expected udt=' || req.expected_udt || ', nullable=' || req.expected_null || ', default=' || req.default_kind || ':' || COALESCE(req.default_arg1, '') || ')'
    INTO v_missing_item
    FROM (VALUES
        ('ImageOptimization', 'id', 'text', 'NO', 'NONE', NULL::text, NULL::text),
        ('ImageOptimization', 'shop', 'text', 'NO', 'NONE', NULL, NULL),
        ('ImageOptimization', 'fileId', 'text', 'NO', 'NONE', NULL, NULL),
        ('ImageOptimization', 'originalFileName', 'text', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'optimizedFileName', 'text', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'originalUrl', 'text', 'NO', 'NONE', NULL, NULL),
        ('ImageOptimization', 'optimizedUrl', 'text', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'originalSize', 'int4', 'NO', 'NONE', NULL, NULL),
        ('ImageOptimization', 'optimizedSize', 'int4', 'NO', 'NONE', NULL, NULL),
        ('ImageOptimization', 'savedBytes', 'int4', 'NO', 'NONE', NULL, NULL),
        ('ImageOptimization', 'savedPercentage', 'float8', 'NO', 'NONE', NULL, NULL),
        ('ImageOptimization', 'originalFormat', 'text', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'optimizedFormat', 'text', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'originalWidth', 'int4', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'originalHeight', 'int4', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'optimizedWidth', 'int4', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'optimizedHeight', 'int4', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'status', 'OptimizationRecordStatus', 'NO', 'ENUM', 'COMPLETED', 'OptimizationRecordStatus'),
        ('ImageOptimization', 'errorMessage', 'text', 'YES', 'NONE', NULL, NULL),
        ('ImageOptimization', 'createdAt', 'timestamp', 'NO', 'NOW', NULL, NULL),
        ('ImageOptimization', 'updatedAt', 'timestamp', 'NO', 'NONE', NULL, NULL),
        ('OptimizationSettings', 'id', 'text', 'NO', 'NONE', NULL, NULL),
        ('OptimizationSettings', 'shop', 'text', 'NO', 'NONE', NULL, NULL),
        ('OptimizationSettings', 'outputFormat', 'text', 'NO', 'TEXT', 'webp', NULL),
        ('OptimizationSettings', 'compressionQuality', 'int4', 'NO', 'INT', '80', NULL),
        ('OptimizationSettings', 'preserveDimensions', 'bool', 'NO', 'BOOL_TRUE', NULL, NULL),
        ('OptimizationSettings', 'skipLargerFiles', 'bool', 'NO', 'BOOL_TRUE', NULL, NULL),
        ('OptimizationSettings', 'createdAt', 'timestamp', 'NO', 'NOW', NULL, NULL),
        ('OptimizationSettings', 'updatedAt', 'timestamp', 'NO', 'NONE', NULL, NULL),
        ('ImageAltTextHistory', 'id', 'text', 'NO', 'NONE', NULL, NULL),
        ('ImageAltTextHistory', 'shop', 'text', 'NO', 'NONE', NULL, NULL),
        ('ImageAltTextHistory', 'fileId', 'text', 'NO', 'NONE', NULL, NULL),
        ('ImageAltTextHistory', 'previousAltText', 'text', 'YES', 'NONE', NULL, NULL),
        ('ImageAltTextHistory', 'newAltText', 'text', 'NO', 'NONE', NULL, NULL),
        ('ImageAltTextHistory', 'source', 'text', 'NO', 'TEXT', 'MANUAL', NULL),
        ('ImageAltTextHistory', 'createdAt', 'timestamp', 'NO', 'NOW', NULL, NULL),
        ('Subscription', 'id', 'text', 'NO', 'NONE', NULL, NULL),
        ('Subscription', 'shopId', 'text', 'NO', 'NONE', NULL, NULL),
        ('Subscription', 'shopifySubscriptionId', 'text', 'YES', 'NONE', NULL, NULL),
        ('Subscription', 'plan', 'PlanTier', 'NO', 'ENUM', 'FREE', 'PlanTier'),
        ('Subscription', 'status', 'SubscriptionStatus', 'NO', 'ENUM', 'ACTIVE', 'SubscriptionStatus'),
        ('Subscription', 'billingInterval', 'text', 'NO', 'TEXT', 'EVERY_30_DAYS', NULL),
        ('Subscription', 'price', 'float8', 'NO', 'NUM_ZERO', NULL, NULL),
        ('Subscription', 'currency', 'text', 'NO', 'TEXT', 'USD', NULL),
        ('Subscription', 'currentPeriodEnd', 'timestamp', 'YES', 'NONE', NULL, NULL),
        ('Subscription', 'activatedAt', 'timestamp', 'YES', 'NONE', NULL, NULL),
        ('Subscription', 'cancelledAt', 'timestamp', 'YES', 'NONE', NULL, NULL),
        ('Subscription', 'createdAt', 'timestamp', 'NO', 'NOW', NULL, NULL),
        ('Subscription', 'updatedAt', 'timestamp', 'NO', 'NONE', NULL, NULL)
    ) AS req(tbl, col, expected_udt, expected_null, default_kind, default_arg1, default_arg2)
    WHERE NOT EXISTS (
        SELECT 1
        FROM information_schema.columns c
        WHERE c.table_schema = current_schema()
          AND c.table_name = req.tbl
          AND c.column_name = req.col
          AND c.udt_name = req.expected_udt
          AND c.is_nullable = req.expected_null
          AND CASE req.default_kind
              WHEN 'NONE' THEN c.column_default IS NULL
              WHEN 'NOW' THEN c.column_default IS NOT NULL
                  AND upper(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1')) IN ('CURRENT_TIMESTAMP', 'CURRENT_TIMESTAMP(3)', 'NOW()', 'TRANSACTION_TIMESTAMP()')
              WHEN 'BOOL_TRUE' THEN c.column_default IS NOT NULL
                  AND lower(regexp_replace(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1'), '::boolean$', '')) IN ('true', '''t''')
              WHEN 'INT' THEN CASE
                  WHEN c.column_default IS NOT NULL
                   AND regexp_replace(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1'), '::(?:integer|int4|bigint|smallint|numeric)$', '') ~ '^-?[0-9]+$'
                  THEN regexp_replace(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1'), '::(?:integer|int4|bigint|smallint|numeric)$', '')::integer = req.default_arg1::integer
                  ELSE FALSE
              END
              WHEN 'NUM_ZERO' THEN CASE
                  WHEN c.column_default IS NOT NULL
                   AND regexp_replace(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1'), '::(?:double precision|float8|real|numeric|integer)$', '') ~ '^[-+]?[0-9]+(\.[0-9]+)?$'
                  THEN regexp_replace(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1'), '::(?:double precision|float8|real|numeric|integer)$', '')::numeric = 0
                  ELSE FALSE
              END
              WHEN 'TEXT' THEN c.column_default IS NOT NULL
                  AND regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1') ~ ('^''' || req.default_arg1 || '''(?:::(?:text|character varying))?$')
              WHEN 'ENUM' THEN c.column_default IS NOT NULL
                  AND regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1') ~ ('^''' || req.default_arg1 || '''::(?:"?[A-Za-z_][A-Za-z0-9_]*"?\.)?"?' || req.default_arg2 || '"?$')
              ELSE FALSE
          END
    )
    LIMIT 1;

    IF v_missing_item IS NOT NULL THEN
        RAISE EXCEPTION 'Reconciliation parity error (Migration A): column % missing or type/nullability/default drifted.', v_missing_item;
    END IF;

    -- 5C. All Expected Part 38 Indexes, PKs & Unique Constraints (Exact Table, Uniqueness, Valid Btree & Ordered Columns)
    SELECT req.tbl || '.' || req.idx_name || ' (expected unique=' || req.expected_unique || ', pk=' || req.expected_pk || ', cols=' || req.expected_cols || ')'
    INTO v_missing_item
    FROM (VALUES
        ('Image', 'Image_shopId_status_idx', FALSE, FALSE, 'shopId,status'),
        ('Image', 'Image_shopId_createdAt_idx', FALSE, FALSE, 'shopId,createdAt'),
        ('OptimizationJob', 'OptimizationJob_shopId_status_idx', FALSE, FALSE, 'shopId,status'),
        ('OptimizationJob', 'OptimizationJob_shopId_imageId_idx', FALSE, FALSE, 'shopId,imageId'),
        ('OptimizationJob', 'OptimizationJob_shopId_createdAt_idx', FALSE, FALSE, 'shopId,createdAt'),
        ('OptimizationJob', 'OptimizationJob_shopId_completedAt_idx', FALSE, FALSE, 'shopId,completedAt'),
        ('ImageOptimization', 'ImageOptimization_pkey', TRUE, TRUE, 'id'),
        ('ImageOptimization', 'ImageOptimization_shop_fileId_key', TRUE, FALSE, 'shop,fileId'),
        ('ImageOptimization', 'ImageOptimization_shop_idx', FALSE, FALSE, 'shop'),
        ('ImageOptimization', 'ImageOptimization_fileId_idx', FALSE, FALSE, 'fileId'),
        ('ImageOptimization', 'ImageOptimization_shop_status_idx', FALSE, FALSE, 'shop,status'),
        ('ImageOptimization', 'ImageOptimization_shop_createdAt_idx', FALSE, FALSE, 'shop,createdAt'),
        ('ImageOptimization', 'ImageOptimization_shop_updatedAt_idx', FALSE, FALSE, 'shop,updatedAt'),
        ('OptimizationSettings', 'OptimizationSettings_pkey', TRUE, TRUE, 'id'),
        ('OptimizationSettings', 'OptimizationSettings_shop_key', TRUE, FALSE, 'shop'),
        ('OptimizationSettings', 'OptimizationSettings_shop_idx', FALSE, FALSE, 'shop'),
        ('ImageAltTextHistory', 'ImageAltTextHistory_pkey', TRUE, TRUE, 'id'),
        ('ImageAltTextHistory', 'ImageAltTextHistory_shop_idx', FALSE, FALSE, 'shop'),
        ('ImageAltTextHistory', 'ImageAltTextHistory_fileId_idx', FALSE, FALSE, 'fileId'),
        ('Subscription', 'Subscription_pkey', TRUE, TRUE, 'id'),
        ('Subscription', 'Subscription_shopId_key', TRUE, FALSE, 'shopId'),
        ('Subscription', 'Subscription_shopifySubscriptionId_key', TRUE, FALSE, 'shopifySubscriptionId'),
        ('Subscription', 'Subscription_shopId_idx', FALSE, FALSE, 'shopId'),
        ('Subscription', 'Subscription_status_idx', FALSE, FALSE, 'status'),
        ('Subscription', 'Subscription_plan_idx', FALSE, FALSE, 'plan')
    ) AS req(tbl, idx_name, expected_unique, expected_pk, expected_cols)
    WHERE NOT EXISTS (
        SELECT 1
        FROM pg_class tbl
        JOIN pg_namespace n ON n.oid = tbl.relnamespace
        JOIN pg_index ix ON ix.indrelid = tbl.oid
        JOIN pg_class idx ON idx.oid = ix.indexrelid
        JOIN pg_am am ON am.oid = idx.relam
        WHERE n.nspname = current_schema()
          AND tbl.relname = req.tbl
          AND idx.relname = req.idx_name
          AND ix.indisvalid = TRUE
          AND ix.indisready = TRUE
          AND ix.indpred IS NULL
          AND ix.indexprs IS NULL
          AND am.amname = 'btree'
          AND ix.indisunique = req.expected_unique
          AND ix.indisprimary = req.expected_pk
          AND ix.indnkeyatts = array_length(string_to_array(req.expected_cols, ','), 1)
          AND array_length(ix.indkey::int2[], 1) = ix.indnkeyatts
          AND NOT EXISTS (
              SELECT 1 FROM unnest(ix.indoption::int2[]) AS o(opt) WHERE o.opt <> 0
          )
          AND (
              SELECT string_agg(a.attname, ',' ORDER BY k.ord)
              FROM unnest(ix.indkey::int2[]) WITH ORDINALITY AS k(attnum, ord)
              JOIN pg_attribute a
                ON a.attrelid = tbl.oid
               AND a.attnum = k.attnum
               AND NOT a.attisdropped
          ) = req.expected_cols
    )
    LIMIT 1;

    IF v_missing_item IS NOT NULL THEN
        RAISE EXCEPTION 'Reconciliation parity error (Migration A): index/constraint % missing or definition/columns drifted.', v_missing_item;
    END IF;

    -- 5D. Subscription_shopId_fkey Exact Source/Target Columns & ON DELETE/UPDATE CASCADE
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        JOIN pg_class src ON src.oid = c.conrelid
        JOIN pg_namespace src_ns ON src_ns.oid = src.relnamespace
        JOIN pg_class ref ON ref.oid = c.confrelid
        JOIN pg_namespace ref_ns ON ref_ns.oid = ref.relnamespace
        WHERE src_ns.nspname = current_schema()
          AND ref_ns.nspname = current_schema()
          AND src.relname = 'Subscription'
          AND ref.relname = 'Shop'
          AND c.conname = 'Subscription_shopId_fkey'
          AND c.contype = 'f'
          AND c.confdeltype = 'c'
          AND c.confupdtype = 'c'
          AND (
              SELECT string_agg(a.attname, ',' ORDER BY u.ord)
              FROM unnest(c.conkey) WITH ORDINALITY AS u(attnum, ord)
              JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = u.attnum AND NOT a.attisdropped
          ) = 'shopId'
          AND (
              SELECT string_agg(a.attname, ',' ORDER BY u.ord)
              FROM unnest(c.confkey) WITH ORDINALITY AS u(attnum, ord)
              JOIN pg_attribute a ON a.attrelid = c.confrelid AND a.attnum = u.attnum AND NOT a.attisdropped
          ) = 'id'
    ) THEN
        RAISE EXCEPTION 'Reconciliation parity error (Migration A): Subscription_shopId_fkey(shopId -> Shop.id ON DELETE CASCADE ON UPDATE CASCADE) missing or misconfigured.';
    END IF;
END $$;

COMMIT;
