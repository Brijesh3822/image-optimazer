// Safety guard: ensure zero connections to external/baseline PostgreSQL databases
process.env.DATABASE_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.DIRECT_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.ALLOW_TEST_LOOPBACK = "true";

import fs from "node:fs";
import path from "node:path";
import type {
  ClaimedJobRecord,
  CompletedJobPayload,
  FailedJobPayload,
  LeaseOwnershipResult,
  RecoveredLeaseRecord,
  SkippedJobPayload,
  WorkerQueueRepository,
} from "../app/services/workerQueue.server";
import { OptimizationWorkerRunner, type WorkerConfig } from "../app/services/workerRunner.server";
import {
  LeaseLostError,
  PermanentJobError,
  ShopifyThrottledError,
  TransientJobError,
  calculateRetryBackoffMs,
  classifyWorkerError,
  parseRetryAfterHeader,
} from "../app/utils/workerRetry.server";
import { executeShopifyGraphQLWithRetry, sleepWithSignal } from "../app/services/shopifyRetry.server";
import { shouldSkipWebhookImageUpdate } from "../app/utils/webhookEcho.server";
import { sanitizeErrorMessage } from "../app/utils/security.server";

interface SimJobRow {
  id: string;
  shopId: string;
  shopifyDomain: string;
  shopInstalled: boolean;
  productId: string;
  shopifyProductId: string;
  productTitle: string;
  imageId: string;
  shopifyImageId: string;
  shopifyMediaId: string | null;
  originalUrl: string;
  originalFileName: string;
  originalSizeBytes: number | null;
  optimizedUrl: string | null;
  optimizedFileName: string | null;
  imageStatus: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELLED";
  targetFormat: string | null;
  quality: number | null;
  retryCount: number;
  maxRetries: number;
  workerId: string | null;
  leaseToken: string | null;
  leaseExpiresAt: Date | null;
  heartbeatAt: Date | null;
  nextRunAt: Date | null;
  startedAt: Date | null;
  completedAt: Date | null;
  lastErrorAt: Date | null;
  errorMessage: string | null;
  savedBytes: number | null;
  createdAt: Date;
}

class InMemoryWorkerQueueRepository implements WorkerQueueRepository {
  readonly jobs = new Map<string, SimJobRow>();
  readonly optimizationRecords = new Map<string, { status: string; errorMessage: string | null }>();
  missingSchemaColumns: string[] = [];
  throwDbErrorOnClaim = false;
  throwDbErrorOnRecovery = false;

  addJob(partial: Partial<SimJobRow> & { id: string; imageId: string }) {
    const now = new Date();
    const row: SimJobRow = {
      id: partial.id,
      shopId: partial.shopId ?? "shop_1",
      shopifyDomain: partial.shopifyDomain ?? "demo-shop.myshopify.com",
      shopInstalled: partial.shopInstalled ?? true,
      productId: partial.productId ?? "prod_1",
      shopifyProductId: partial.shopifyProductId ?? "gid://shopify/Product/100",
      productTitle: partial.productTitle ?? "Sample Tee",
      imageId: partial.imageId,
      shopifyImageId: partial.shopifyImageId ?? `gid://shopify/MediaImage/${partial.imageId}`,
      shopifyMediaId: partial.shopifyMediaId ?? `gid://shopify/MediaImage/${partial.imageId}`,
      originalUrl: partial.originalUrl ?? `https://cdn.shopify.com/s/files/1/${partial.imageId}.png`,
      originalFileName: partial.originalFileName ?? `${partial.imageId}.png`,
      originalSizeBytes: partial.originalSizeBytes ?? 50000,
      optimizedUrl: partial.optimizedUrl ?? null,
      optimizedFileName: partial.optimizedFileName ?? null,
      imageStatus: partial.imageStatus ?? "PENDING",
      status: partial.status ?? "PENDING",
      targetFormat: partial.targetFormat ?? "webp",
      quality: partial.quality ?? 80,
      retryCount: partial.retryCount ?? 0,
      maxRetries: partial.maxRetries ?? 3,
      workerId: partial.workerId ?? null,
      leaseToken: partial.leaseToken ?? null,
      leaseExpiresAt: partial.leaseExpiresAt ?? null,
      heartbeatAt: partial.heartbeatAt ?? null,
      nextRunAt: partial.nextRunAt ?? null,
      startedAt: partial.startedAt ?? null,
      completedAt: partial.completedAt ?? null,
      lastErrorAt: partial.lastErrorAt ?? null,
      errorMessage: partial.errorMessage ?? null,
      savedBytes: partial.savedBytes ?? null,
      createdAt: partial.createdAt ?? now,
    };
    this.jobs.set(row.id, row);
    return row;
  }

