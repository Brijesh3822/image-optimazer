-- =============================================================================
-- PART 39 — PERSISTENT WORKER LEASE, HEARTBEAT & BACKOFF MIGRATION (DRAFT ONLY)
-- =============================================================================
-- STATUS: NOT APPLIED TO ANY DATABASE. FOR REVIEW ONLY.
-- DO NOT run prisma migrate deploy / db push against staging or baseline DB
-- until Part 38 reconciliation (PART_38_RECONCILIATION_MIGRATION_DRAFT.sql) and
-- owner sign-off on Neon staging branch (ep-shy-leaf-axbe5lhf) are completed.
--
-- Target model: OptimizationJob (prisma/schema.prisma)
-- Purpose:
--   1. Atomic PostgreSQL worker lease claiming via SELECT ... FOR UPDATE SKIP LOCKED
--   2. Unique leaseToken ownership fencing + workerId + heartbeatAt + leaseExpiresAt
--   3. Crashed-worker lease expiration recovery
--   4. Controlled exponential retry & Shopify 429/THROTTLED backoff via nextRunAt
-- =============================================================================

-- 1. Forward-only lease, heartbeat, and retry scheduling columns
ALTER TABLE "OptimizationJob"
    ADD COLUMN IF NOT EXISTS "workerId" TEXT,
    ADD COLUMN IF NOT EXISTS "leaseToken" TEXT,
    ADD COLUMN IF NOT EXISTS "leaseExpiresAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "heartbeatAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "nextRunAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "maxRetries" INTEGER NOT NULL DEFAULT 3,
    ADD COLUMN IF NOT EXISTS "lastErrorAt" TIMESTAMP(3);

-- 2. Partial / composite indexes for low-overhead worker polling and lease recovery
CREATE INDEX IF NOT EXISTS "OptimizationJob_status_nextRunAt_createdAt_idx"
    ON "OptimizationJob"("status", "nextRunAt", "createdAt");

CREATE INDEX IF NOT EXISTS "OptimizationJob_status_leaseExpiresAt_idx"
    ON "OptimizationJob"("status", "leaseExpiresAt");

CREATE INDEX IF NOT EXISTS "OptimizationJob_workerId_status_idx"
    ON "OptimizationJob"("workerId", "status");
