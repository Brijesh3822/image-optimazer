import { Prisma } from "../generated/prisma";
import prisma from "../db.server";
import { resolveCanonicalImageOptimizationFileId } from "../utils/validation.server";
import { sanitizeErrorMessage } from "../utils/security.server";

export const REQUIRED_WORKER_LEASE_COLUMNS = [
  "workerId",
  "leaseToken",
  "leaseExpiresAt",
  "heartbeatAt",
  "nextRunAt",
  "maxRetries",
  "lastErrorAt",
] as const;

export interface ClaimedJobRecord {
  id: string;
  shopId: string;
  productId: string;
  imageId: string;
  targetFormat: string | null;
  quality: number | null;
  retryCount: number;
  maxRetries: number;
  workerId: string;
  leaseToken: string;
  leaseExpiresAt: Date;
  createdAt: Date;
  startedAt: Date;
  shop: {
    id: string;
    shopifyDomain: string;
  };
  product: {
    id: string;
    shopifyProductId: string;
    title: string;
  };
  image: {
    id: string;
    shopifyImageId: string;
    shopifyMediaId: string | null;
    originalUrl: string;
    originalFileName: string | null;
    originalSizeBytes: number | null;
    optimizedUrl: string | null;
    optimizedFileName: string | null;
    status: string;
  };
}

export interface RecoveredLeaseRecord {
  id: string;
  shopId: string;
  imageId: string;
  outcome: "requeued" | "failed";
  retryCount: number;
}

export interface LeaseOwnershipResult {
  updated: boolean;
  leaseLost: boolean;
}

export interface CompletedJobPayload {
  targetFileId: string;
  optimizedUrl: string;
  optimizedFileName: string;
  optimizedFormat: string;
  optimizedWidth: number;
  optimizedHeight: number;
  optimizedSize: number;
  originalFileName: string;
  originalFormat: string;
  originalWidth: number;
  originalHeight: number;
  originalSize: number;
  savedBytes: number;
  savedPercentage: number;
}

export interface SkippedJobPayload {
  canonicalFileId: string;
  originalFileName: string;
  originalUrl: string;
  originalSize: number;
  optimizedSize: number;
  originalFormat?: string;
  skipReasonMessage: string;
}

export interface FailedJobPayload {
  canonicalFileId: string;
  originalFileName: string;
  originalUrl: string;
  originalSize: number;
  optimizedSize: number;
  errorMessage: string;
}

export interface WorkerQueueRepository {
  verifyLeaseSchema(): Promise<{ ready: boolean; missingColumns: string[] }>;
  recoverExpiredLeases(params: {
    now: Date;
    batchLimit: number;
    defaultMaxRetries: number;
    orphanTimeoutMs: number;
    backoffDelayMs: number;
  }): Promise<RecoveredLeaseRecord[]>;
  claimNextJob(params: {
    workerId: string;
    leaseToken: string;
    leaseDurationMs: number;
    now: Date;
    excludedShopDomains?: string[];
  }): Promise<ClaimedJobRecord | null>;
  renewLease(params: {
    jobId: string;
    workerId: string;
    leaseToken: string;
    leaseDurationMs: number;
    now: Date;
  }): Promise<boolean>;
  hasRecentCompletedDuplicate(job: ClaimedJobRecord): Promise<boolean>;
  completeJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: CompletedJobPayload;
  }): Promise<LeaseOwnershipResult>;
  skipJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: SkippedJobPayload;
  }): Promise<LeaseOwnershipResult>;
  scheduleRetry(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    errorMessage: string;
    nextRunAt: Date;
    now: Date;
  }): Promise<LeaseOwnershipResult>;
  failJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: FailedJobPayload;
  }): Promise<LeaseOwnershipResult>;
  releaseLeaseOnShutdown(params: {
    jobId: string;
    imageId: string;
    workerId: string;
    leaseToken: string;
    now: Date;
  }): Promise<boolean>;
}

interface RawClaimedJobRow {
  id: string;
  shopId: string;
  productId: string;
  imageId: string;
  targetFormat: string | null;
  quality: number | null;
  retryCount: number;
  maxRetries: number;
  workerId: string;
  leaseToken: string;
  leaseExpiresAt: Date;
  createdAt: Date;
  startedAt: Date;
  shopifyDomain: string;
  shopifyProductId: string;
  productTitle: string;
  shopifyImageId: string;
  shopifyMediaId: string | null;
  originalUrl: string;
  originalFileName: string | null;
  imageOriginalSizeBytes: number | null;
  imageOptimizedUrl: string | null;
  imageOptimizedFileName: string | null;
  imageStatus: string;
}