  async verifyLeaseSchema(): Promise<{ ready: boolean; missingColumns: string[] }> {
    return {
      ready: this.missingSchemaColumns.length === 0,
      missingColumns: [...this.missingSchemaColumns],
    };
  }

  async recoverExpiredLeases(params: {
    now: Date;
    batchLimit: number;
    defaultMaxRetries: number;
    orphanTimeoutMs: number;
    backoffDelayMs: number;
  }): Promise<RecoveredLeaseRecord[]> {
    if (this.throwDbErrorOnRecovery) {
      throw Object.assign(new Error("Can't reach database server at host:5432"), { code: "P1001" });
    }

    const results: RecoveredLeaseRecord[] = [];
    const orphanThreshold = new Date(params.now.getTime() - params.orphanTimeoutMs);
    const candidates = Array.from(this.jobs.values())
      .filter((j) => {
        if (j.status !== "PROCESSING") return false;
        if (j.leaseExpiresAt && j.leaseExpiresAt.getTime() <= params.now.getTime()) return true;
        if (!j.leaseExpiresAt && !j.workerId && j.startedAt && j.startedAt.getTime() <= orphanThreshold.getTime()) {
          return true;
        }
        return false;
      })
      .slice(0, params.batchLimit);

    for (const row of candidates) {
      const limit = row.maxRetries ?? params.defaultMaxRetries;
      if (row.retryCount < limit) {
        row.status = "PENDING";
        row.retryCount += 1;
        row.nextRunAt = new Date(params.now.getTime() + params.backoffDelayMs);
        row.errorMessage = "Recovered after worker lease expired.";
        row.imageStatus = "PENDING";
      } else {
        row.status = "FAILED";
        row.completedAt = params.now;
        row.nextRunAt = null;
        row.errorMessage = "Job lease expired and reached maximum retry limit.";
        row.imageStatus = "FAILED";
      }
      row.workerId = null;
      row.leaseToken = null;
      row.leaseExpiresAt = null;
      row.heartbeatAt = null;
      row.lastErrorAt = params.now;

      results.push({
        id: row.id,
        shopId: row.shopId,
        imageId: row.imageId,
        outcome: row.status === "PENDING" ? "requeued" : "failed",
        retryCount: row.retryCount,
      });
    }

    return results;
  }

  async claimNextJob(params: {
    workerId: string;
    leaseToken: string;
    leaseDurationMs: number;
    now: Date;
  }): Promise<ClaimedJobRecord | null> {
    if (this.throwDbErrorOnClaim) {
      throw Object.assign(new Error("Can't reach database server at host:5432"), { code: "P1001" });
    }

    const allJobs = Array.from(this.jobs.values());
    const processingImageIds = new Set(
      allJobs.filter((j) => j.status === "PROCESSING").map((j) => j.imageId)
    );

    const eligible = allJobs
      .filter((j) => {
        if (j.status !== "PENDING") return false;
        if (!j.shopInstalled) return false;
        if (j.leaseToken !== null) return false;
        if (j.nextRunAt && j.nextRunAt.getTime() > params.now.getTime()) return false;
        if (processingImageIds.has(j.imageId)) return false;
        return true;
      })
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    const row = eligible[0];
    if (!row) return null;

    row.status = "PROCESSING";
    row.workerId = params.workerId;
    row.leaseToken = params.leaseToken;
    row.leaseExpiresAt = new Date(params.now.getTime() + params.leaseDurationMs);
    row.heartbeatAt = params.now;
    row.startedAt = row.startedAt ?? params.now;
    row.nextRunAt = null;
    row.imageStatus = "PROCESSING";

    return {
      id: row.id,
      shopId: row.shopId,
      productId: row.productId,
      imageId: row.imageId,
      targetFormat: row.targetFormat,
      quality: row.quality,
      retryCount: row.retryCount,
      maxRetries: row.maxRetries,
      workerId: params.workerId,
      leaseToken: params.leaseToken,
      leaseExpiresAt: row.leaseExpiresAt,
      createdAt: row.createdAt,
      startedAt: row.startedAt,
      shop: { id: row.shopId, shopifyDomain: row.shopifyDomain },
      product: { id: row.productId, shopifyProductId: row.shopifyProductId, title: row.productTitle },
      image: {
        id: row.imageId,
        shopifyImageId: row.shopifyImageId,
        shopifyMediaId: row.shopifyMediaId,
        originalUrl: row.originalUrl,
        originalFileName: row.originalFileName,
        originalSizeBytes: row.originalSizeBytes,
        optimizedUrl: row.optimizedUrl,
        optimizedFileName: row.optimizedFileName,
        status: row.imageStatus,
      },
    };
  }

