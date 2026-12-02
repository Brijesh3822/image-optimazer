-- =============================================================================
-- Migration B (Part 39): Persistent Worker Lease, Heartbeat & Retry Queue
-- =============================================================================
-- Depends on: 20260811154931_init ("OptimizationJob") & 20261202120000 (Part 38)
-- Preserves all existing OptimizationJob records cleanly via nullable columns
-- and constant non-null default (maxRetries = 3).
-- =============================================================================

BEGIN;

-- 1. Add Worker Lease, Heartbeat, Retry Backoff & Error Tracking Columns
ALTER TABLE "OptimizationJob"
    ADD COLUMN IF NOT EXISTS "workerId" TEXT,
    ADD COLUMN IF NOT EXISTS "leaseToken" TEXT,
    ADD COLUMN IF NOT EXISTS "leaseExpiresAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "heartbeatAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "nextRunAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "maxRetries" INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN IF NOT EXISTS "lastErrorAt" TIMESTAMP(3);

-- 2. Add Worker Polling & Lease Recovery Composite Indexes
CREATE INDEX IF NOT EXISTS "OptimizationJob_status_nextRunAt_createdAt_idx"
    ON "OptimizationJob"("status", "nextRunAt", "createdAt");

CREATE INDEX IF NOT EXISTS "OptimizationJob_status_leaseExpiresAt_idx"
    ON "OptimizationJob"("status", "leaseExpiresAt");

CREATE INDEX IF NOT EXISTS "OptimizationJob_workerId_status_idx"
    ON "OptimizationJob"("workerId", "status");

-- 3. Strict Verification: All 7 Worker Columns (Types, Nullability, Defaults) & 3 Ordered Composite Indexes
DO $$
DECLARE
    v_missing TEXT;
BEGIN
    SELECT 'OptimizationJob.' || req.col || ' (expected udt=' || req.expected_udt || ', nullable=' || req.expected_null || ', default=' || req.default_kind || ')'
    INTO v_missing
    FROM (VALUES
        ('workerId', 'text', 'YES', 'NONE', NULL::text),
        ('leaseToken', 'text', 'YES', 'NONE', NULL),
        ('leaseExpiresAt', 'timestamp', 'YES', 'NONE', NULL),
        ('heartbeatAt', 'timestamp', 'YES', 'NONE', NULL),
        ('nextRunAt', 'timestamp', 'YES', 'NONE', NULL),
        ('maxRetries', 'int4', 'NO', 'INT', '3'),
        ('lastErrorAt', 'timestamp', 'YES', 'NONE', NULL)
    ) AS req(col, expected_udt, expected_null, default_kind, default_arg)
    WHERE NOT EXISTS (
        SELECT 1
        FROM information_schema.columns c
        WHERE c.table_schema = current_schema()
          AND c.table_name = 'OptimizationJob'
          AND c.column_name = req.col
          AND c.udt_name = req.expected_udt
          AND c.is_nullable = req.expected_null
          AND CASE req.default_kind
              WHEN 'NONE' THEN c.column_default IS NULL
              WHEN 'INT' THEN CASE
                  WHEN c.column_default IS NOT NULL
                   AND regexp_replace(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1'), '::(?:integer|int4|bigint|smallint|numeric)$', '') ~ '^-?[0-9]+$'
                  THEN regexp_replace(regexp_replace(btrim(c.column_default), '^\((.*)\)$', '\1'), '::(?:integer|int4|bigint|smallint|numeric)$', '')::integer = req.default_arg::integer
                  ELSE FALSE
              END
              ELSE FALSE
          END
    )
    LIMIT 1;

    IF v_missing IS NOT NULL THEN
        RAISE EXCEPTION 'Part 39 migration error (Migration B): column % missing or drifted.', v_missing;
    END IF;

    SELECT req.idx || ' (expected cols=' || req.expected_cols || ')'
    INTO v_missing
    FROM (VALUES
        ('OptimizationJob_status_nextRunAt_createdAt_idx', 'status,nextRunAt,createdAt'),
        ('OptimizationJob_status_leaseExpiresAt_idx', 'status,leaseExpiresAt'),
        ('OptimizationJob_workerId_status_idx', 'workerId,status')
    ) AS req(idx, expected_cols)
    WHERE NOT EXISTS (
        SELECT 1
        FROM pg_class tbl
        JOIN pg_namespace n ON n.oid = tbl.relnamespace
        JOIN pg_index ix ON ix.indrelid = tbl.oid
        JOIN pg_class idx ON idx.oid = ix.indexrelid
        JOIN pg_am am ON am.oid = idx.relam
        WHERE n.nspname = current_schema()
          AND tbl.relname = 'OptimizationJob'
          AND idx.relname = req.idx
          AND ix.indisvalid = TRUE
          AND ix.indisready = TRUE
          AND ix.indpred IS NULL
          AND ix.indexprs IS NULL
          AND am.amname = 'btree'
          AND ix.indisunique = FALSE
          AND ix.indisprimary = FALSE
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
        RAISE EXCEPTION 'Part 39 migration error (Migration B): index % missing or columns drifted.', v_missing;
    END IF;
END $$;

COMMIT;