/**
 * PostgreSQL implementation using transactional `FOR UPDATE SKIP LOCKED` claims,
 * unique `leaseToken` fencing, heartbeats, and crash-safe lease expiration recovery.
 */
export class PostgresWorkerQueueRepository implements WorkerQueueRepository {
  constructor(private readonly db: typeof prisma = prisma) {}

  async verifyLeaseSchema(): Promise<{ ready: boolean; missingColumns: string[] }> {
    const rows = await this.db.$queryRaw<Array<{ column_name: string }>>`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'OptimizationJob'
    `;
    const present = new Set(rows.map((r) => r.column_name));
    const missingColumns = REQUIRED_WORKER_LEASE_COLUMNS.filter((col) => !present.has(col));
    return {
      ready: missingColumns.length === 0,
      missingColumns,
    };
  }

  async recoverExpiredLeases(params: {
    now: Date;
    batchLimit: number;
    defaultMaxRetries: number;
    orphanTimeoutMs: number;
    backoffDelayMs: number;
  }): Promise<RecoveredLeaseRecord[]> {
    const { now, batchLimit, defaultMaxRetries, orphanTimeoutMs, backoffDelayMs } = params;
    const orphanThreshold = new Date(now.getTime() - orphanTimeoutMs);
    const backoffNextRunAt = new Date(now.getTime() + backoffDelayMs);

    return this.db.$transaction(async (tx) => {
      const recovered = await tx.$queryRaw<
        Array<{ id: string; shopId: string; imageId: string; status: string; retryCount: number }>
      >`
        WITH stale AS (
          SELECT j."id"
          FROM "OptimizationJob" j
          WHERE j."status" = 'PROCESSING'::"JobStatus"
            AND (
              (j."leaseExpiresAt" IS NOT NULL AND j."leaseExpiresAt" <= ${now})
              OR (
                j."leaseExpiresAt" IS NULL
                AND j."workerId" IS NULL
                AND j."startedAt" IS NOT NULL
                AND j."startedAt" <= ${orphanThreshold}
              )
            )
          ORDER BY j."leaseExpiresAt" ASC NULLS LAST, j."startedAt" ASC
          LIMIT ${batchLimit}
          FOR UPDATE OF j SKIP LOCKED
        )
        UPDATE "OptimizationJob" j
        SET
          "status" = CASE
            WHEN j."retryCount" < COALESCE(j."maxRetries", ${defaultMaxRetries}) THEN 'PENDING'::"JobStatus"
            ELSE 'FAILED'::"JobStatus"
          END,
          "retryCount" = CASE
            WHEN j."retryCount" < COALESCE(j."maxRetries", ${defaultMaxRetries}) THEN j."retryCount" + 1
            ELSE j."retryCount"
          END,
          "nextRunAt" = CASE
            WHEN j."retryCount" < COALESCE(j."maxRetries", ${defaultMaxRetries}) THEN ${backoffNextRunAt}
            ELSE NULL
          END,
          "completedAt" = CASE
            WHEN j."retryCount" < COALESCE(j."maxRetries", ${defaultMaxRetries}) THEN NULL
            ELSE ${now}
          END,
          "workerId" = NULL,
          "leaseToken" = NULL,
          "leaseExpiresAt" = NULL,
          "heartbeatAt" = NULL,
          "lastErrorAt" = ${now},
          "errorMessage" = CASE
            WHEN j."retryCount" < COALESCE(j."maxRetries", ${defaultMaxRetries})
              THEN 'Recovered after worker lease expired.'
            ELSE 'Job lease expired and reached maximum retry limit.'
          END,
          "updatedAt" = ${now}
        FROM stale
        WHERE j."id" = stale."id"
        RETURNING j."id", j."shopId", j."imageId", j."status"::text AS "status", j."retryCount"
      `;

      if (recovered.length === 0) {
        return [];
      }

      const requeuedImageIds = recovered.filter((r) => r.status === "PENDING").map((r) => r.imageId);
      const failedImageIds = recovered.filter((r) => r.status === "FAILED").map((r) => r.imageId);

      if (requeuedImageIds.length > 0) {
        await tx.image.updateMany({
          where: { id: { in: requeuedImageIds } },
          data: { status: "PENDING" },
        });
      }
      if (failedImageIds.length > 0) {
        await tx.image.updateMany({
          where: { id: { in: failedImageIds } },
          data: {
            status: "FAILED",
            lastError: "Job lease expired and reached maximum retry limit.",
          },
        });
      }

      return recovered.map((r) => ({
        id: r.id,
        shopId: r.shopId,
        imageId: r.imageId,
        outcome: r.status === "PENDING" ? ("requeued" as const) : ("failed" as const),
        retryCount: r.retryCount,
      }));
    });
  }

