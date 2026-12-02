-- =============================================================================
-- PART 42 — REVIEW-ONLY BILLING & WEBHOOK AUDIT MIGRATION DRAFT (NOT APPLIED)
-- =============================================================================
-- STATUS: FOR REVIEW ONLY. DO NOT APPLY AUTOMATICALLY.
-- DO NOT copy into prisma/migrations/ or run against production/baseline DB
-- until staging inspection and Parts 38 & 39 reconciliation drafts are resolved.
--
-- PURPOSE:
--   1. Preserve active paid Subscription state alongside a pending upgrade
--      attempt (`pendingPlan`, `pendingShopifySubscriptionId`) without overwriting
--      the active tier on the 1:1 Shop <-> Subscription row.
--   2. Track authoritative Shopify webhook timestamps (`shopifyEventUpdatedAt`,
--      `lastSyncedAt`) to enforce cross-replica monotonic ordering.
--   3. Persist durable `BillingEvent` delivery records (`webhookDeliveryId`) for
--      cross-instance idempotency and immutable billing audit history.
-- =============================================================================

ALTER TABLE "Subscription"
    ADD COLUMN IF NOT EXISTS "pendingPlan" "PlanTier",
    ADD COLUMN IF NOT EXISTS "pendingShopifySubscriptionId" TEXT,
    ADD COLUMN IF NOT EXISTS "shopifyEventUpdatedAt" TIMESTAMP(3),
    ADD COLUMN IF NOT EXISTS "lastSyncedAt" TIMESTAMP(3);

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

CREATE UNIQUE INDEX IF NOT EXISTS "BillingEvent_webhookDeliveryId_key"
    ON "BillingEvent"("webhookDeliveryId");

CREATE INDEX IF NOT EXISTS "BillingEvent_shopId_createdAt_idx"
    ON "BillingEvent"("shopId", "createdAt");

CREATE INDEX IF NOT EXISTS "BillingEvent_shopifySubscriptionId_idx"
    ON "BillingEvent"("shopifySubscriptionId");

DO $$
BEGIN
    ALTER TABLE "BillingEvent"
        ADD CONSTRAINT "BillingEvent_shopId_fkey"
        FOREIGN KEY ("shopId") REFERENCES "Shop"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