  async renewLease(params: {
    jobId: string;
    workerId: string;
    leaseToken: string;
    leaseDurationMs: number;
    now: Date;
  }): Promise<boolean> {
    const row = this.jobs.get(params.jobId);
    if (
      !row ||
      row.status !== "PROCESSING" ||
      row.workerId !== params.workerId ||
      row.leaseToken !== params.leaseToken
    ) {
      return false;
    }
    row.leaseExpiresAt = new Date(params.now.getTime() + params.leaseDurationMs);
    row.heartbeatAt = params.now;
    return true;
  }

  async hasRecentCompletedDuplicate(job: ClaimedJobRecord): Promise<boolean> {
    for (const row of this.jobs.values()) {
      if (
        row.shopId === job.shopId &&
        row.imageId === job.imageId &&
        row.id !== job.id &&
        row.status === "COMPLETED" &&
        row.completedAt &&
        row.completedAt.getTime() >= job.createdAt.getTime() &&
        (row.savedBytes ?? 0) > 0
      ) {
        return true;
      }
    }
    return false;
  }

  private ownsLease(jobId: string, workerId: string, leaseToken: string): SimJobRow | null {
    const row = this.jobs.get(jobId);
    if (!row || row.status !== "PROCESSING" || row.workerId !== workerId || row.leaseToken !== leaseToken) {
      return null;
    }
    return row;
  }

  async completeJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: CompletedJobPayload;
  }): Promise<LeaseOwnershipResult> {
    const row = this.ownsLease(params.job.id, params.workerId, params.leaseToken);
    if (!row) return { updated: false, leaseLost: true };

    row.status = "COMPLETED";
    row.completedAt = params.now;
    row.savedBytes = params.payload.savedBytes;
    row.errorMessage = null;
    row.workerId = null;
    row.leaseToken = null;
    row.leaseExpiresAt = null;
    row.heartbeatAt = null;
    row.imageStatus = "OPTIMIZED";
    row.optimizedUrl = params.payload.optimizedUrl;
    row.optimizedFileName = params.payload.optimizedFileName;
    this.optimizationRecords.set(`${row.shopifyDomain}:${params.payload.targetFileId}`, {
      status: "COMPLETED",
      errorMessage: null,
    });
    return { updated: true, leaseLost: false };
  }

  async skipJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: SkippedJobPayload;
  }): Promise<LeaseOwnershipResult> {
    const row = this.ownsLease(params.job.id, params.workerId, params.leaseToken);
    if (!row) return { updated: false, leaseLost: true };

    row.status = "COMPLETED";
    row.completedAt = params.now;
    row.savedBytes = 0;
    row.errorMessage = params.payload.skipReasonMessage;
    row.workerId = null;
    row.leaseToken = null;
    row.leaseExpiresAt = null;
    row.heartbeatAt = null;
    row.imageStatus = "OPTIMIZED";
    this.optimizationRecords.set(`${row.shopifyDomain}:${params.payload.canonicalFileId}`, {
      status: "SKIPPED",
      errorMessage: params.payload.skipReasonMessage,
    });
    return { updated: true, leaseLost: false };
  }

  async scheduleRetry(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    errorMessage: string;
    nextRunAt: Date;
    now: Date;
  }): Promise<LeaseOwnershipResult> {
    const row = this.ownsLease(params.job.id, params.workerId, params.leaseToken);
    if (!row) return { updated: false, leaseLost: true };

    row.status = "PENDING";
    row.retryCount += 1;
    row.nextRunAt = params.nextRunAt;
    row.lastErrorAt = params.now;
    row.errorMessage = params.errorMessage;
    row.workerId = null;
    row.leaseToken = null;
    row.leaseExpiresAt = null;
    row.heartbeatAt = null;
    row.imageStatus = "PENDING";
    return { updated: true, leaseLost: false };
  }

  async failJob(params: {
    job: ClaimedJobRecord;
    workerId: string;
    leaseToken: string;
    now: Date;
    payload: FailedJobPayload;
  }): Promise<LeaseOwnershipResult> {
    const row = this.ownsLease(params.job.id, params.workerId, params.leaseToken);
    if (!row) return { updated: false, leaseLost: true };

    row.status = "FAILED";
    row.completedAt = params.now;
    row.lastErrorAt = params.now;
    row.errorMessage = params.payload.errorMessage;
    row.workerId = null;
    row.leaseToken = null;
    row.leaseExpiresAt = null;
    row.heartbeatAt = null;
    row.imageStatus = "FAILED";
    this.optimizationRecords.set(`${row.shopifyDomain}:${params.payload.canonicalFileId}`, {
      status: "FAILED",
      errorMessage: params.payload.errorMessage,
    });
    return { updated: true, leaseLost: false };
  }

  async releaseLeaseOnShutdown(params: {
    jobId: string;
    imageId: string;
    workerId: string;
    leaseToken: string;
    now: Date;
  }): Promise<boolean> {
    const row = this.ownsLease(params.jobId, params.workerId, params.leaseToken);
    if (!row) return false;

    row.status = "PENDING";
    row.nextRunAt = params.now;
    row.errorMessage = "Released during graceful worker shutdown.";
    row.workerId = null;
    row.leaseToken = null;
    row.leaseExpiresAt = null;
    row.heartbeatAt = null;
    row.imageStatus = "PENDING";
    return true;
  }
}