  async claimNextJob(params: {
    workerId: string;
    leaseToken: string;
    leaseDurationMs: number;
    now: Date;
    excludedShopDomains?: string[];
  }): Promise<ClaimedJobRecord | null> {
    const { workerId, leaseToken, leaseDurationMs, now, excludedShopDomains } = params;
    const leaseExpiresAt = new Date(now.getTime() + leaseDurationMs);
    const excludeFilter =
      excludedShopDomains && excludedShopDomains.length > 0
        ? Prisma.sql`AND NOT (s."shopifyDomain" = ANY(${excludedShopDomains}::text[]))`
        : Prisma.empty;

    return this.db.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<RawClaimedJobRow[]>`
        WITH next_job AS (
          SELECT j."id"
          FROM "OptimizationJob" j
          INNER JOIN "Shop" s ON s."id" = j."shopId"
          WHERE j."status" = 'PENDING'::"JobStatus"
            AND s."installed" = TRUE
            AND (j."nextRunAt" IS NULL OR j."nextRunAt" <= ${now})
            AND j."leaseToken" IS NULL
            ${excludeFilter}
            AND NOT EXISTS (
              SELECT 1
              FROM "OptimizationJob" active
              WHERE active."imageId" = j."imageId"
                AND active."id" <> j."id"
                AND active."status" = 'PROCESSING'::"JobStatus"
            )
          ORDER BY j."nextRunAt" ASC NULLS FIRST, j."createdAt" ASC
          LIMIT 1
          FOR UPDATE OF j SKIP LOCKED
        ),
        claimed AS (
          UPDATE "OptimizationJob" j
          SET
            "status" = 'PROCESSING'::"JobStatus",
            "workerId" = ${workerId},
            "leaseToken" = ${leaseToken},
            "leaseExpiresAt" = ${leaseExpiresAt},
            "heartbeatAt" = ${now},
            "startedAt" = COALESCE(j."startedAt", ${now}),
            "nextRunAt" = NULL,
            "updatedAt" = ${now}
          FROM next_job
          WHERE j."id" = next_job."id"
          RETURNING
            j."id",
            j."shopId",
            j."productId",
            j."imageId",
            j."targetFormat",
            j."quality",
            j."retryCount",
            COALESCE(j."maxRetries", 3) AS "maxRetries",
            j."workerId",
            j."leaseToken",
            j."leaseExpiresAt",
            j."createdAt",
            j."startedAt"
        )
        SELECT
          c.*,
          s."shopifyDomain",
          p."shopifyProductId",
          p."title" AS "productTitle",
          i."shopifyImageId",
          i."shopifyMediaId",
          i."originalUrl",
          i."originalFileName",
          i."originalSizeBytes" AS "imageOriginalSizeBytes",
          i."optimizedUrl" AS "imageOptimizedUrl",
          i."optimizedFileName" AS "imageOptimizedFileName",
          i."status"::text AS "imageStatus"
        FROM claimed c
        INNER JOIN "Shop" s ON s."id" = c."shopId"
        INNER JOIN "Product" p ON p."id" = c."productId"
        INNER JOIN "Image" i ON i."id" = c."imageId"
      `;

      const row = rows[0];
      if (!row) return null;

      await tx.image.updateMany({
        where: { id: row.imageId },
        data: { status: "PROCESSING" },
      });

      return {
        id: row.id,
        shopId: row.shopId,
        productId: row.productId,
        imageId: row.imageId,
        targetFormat: row.targetFormat,
        quality: row.quality,
        retryCount: row.retryCount,
        maxRetries: row.maxRetries,
        workerId: row.workerId,
        leaseToken: row.leaseToken,
        leaseExpiresAt: new Date(row.leaseExpiresAt),
        createdAt: new Date(row.createdAt),
        startedAt: new Date(row.startedAt),
        shop: {
          id: row.shopId,
          shopifyDomain: row.shopifyDomain,
        },
        product: {
          id: row.productId,
          shopifyProductId: row.shopifyProductId,
          title: row.productTitle,
        },
        image: {
          id: row.imageId,
          shopifyImageId: row.shopifyImageId,
          shopifyMediaId: row.shopifyMediaId,
          originalUrl: row.originalUrl,
          originalFileName: row.originalFileName,
          originalSizeBytes: row.imageOriginalSizeBytes,
          optimizedUrl: row.imageOptimizedUrl,
          optimizedFileName: row.imageOptimizedFileName,
          status: row.imageStatus,
        },
      };
    });
  }

  async renewLease(params: {
    jobId: string;
    workerId: string;
    leaseToken: string;
    leaseDurationMs: number;
    now: Date;
  }): Promise<boolean> {
    const newExpiresAt = new Date(params.now.getTime() + params.leaseDurationMs);
    const updated = await this.db.$executeRaw`
      UPDATE "OptimizationJob"
      SET
        "leaseExpiresAt" = ${newExpiresAt},
        "heartbeatAt" = ${params.now},
        "updatedAt" = ${params.now}
      WHERE "id" = ${params.jobId}
        AND "workerId" = ${params.workerId}
        AND "leaseToken" = ${params.leaseToken}
        AND "status" = 'PROCESSING'::"JobStatus"
    `;
    return updated > 0;
  }

  async hasRecentCompletedDuplicate(job: ClaimedJobRecord): Promise<boolean> {
    const existing = await this.db.optimizationJob.findFirst({
      where: {
        shopId: job.shopId,
        imageId: job.imageId,
        id: { not: job.id },
        status: "COMPLETED",
        completedAt: { gte: job.createdAt },
        savedBytes: { gt: 0 },
      },
      select: { id: true },
    });
    return Boolean(existing);
  }

  async completeJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: CompletedJobPayload;
  }): Promise<LeaseOwnershipResult> {
    const { job, workerId, leaseToken, now, payload } = params;

    return this.db.$transaction(async (tx) => {
      const updated = await tx.$executeRaw`
        UPDATE "OptimizationJob"
        SET
          "status" = 'COMPLETED'::"JobStatus",
          "completedAt" = ${now},
          "originalSizeBytes" = ${payload.originalSize},
          "optimizedSizeBytes" = ${payload.optimizedSize},
          "savedBytes" = ${payload.savedBytes},
          "compressionPercent" = ${payload.savedPercentage},
          "errorMessage" = NULL,
          "workerId" = NULL,
          "leaseToken" = NULL,
          "leaseExpiresAt" = NULL,
          "heartbeatAt" = NULL,
          "nextRunAt" = NULL,
          "updatedAt" = ${now}
        WHERE "id" = ${job.id}
          AND "workerId" = ${workerId}
          AND "leaseToken" = ${leaseToken}
          AND "status" = 'PROCESSING'::"JobStatus"
      `;

      if (updated === 0) {
        return { updated: false, leaseLost: true };
      }

      if (payload.targetFileId !== job.image.shopifyImageId) {
        await tx.imageOptimization.deleteMany({
          where: {
            shop: job.shop.shopifyDomain,
            fileId: job.image.shopifyImageId,
          },
        });
      }

      await tx.image.updateMany({
        where: { id: job.image.id },
        data: {
          status: "OPTIMIZED",
          shopifyMediaId: payload.targetFileId,
          optimizedUrl: payload.optimizedUrl,
          optimizedFileName: payload.optimizedFileName,
          originalSizeBytes: payload.originalSize,
          optimizedSizeBytes: payload.optimizedSize,
          savedBytes: payload.savedBytes,
          compressionPercent: payload.savedPercentage,
          optimizedWidth: payload.optimizedWidth,
          optimizedHeight: payload.optimizedHeight,
          optimizedFormat: payload.optimizedFormat,
          optimizedAt: now,
          lastError: null,
        },
      });

      await tx.imageOptimization.upsert({
        where: {
          shop_fileId: {
            shop: job.shop.shopifyDomain,
            fileId: payload.targetFileId,
          },
        },
        create: {
          shop: job.shop.shopifyDomain,
          fileId: payload.targetFileId,
          originalFileName: payload.originalFileName,
          optimizedFileName: payload.optimizedFileName,
          originalUrl: job.image.originalUrl,
          optimizedUrl: payload.optimizedUrl,
          originalSize: payload.originalSize,
          optimizedSize: payload.optimizedSize,
          savedBytes: payload.savedBytes,
          savedPercentage: payload.savedPercentage,
          originalFormat: payload.originalFormat,
          optimizedFormat: payload.optimizedFormat,
          originalWidth: payload.originalWidth,
          originalHeight: payload.originalHeight,
          optimizedWidth: payload.optimizedWidth,
          optimizedHeight: payload.optimizedHeight,
          status: "COMPLETED",
          errorMessage: null,
        },
        update: {
          originalFileName: payload.originalFileName,
          optimizedFileName: payload.optimizedFileName,
          optimizedUrl: payload.optimizedUrl,
          originalSize: payload.originalSize,
          optimizedSize: payload.optimizedSize,
          savedBytes: payload.savedBytes,
          savedPercentage: payload.savedPercentage,
          originalFormat: payload.originalFormat,
          optimizedFormat: payload.optimizedFormat,
          originalWidth: payload.originalWidth,
          originalHeight: payload.originalHeight,
          optimizedWidth: payload.optimizedWidth,
          optimizedHeight: payload.optimizedHeight,
          status: "COMPLETED",
          errorMessage: null,
        },
      });

      return { updated: true, leaseLost: false };
    });
  }

  async skipJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: SkippedJobPayload;
  }): Promise<LeaseOwnershipResult> {
    const { job, workerId, leaseToken, now, payload } = params;

    return this.db.$transaction(async (tx) => {
      const updated = await tx.$executeRaw`
        UPDATE "OptimizationJob"
        SET
          "status" = 'COMPLETED'::"JobStatus",
          "completedAt" = ${now},
          "originalSizeBytes" = ${payload.originalSize},
          "optimizedSizeBytes" = ${payload.optimizedSize},
          "savedBytes" = 0,
          "compressionPercent" = 0,
          "errorMessage" = ${payload.skipReasonMessage},
          "workerId" = NULL,
          "leaseToken" = NULL,
          "leaseExpiresAt" = NULL,
          "heartbeatAt" = NULL,
          "nextRunAt" = NULL,
          "updatedAt" = ${now}
        WHERE "id" = ${job.id}
          AND "workerId" = ${workerId}
          AND "leaseToken" = ${leaseToken}
          AND "status" = 'PROCESSING'::"JobStatus"
      `;

      if (updated === 0) {
        return { updated: false, leaseLost: true };
      }

      await tx.image.updateMany({
        where: { id: job.image.id },
        data: {
          status: "OPTIMIZED",
          originalSizeBytes: payload.originalSize,
          optimizedSizeBytes: payload.optimizedSize,
          savedBytes: 0,
          compressionPercent: 0,
          optimizedAt: now,
          lastError: payload.skipReasonMessage,
        },
      });

      await tx.imageOptimization.upsert({
        where: {
          shop_fileId: {
            shop: job.shop.shopifyDomain,
            fileId: payload.canonicalFileId,
          },
        },
        create: {
          shop: job.shop.shopifyDomain,
          fileId: payload.canonicalFileId,
          originalFileName: payload.originalFileName,
          originalUrl: payload.originalUrl,
          originalSize: payload.originalSize,
          optimizedSize: payload.optimizedSize,
          savedBytes: 0,
          savedPercentage: 0,
          originalFormat: payload.originalFormat,
          status: "SKIPPED",
          errorMessage: payload.skipReasonMessage,
        },
        update: {
          originalSize: payload.originalSize,
          optimizedSize: payload.optimizedSize,
          savedBytes: 0,
          savedPercentage: 0,
          status: "SKIPPED",
          errorMessage: payload.skipReasonMessage,
        },
      });

      return { updated: true, leaseLost: false };
    });
  }

  async scheduleRetry(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    errorMessage: string;
    nextRunAt: Date;
    now: Date;
  }): Promise<LeaseOwnershipResult> {
    const safeError = sanitizeErrorMessage(params.errorMessage, "Temporary optimization failure.");

    return this.db.$transaction(async (tx) => {
      const updated = await tx.$executeRaw`
        UPDATE "OptimizationJob"
        SET
          "status" = 'PENDING'::"JobStatus",
          "retryCount" = "retryCount" + 1,
          "nextRunAt" = ${params.nextRunAt},
          "lastErrorAt" = ${params.now},
          "errorMessage" = ${safeError},
          "workerId" = NULL,
          "leaseToken" = NULL,
          "leaseExpiresAt" = NULL,
          "heartbeatAt" = NULL,
          "updatedAt" = ${params.now}
        WHERE "id" = ${params.job.id}
          AND "workerId" = ${params.workerId}
          AND "leaseToken" = ${params.leaseToken}
          AND "status" = 'PROCESSING'::"JobStatus"
      `;

      if (updated === 0) {
        return { updated: false, leaseLost: true };
      }

      await tx.image.updateMany({
        where: { id: params.job.image.id },
        data: {
          status: "PENDING",
          lastError: safeError,
        },
      });

      return { updated: true, leaseLost: false };
    });
  }

  async failJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: FailedJobPayload;
  }): Promise<LeaseOwnershipResult> {
    const { job, workerId, leaseToken, now, payload } = params;
    const safeError = sanitizeErrorMessage(payload.errorMessage, "Optimization failed.");
    const canonicalFileId = payload.canonicalFileId || resolveCanonicalImageOptimizationFileId(job.image);

    return this.db.$transaction(async (tx) => {
      const updated = await tx.$executeRaw`
        UPDATE "OptimizationJob"
        SET
          "status" = 'FAILED'::"JobStatus",
          "completedAt" = ${now},
          "lastErrorAt" = ${now},
          "errorMessage" = ${safeError},
          "workerId" = NULL,
          "leaseToken" = NULL,
          "leaseExpiresAt" = NULL,
          "heartbeatAt" = NULL,
          "nextRunAt" = NULL,
          "updatedAt" = ${now}
        WHERE "id" = ${job.id}
          AND "workerId" = ${workerId}
          AND "leaseToken" = ${leaseToken}
          AND "status" = 'PROCESSING'::"JobStatus"
      `;

      if (updated === 0) {
        return { updated: false, leaseLost: true };
      }

      await tx.image.updateMany({
        where: { id: job.image.id },
        data: {
          status: "FAILED",
          lastError: safeError,
        },
      });

      await tx.imageOptimization.upsert({
        where: {
          shop_fileId: {
            shop: job.shop.shopifyDomain,
            fileId: canonicalFileId,
          },
        },
        create: {
          shop: job.shop.shopifyDomain,
          fileId: canonicalFileId,
          originalFileName: payload.originalFileName,
          originalUrl: payload.originalUrl,
          originalSize: payload.originalSize,
          optimizedSize: payload.optimizedSize,
          savedBytes: 0,
          savedPercentage: 0,
          status: "FAILED",
          errorMessage: safeError,
        },
        update: {
          status: "FAILED",
          errorMessage: safeError,
        },
      });

      return { updated: true, leaseLost: false };
    });
  }

  async releaseLeaseOnShutdown(params: {
    jobId: string;
    imageId: string;
    workerId: string;
    leaseToken: string;
    now: Date;
  }): Promise<boolean> {
    return this.db.$transaction(async (tx) => {
      const updated = await tx.$executeRaw`
        UPDATE "OptimizationJob"
        SET
          "status" = 'PENDING'::"JobStatus",
          "nextRunAt" = ${params.now},
          "errorMessage" = 'Released during graceful worker shutdown.',
          "workerId" = NULL,
          "leaseToken" = NULL,
          "leaseExpiresAt" = NULL,
          "heartbeatAt" = NULL,
          "updatedAt" = ${params.now}
        WHERE "id" = ${params.jobId}
          AND "workerId" = ${params.workerId}
          AND "leaseToken" = ${params.leaseToken}
          AND "status" = 'PROCESSING'::"JobStatus"
      `;

      if (updated === 0) {
        return false;
      }

      await tx.image.updateMany({
        where: { id: params.imageId },
        data: { status: "PENDING" },
      });

      return true;
    });
  }
}
