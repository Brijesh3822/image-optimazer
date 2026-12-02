-- =============================================================================
-- Migration C (Part 42): Durable Billing Events & Pending Subscription Fields
-- =============================================================================
-- Depends on: 20261202120000 ("Subscription", "PlanTier") & 20260811154931_init ("Shop")
-- Preserves all existing Subscription rows via nullable additive columns.
-- =============================================================================

BEGIN;

-- 1. Add Nullable Pending Upgrade & Webhook Monotonic Tracking Columns to Subscription
ALTER TABLE "Subscription"
    ADD COLUMN IF NOT EXISTS "pendingPlan" "PlanTier",
    ADD COLUMN IF NOT EXISTS "pendingShopifySubscriptionId" TEXT,
    ADD COLUMN IF NOT EXISTS "shopifyEventUpdatedAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "lastSyncedAt" TIMESTAMP(3);

-- 2. Create Durable BillingEvent Audit & Idempotency Table
CREATE TABLE IF NOT EXISTS "BillingEvent" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "webhookDeliveryId" TEXT,
    "topic" TEXT NOT NULL,
    "shopifySubscriptionId" TEXT,
    "plan" "PlanTier",
    "status" TEXT NOT NULL,
    "eventOccurredAt" TIMESTAMP(3),
    "payloadSummary" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BillingEvent_pkey" PRIMARY KEY ("id")
);

-- 3. Create Unique Delivery Idempotency & Query Indexes
CREATE UNIQUE INDEX IF NOT EXISTS "BillingEvent_webhookDeliveryId_key"
    ON "BillingEvent"("webhookDeliveryId");

CREATE INDEX IF NOT EXISTS "BillingEvent_shopId_createdAt_idx"
    ON "BillingEvent"("shopId", "createdAt");

CREATE INDEX IF NOT EXISTS "BillingEvent_shopifySubscriptionId_idx"
    ON "BillingEvent"("shopifySubscriptionId");

-- 4. Add Foreign Key Constraint to Shop (ON DELETE CASCADE)
DO $$
BEGIN
    ALTER TABLE "BillingEvent"
        ADD CONSTRAINT "BillingEvent_shopId_fkey"
        FOREIGN KEY ("shopId") REFERENCES "Shop"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

-- 5. Strict Verification: Subscription Columns, BillingEvent Columns & Defaults, Ordered Indexes/PK & CASCADE FK
DO $$
DECLARE
    v_missing TEXT;
BEGIN
    -- 5A. Verify 4 Subscription Columns + All 10 BillingEvent Columns (Types, Nullability & Defaults)
    SELECT req.tbl || '.' || req.col || ' (expected udt=' || req.expected_udt || ', nullable=' || req.expected_null || ', default=' || req.default_kind || ')'
    INTO v_missing
    FROM (VALUES
        ('Subscription', 'pendingPlan', 'PlanTier', 'YES', 'NONE'),
        ('Subscription', 'pendingShopifySubscriptionId', 'text', 'YES', 'NONE'),
        ('Subscription', 'shopifyEventUpdatedAt', 'timestamp', 'YES', 'NONE'),
        ('Subscription', 'lastSyncedAt', 'timestamp', 'YES', 'NONE'),
        ('BillingEvent', 'id', 'text', 'NO', 'NONE'),
        ('BillingEvent', 'shopId', 'text', 'NO', 'NONE'),
        ('BillingEvent', 'webhookDeliveryId', 'text', 'YES', 'NONE'),
        ('BillingEvent', 'topic', 'text', 'NO', 'NONE'),
        ('BillingEvent', 'shopifySubscriptionId', 'text', 'YES', 'NONE'),
        ('BillingEvent', 'plan', 'PlanTier', 'YES', 'NONE'),
        ('BillingEvent', 'status', 'text', 'NO', 'NONE'),
        ('BillingEvent', 'eventOccurredAt', 'timestamp', 'YES', 'NONE'),
        ('BillingEvent', 'payloadSummary', 'jsonb', 'YES', 'NONE'),
        ('BillingEvent', 'createdAt', 'timestamp', 'NO', 'NOW')
    ) AS req(tbl, col, expected_udt, expected_null, default_kind)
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
              ELSE FALSE
          END
    )
    LIMIT 1;

    IF v_missing IS NOT NULL THEN
        RAISE EXCEPTION 'Part 42 migration error (Migration C): column % missing or drifted.', v_missing;
    END IF;

    -- 5B. Verify BillingEvent PK, Unique Index & Both Secondary Indexes With Exact Columns & Order
    SELECT req.idx || ' (expected unique=' || req.expected_unique || ', pk=' || req.expected_pk || ', cols=' || req.expected_cols || ')'
    INTO v_missing
    FROM (VALUES
        ('BillingEvent_pkey', TRUE, TRUE, 'id'),
        ('BillingEvent_webhookDeliveryId_key', TRUE, FALSE, 'webhookDeliveryId'),
        ('BillingEvent_shopId_createdAt_idx', FALSE, FALSE, 'shopId,createdAt'),
        ('BillingEvent_shopifySubscriptionId_idx', FALSE, FALSE, 'shopifySubscriptionId')
    ) AS req(idx, expected_unique, expected_pk, expected_cols)
    WHERE NOT EXISTS (
        SELECT 1
        FROM pg_class tbl
        JOIN pg_namespace n ON n.oid = tbl.relnamespace
        JOIN pg_index ix ON ix.indrelid = tbl.oid
        JOIN pg_class idx ON idx.oid = ix.indexrelid
        JOIN pg_am am ON am.oid = idx.relam
        WHERE n.nspname = current_schema()
          AND tbl.relname = 'BillingEvent'
          AND idx.relname = req.idx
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

    IF v_missing IS NOT NULL THEN
        RAISE EXCEPTION 'Part 42 migration error (Migration C): index/constraint % missing or columns drifted.', v_missing;
    END IF;

    -- 5C. Verify BillingEvent_shopId_fkey Source/Target Columns & ON DELETE/UPDATE CASCADE
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        JOIN pg_class src ON src.oid = c.conrelid
        JOIN pg_namespace src_ns ON src_ns.oid = src.relnamespace
        JOIN pg_class ref ON ref.oid = c.confrelid
        JOIN pg_namespace ref_ns ON ref_ns.oid = ref.relnamespace
        WHERE src_ns.nspname = current_schema()
          AND ref_ns.nspname = current_schema()
          AND src.relname = 'BillingEvent'
          AND ref.relname = 'Shop'
          AND c.conname = 'BillingEvent_shopId_fkey'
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
        RAISE EXCEPTION 'Part 42 migration error (Migration C): BillingEvent_shopId_fkey(shopId -> Shop.id ON DELETE CASCADE ON UPDATE CASCADE) missing or misconfigured.';
    END IF;
END $$;

COMMIT;