function makeCompletedPayload(job: ClaimedJobRecord): CompletedJobPayload {
  return {
    targetFileId: job.image.shopifyMediaId || job.image.shopifyImageId,
    optimizedUrl: `https://cdn.shopify.com/s/files/1/${job.imageId}.webp?v=2`,
    optimizedFileName: `${job.imageId}.webp`,
    optimizedFormat: "webp",
    optimizedWidth: 800,
    optimizedHeight: 600,
    optimizedSize: 12000,
    originalFileName: job.image.originalFileName || "img.png",
    originalFormat: "png",
    originalWidth: 800,
    originalHeight: 600,
    originalSize: 50000,
    savedBytes: 38000,
    savedPercentage: 76,
  };
}

function baseWorkerConfig(workerId: string, overrides: Partial<WorkerConfig> = {}): WorkerConfig {
  return {
    workerId,
    concurrency: 2,
    pollIntervalMs: 30,
    leaseDurationMs: 5000,
    heartbeatIntervalMs: 500,
    recoveryIntervalMs: 1000,
    maxRetries: 3,
    retryBaseDelayMs: 100,
    retryMaxDelayMs: 5000,
    orphanTimeoutMs: 180_000,
    shutdownGraceMs: 500,
    healthPort: 0,
    ...overrides,
  };
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, name: string, detail?: string) {
    if (condition) {
      console.log(`PASS: ${name}`);
      passed++;
    } else {
      console.error(`FAIL: ${name}${detail ? ` (${detail})` : ""}`);
      failed++;
    }
  }

  const noopLogger = () => {};

  console.log("==========================================================");
  console.log("PART 39 — PERSISTENT WORKER & QUEUE RELIABILITY TEST SUITE");
  console.log("==========================================================\n");

  // -----------------------------------------------------------------
  // 1. Retry Classifier, Backoff & Shopify Throttling Helper
  // -----------------------------------------------------------------
  console.log("--- 1. Retry Classification & Backoff ---");
  {
    assert(parseRetryAfterHeader("12") === 12000, "Parses integer Retry-After seconds header");
    const futureIso = new Date(Date.now() + 15000).toUTCString();
    const parsedDate = parseRetryAfterHeader(futureIso, Date.now());
    assert(typeof parsedDate === "number" && parsedDate >= 13000 && parsedDate <= 16000, "Parses HTTP-date Retry-After");

    const b0 = calculateRetryBackoffMs(0, { baseDelayMs: 5000, maxDelayMs: 60000, jitterRatio: 0 });
    const b1 = calculateRetryBackoffMs(1, { baseDelayMs: 5000, maxDelayMs: 60000, jitterRatio: 0 });
    const bAfter = calculateRetryBackoffMs(0, {
      baseDelayMs: 5000,
      maxDelayMs: 60000,
      retryAfterMs: 25000,
      jitterRatio: 0,
    });
    assert(b0 === 5000 && b1 === 10000, "Exponential backoff doubles deterministically");
    assert(bAfter === 25000, "Respects higher Shopify Retry-After floor");

    assert(
      classifyWorkerError(new ShopifyThrottledError("Rate limited", { retryAfterMs: 12000 })).category === "throttled",
      "Classifies ShopifyThrottledError as throttled"
    );
    assert(
      classifyWorkerError(new TransientJobError("ECONNRESET")).category === "transient",
      "Classifies TransientJobError as transient"
    );
    assert(
      classifyWorkerError(new PermanentJobError("Missing write_files access scope")).retryable === false,
      "Classifies PermanentJobError (missing scope) as non-retryable"
    );
    assert(
      classifyWorkerError(new LeaseLostError("j1", "w1")).category === "lease_lost",
      "Classifies LeaseLostError as lease_lost"
    );

    // Inline GraphQL retry on transient 429 Retry-After: 0 -> succeeds cleanly
    let gqlCalls = 0;
    const gqlRes = await executeShopifyGraphQLWithRetry(
      async () => {
        gqlCalls++;
        if (gqlCalls === 1) {
          return new Response(JSON.stringify({ errors: [{ message: "Throttled" }] }), {
            status: 429,
            headers: { "Retry-After": "1" },
          });
        }
        return new Response(JSON.stringify({ data: { ok: true } }), { status: 200 });
      },
      { operation: "testGql", baseDelayMs: 50, inlineWaitCapMs: 2000, maxInlineRetries: 2 }
    );
    assert(gqlCalls === 2 && (gqlRes as { data?: { ok?: boolean } }).data?.ok === true, "Inline GraphQL helper retries short 429 and recovers");

    // Long Retry-After > inlineWaitCapMs throws ShopifyThrottledError for PostgreSQL backoff scheduling
    let caughtLongThrottle: unknown = null;
    try {
      await executeShopifyGraphQLWithRetry(
        async () =>
          new Response(JSON.stringify({ errors: [{ extensions: { code: "THROTTLED" }, message: "Throttled" }] }), {
            status: 200,
            headers: { "Retry-After": "30" },
          }),
        { operation: "testLongGql", inlineWaitCapMs: 2000, maxInlineRetries: 1 }
      );
    } catch (e) {
      caughtLongThrottle = e;
    }
    assert(
      caughtLongThrottle instanceof ShopifyThrottledError && (caughtLongThrottle.retryAfterMs ?? 0) >= 30000,
      "Long GraphQL THROTTLED throws ShopifyThrottledError with retryAfterMs >= 30s"
    );
  }

  // -----------------------------------------------------------------
  // 2. Atomic Claiming & Two-Worker Duplicate Prevention
  // -----------------------------------------------------------------
  console.log("\n--- 2. Atomic Claiming & Two-Worker Race Prevention ---");
  {
    const repo = new InMemoryWorkerQueueRepository();
    for (let i = 1; i <= 6; i++) {
      repo.addJob({ id: `job-${i}`, imageId: `img-${i}` });
    }
    repo.addJob({ id: "job-uninstalled", imageId: "img-u", shopInstalled: false });
    repo.addJob({
      id: "job-future",
      imageId: "img-future",
      nextRunAt: new Date(Date.now() + 60_000),
    });

    const executions = new Map<string, number>();
    const execFn = async (job: ClaimedJobRecord) => {
      executions.set(job.id, (executions.get(job.id) ?? 0) + 1);
      await sleepWithSignal(25);
      return { kind: "completed" as const, payload: makeCompletedPayload(job) };
    };

    const workerA = new OptimizationWorkerRunner(repo, execFn, baseWorkerConfig("worker-A", { concurrency: 2 }), {
      logger: noopLogger,
    });
    const workerB = new OptimizationWorkerRunner(repo, execFn, baseWorkerConfig("worker-B", { concurrency: 2 }), {
      logger: noopLogger,
    });

    const pA = workerA.start();
    const pB = workerB.start();

    // Wait until all 6 eligible jobs complete
    const deadline = Date.now() + 4000;
    while (
      Date.now() < deadline &&
      Array.from(repo.jobs.values()).filter((j) => j.status === "COMPLETED").length < 6
    ) {
      await sleepWithSignal(20);
    }

    await workerA.shutdown("SIGTERM");
    await workerB.shutdown("SIGTERM");
    await Promise.allSettled([pA, pB]);

    const completedCount = Array.from(repo.jobs.values()).filter((j) => j.status === "COMPLETED").length;
    const allExecutedExactlyOnce = [1, 2, 3, 4, 5, 6].every((i) => executions.get(`job-${i}`) === 1);
    assert(completedCount === 6 && allExecutedExactlyOnce, "Two workers processed 6 jobs with zero duplicates");
    assert(repo.jobs.get("job-uninstalled")?.status === "PENDING", "Does not claim jobs for uninstalled shop");
    assert(repo.jobs.get("job-future")?.status === "PENDING", "Does not claim jobs with future nextRunAt");
  }

  // -----------------------------------------------------------------
  // 3. Lease Expiration, Crashed-Worker Recovery & Ownership Fencing
  // -----------------------------------------------------------------
  console.log("\n--- 3. Lease Expiration, Recovery & Ownership Fencing ---");
  {
    let clockMs = 1_700_000_000_000;
    const repo = new InMemoryWorkerQueueRepository();
    repo.addJob({ id: "job-crash", imageId: "img-crash", maxRetries: 2 });

    // Simulate Worker A claiming job-crash and crashing mid-execution
    const claimedA = await repo.claimNextJob({
      workerId: "worker-crashed",
      leaseToken: "lease-token-A",
      leaseDurationMs: 5000,
      now: new Date(clockMs),
    });
    assert(claimedA !== null && repo.jobs.get("job-crash")?.status === "PROCESSING", "Worker A claimed job-crash");

    // Advance clock 6 seconds past lease expiration (leaseDurationMs=5000)
    clockMs += 6000;

    // Worker B recovers expired lease cleanly
    const workerB = new OptimizationWorkerRunner(
      repo,
      async (job) => ({ kind: "completed" as const, payload: makeCompletedPayload(job) }),
      baseWorkerConfig("worker-B", { retryBaseDelayMs: 0 }),
      { nowFn: () => new Date(clockMs), logger: noopLogger }
    );
    const recoveredCount = await workerB.runRecoverySweep();
    assert(recoveredCount === 1 && repo.jobs.get("job-crash")?.status === "PENDING", "Expired lease recovered to PENDING");
    assert(repo.jobs.get("job-crash")?.retryCount === 1, "Recovery incremented retryCount to 1");

    // Stale crashed Worker A wakes up and attempts to finish with old lease-token-A -> BLOCKED by fencing!
    const staleCompletion = await repo.completeJob({
      job: claimedA!,
      workerId: "worker-crashed",
      leaseToken: "lease-token-A",
      now: new Date(clockMs),
      payload: makeCompletedPayload(claimedA!),
    });
    assert(staleCompletion.leaseLost && !staleCompletion.updated, "Lease ownership fencing blocks stale Worker A completion");

    // Worker B claims recovered job and completes it
    const didProcess = await workerB.processSingleClaimCycle();
    assert(didProcess && repo.jobs.get("job-crash")?.status === "COMPLETED", "Healthy Worker B completed recovered job");

    // Test max retry expiry cutoff across crashed leases (retryCount == maxRetries -> FAILED)
    repo.addJob({
      id: "job-exhausted-lease",
      imageId: "img-exh",
      status: "PROCESSING",
      retryCount: 2,
      maxRetries: 2,
      workerId: "worker-dead",
      leaseToken: "old-token",
      leaseExpiresAt: new Date(clockMs - 1000),
    });
    const rec2 = await workerB.runRecoverySweep();
    assert(
      rec2 === 1 && repo.jobs.get("job-exhausted-lease")?.status === "FAILED",
      "Expired lease reaching maxRetries transitions permanently to FAILED"
    );
  }

  // -----------------------------------------------------------------
  // 4. Same-imageId Exclusion & Crash-Duplicate Prevention
  // -----------------------------------------------------------------
  console.log("\n--- 4. Same-Image Exclusion & Duplicate Skip ---");
  {
    const repo = new InMemoryWorkerQueueRepository();
    const t0 = new Date(1_700_000_000_000);
    repo.addJob({ id: "dup-1", imageId: "same-img", createdAt: t0 });
    repo.addJob({ id: "dup-2", imageId: "same-img", createdAt: t0 });

    const first = await repo.claimNextJob({
      workerId: "w1",
      leaseToken: "tok1",
      leaseDurationMs: 5000,
      now: t0,
    });
    const secondWhileProcessing = await repo.claimNextJob({
      workerId: "w2",
      leaseToken: "tok2",
      leaseDurationMs: 5000,
      now: t0,
    });
    assert(first !== null && secondWhileProcessing === null, "Prevents claiming second job for already-PROCESSING imageId");

    await repo.completeJob({
      job: first!,
      workerId: "w1",
      leaseToken: "tok1",
      now: new Date(t0.getTime() + 100),
      payload: makeCompletedPayload(first!),
    });

    const runner = new OptimizationWorkerRunner(
      repo,
      async () => {
        throw new Error("Should not execute duplicate Shopify update");
      },
      baseWorkerConfig("w2"),
      { logger: noopLogger }
    );
    await runner.processSingleClaimCycle();
    assert(
      repo.jobs.get("dup-2")?.status === "COMPLETED" && repo.jobs.get("dup-2")?.savedBytes === 0,
      "Duplicate post-completion job skipped safely without re-optimizing Shopify"
    );
  }

  // -----------------------------------------------------------------
  // 5. Retry Backoff, Max Retry Limit & Permanent Failure
  // -----------------------------------------------------------------
  console.log("\n--- 5. Retry Backoff, Max Limit & Permanent Failure ---");
  {
    let clockMs = 1_700_000_000_000;
    const repo = new InMemoryWorkerQueueRepository();
    repo.addJob({ id: "job-throttle", imageId: "img-t", maxRetries: 2 });
    repo.addJob({ id: "job-perm", imageId: "img-p", maxRetries: 3 });

    let throttleAttempts = 0;
    const runner = new OptimizationWorkerRunner(
      repo,
      async (job) => {
        if (job.id === "job-perm") {
          throw new PermanentJobError("Missing 'write_files' access scope in Shopify.");
        }
        throttleAttempts++;
        if (throttleAttempts <= 2) {
          throw new ShopifyThrottledError("Shopify API throttled (HTTP 429)", { retryAfterMs: 1000 });
        }
        return { kind: "completed" as const, payload: makeCompletedPayload(job) };
      },
      baseWorkerConfig("worker-retry", { retryBaseDelayMs: 500, retryMaxDelayMs: 5000 }),
      { nowFn: () => new Date(clockMs), logger: noopLogger }
    );

    // Cycle 1: job-throttle hits 429 -> scheduled PENDING with retryCount=1, nextRunAt >= clock + 1000
    await runner.processSingleClaimCycle();
    const jobAfterFirst = repo.jobs.get("job-throttle")!;
    assert(
      jobAfterFirst.status === "PENDING" &&
        jobAfterFirst.retryCount === 1 &&
        jobAfterFirst.nextRunAt !== null &&
        jobAfterFirst.nextRunAt.getTime() >= clockMs + 1000,
      "Throttled job scheduled back to PENDING with Retry-After nextRunAt"
    );

    // Cycle 2: job-throttle NOT eligible before nextRunAt, so claims job-perm -> PERMANENT FAILED immediately (retryCount=0)
    await runner.processSingleClaimCycle();
    const permRow = repo.jobs.get("job-perm")!;
    assert(
      permRow.status === "FAILED" && permRow.retryCount === 0,
      "Permanent error fails immediately without wasting retries"
    );

    // Advance past first backoff, fail again (retryCount=2), advance past second backoff, succeed on attempt 3!
    clockMs += 10_000;
    await runner.processSingleClaimCycle();
    assert(repo.jobs.get("job-throttle")?.retryCount === 2, "Second retry scheduled cleanly");
    clockMs += 10_000;
    await runner.processSingleClaimCycle();
    assert(repo.jobs.get("job-throttle")?.status === "COMPLETED", "Recovered job succeeded after backoff");

    // Exhaust retries completely -> permanent FAILED
    repo.addJob({ id: "job-always-503", imageId: "img-503", retryCount: 2, maxRetries: 2 });
    const runnerFail = new OptimizationWorkerRunner(
      repo,
      async () => {
        throw new TransientJobError("CDN HTTP 503", { status: 503 });
      },
      baseWorkerConfig("worker-exhaust"),
      { nowFn: () => new Date(clockMs), logger: noopLogger }
    );
    await runnerFail.processSingleClaimCycle();
    assert(
      repo.jobs.get("job-always-503")?.status === "FAILED" &&
        Boolean(repo.jobs.get("job-always-503")?.errorMessage?.includes("max retries 2 exhausted")),
      "Exhausting maxRetries transitions job permanently to FAILED"
    );
  }

  // -----------------------------------------------------------------
  // 6. Graceful Shutdown, DB Failure Resilience & Health/Schema Preflight
  // -----------------------------------------------------------------
  console.log("\n--- 6. Graceful Shutdown, DB Resilience & Schema Preflight ---");
  {
    const repo = new InMemoryWorkerQueueRepository();
    repo.missingSchemaColumns = ["leaseToken", "leaseExpiresAt"];
    const badSchemaRunner = new OptimizationWorkerRunner(
      repo,
      async (j) => ({ kind: "completed" as const, payload: makeCompletedPayload(j) }),
      baseWorkerConfig("worker-schema"),
      { logger: noopLogger }
    );
    let schemaRejected = false;
    try {
      await badSchemaRunner.verifyStartupPreflight();
    } catch (e) {
      schemaRejected = e instanceof Error && e.message.includes("SCHEMA_MIGRATION_REQUIRED");
    }
    assert(schemaRejected, "Startup preflight refuses to run when lease schema columns are missing");

    // DB connection resilience + health endpoints + graceful shutdown lease release
    repo.missingSchemaColumns = [];
    let disconnected = false;
    let hungStarted!: () => void;
    const hungPromise = new Promise<void>((resolve) => {
      hungStarted = resolve;
    });

    const runner = new OptimizationWorkerRunner(
      repo,
      async (job, ctx) => {
        hungStarted();
        // Simulate hung Shopify socket that only wakes on abort signal
        await sleepWithSignal(10_000, ctx.signal);
        return { kind: "completed" as const, payload: makeCompletedPayload(job) };
      },
      baseWorkerConfig("worker-shutdown", {
        concurrency: 1,
        shutdownGraceMs: 120,
        pollIntervalMs: 30,
        healthPort: 0,
      }),
      {
        onDisconnect: async () => {
          disconnected = true;
        },
        logger: noopLogger,
      }
    );

    // Trigger transient DB connection failure during recovery/claim without crashing
    repo.throwDbErrorOnClaim = true;
    repo.throwDbErrorOnRecovery = true;
    await runner.runRecoverySweep();
    const claimFailedSafely = !(await runner.processSingleClaimCycle());
    const dbErrState = runner.getHealthState();
    assert(
      claimFailedSafely && !dbErrState.dbConnected && dbErrState.metrics.dbErrors >= 2,
      "Database errors update health metrics cleanly without crashing worker"
    );

    // Restore DB, add slow job, start runner briefly, trigger SIGTERM before job completes
    repo.throwDbErrorOnClaim = false;
    repo.throwDbErrorOnRecovery = false;
    repo.addJob({ id: "job-hung", imageId: "img-hung" });

    const runPromise = runner.start();
    await hungPromise;
    await sleepWithSignal(25);
    await runner.shutdown("SIGTERM");
    await runPromise;

    const releasedRow = repo.jobs.get("job-hung")!;
    assert(
      releasedRow.status === "PENDING" && releasedRow.workerId === null && releasedRow.leaseToken === null,
      "Graceful shutdown releases unfinished job lease back to PENDING (never marks COMPLETED)"
    );
    assert(disconnected, "Graceful shutdown closes Prisma / DB disconnect callback");

    // Verify worker permission revalidation on downgraded Free store attempting AVIF
    const { revalidateWorkerJobPermissions } = await import("../app/services/billing.server");
    const mockFreeDb = {
      shop: {
        upsert: async () => ({
          id: "shop_free",
          shopifyDomain: "free-shop.myshopify.com",
          installed: true,
          subscription: {
            id: "sub_1",
            shopId: "shop_free",
            plan: "FREE",
            status: "ACTIVE",
            price: 0,
            shopifySubscriptionId: null,
            currentPeriodEnd: null,
            activatedAt: new Date(Date.now() - 86400_000),
          },
        }),
      },
      subscription: { create: async () => ({}) },
      imageOptimization: { findMany: async () => [] },
      optimizationJob: { findMany: async () => [] },
      shopSettings: { updateMany: async () => ({ count: 1 }) },
    } as unknown as import("../app/services/billing.server").PrismaBillingClient;

    const workerPermBlocked = await revalidateWorkerJobPermissions("free-shop.myshopify.com", "avif", mockFreeDb);
    assert(!workerPermBlocked.allowed, "Worker permission revalidation blocks AVIF after downgrade to FREE");

    // Verify health endpoint port binding works when port > 0
    const portTestConfig = baseWorkerConfig("worker-health-http", { healthPort: 19391 });
    const httpRunner = new OptimizationWorkerRunner(
      repo,
      async (j) => ({ kind: "completed" as const, payload: makeCompletedPayload(j) }),
      portTestConfig,
      { logger: noopLogger }
    );
    await httpRunner.verifyStartupPreflight();
    const boundPort = await httpRunner.startHealthServer();
    try {
      const readyRes = await fetch(`http://127.0.0.1:${boundPort}/readyz`);
      const healthRes = await fetch(`http://127.0.0.1:${boundPort}/healthz`);
      assert(readyRes.status === 200 && healthRes.status === 200, "Worker /healthz and /readyz return 200 when healthy");
      await httpRunner.shutdown("SIGINT");
    } catch (err) {
      await httpRunner.shutdown("SIGINT").catch(() => {});
      throw err;
    }
  }

  // -----------------------------------------------------------------
  // 7. Web Process Isolation & Echo Prevention Verification
  // -----------------------------------------------------------------
  console.log("\n--- 7. Web Isolation & Duplicate Echo Verification ---");
  {
    const routesToCheck = [
      "app/routes/api.optimization.bulk.ts",
      "app/routes/api.sync-products.ts",
      "app/services/productWebhook.server.ts",
    ];
    for (const relPath of routesToCheck) {
      const content = fs.readFileSync(path.resolve(process.cwd(), relPath), "utf8");
      assert(
        !content.includes("triggerOptimizationQueue"),
        `${relPath} contains zero in-process queue triggers`
      );
    }

    const echo = shouldSkipWebhookImageUpdate(
      {
        status: "OPTIMIZED",
        originalUrl: "https://cdn.shopify.com/s/files/1/orig.png",
        optimizedUrl: "https://cdn.shopify.com/s/files/1/orig.webp?v=10",
        optimizedFileName: "orig.webp",
        shopifyMediaId: "gid://shopify/MediaImage/777",
      },
      "https://cdn.shopify.com/s/files/1/orig.webp?v=99",
      "gid://shopify/MediaImage/777"
    );
    assert(echo.skip, "Webhook echo check suppresses duplicate post-optimization webhook event");

    const sanitized = sanitizeErrorMessage("postgresql://user:supersecret@db.neon.tech/neondb?sslmode=require");
    assert(!sanitized.includes("supersecret"), "Sanitizer strips DB credentials from worker error logs");
  }

  console.log("\n==========================================================");
  console.log(`PART 39 SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("==========================================================");
  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Part 39 fatal test error:", err);
  process.exit(1);
});
