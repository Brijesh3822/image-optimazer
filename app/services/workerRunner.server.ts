import crypto from "node:crypto";
import http from "node:http";
import type {
  ClaimedJobRecord,
  CompletedJobPayload,
  SkippedJobPayload,
  WorkerQueueRepository,
} from "./workerQueue.server";
import {
  LeaseLostError,
  calculateRetryBackoffMs,
  classifyWorkerError,
  isDatabaseConnectionError,
} from "../utils/workerRetry.server";
import { recordShopThrottleCooldown, sleepWithSignal } from "./shopifyRetry.server";
import { resolveCanonicalImageOptimizationFileId } from "../utils/validation.server";
import { sanitizeErrorMessage } from "../utils/security.server";

export type JobExecutionOutcome =
  | { kind: "completed"; payload: CompletedJobPayload }
  | { kind: "skipped"; payload: SkippedJobPayload }
  | { kind: "duplicate_skipped"; reason: string };

export interface JobExecutionContext {
  signal: AbortSignal;
  ensureLease: () => Promise<boolean>;
}

export type ExecuteClaimedJobFn = (
  job: ClaimedJobRecord,
  context: JobExecutionContext
) => Promise<JobExecutionOutcome>;

export interface WorkerConfig {
  workerId: string;
  concurrency: number;
  pollIntervalMs: number;
  leaseDurationMs: number;
  heartbeatIntervalMs: number;
  recoveryIntervalMs: number;
  maxRetries: number;
  retryBaseDelayMs: number;
  retryMaxDelayMs: number;
  orphanTimeoutMs: number;
  shutdownGraceMs: number;
  healthPort: number;
}

export interface WorkerHealthState {
  workerId: string;
  startedAt: string | null;
  shuttingDown: boolean;
  schemaReady: boolean;
  dbConnected: boolean;
  activeJobs: number;
  concurrency: number;
  lastPollAt: string | null;
  lastRecoveryAt: string | null;
  lastDbErrorAt: string | null;
  lastDbError: string | null;
  metrics: {
    claimed: number;
    completed: number;
    skipped: number;
    retried: number;
    failed: number;
    recovered: number;
    leaseLost: number;
    shutdownReleased: number;
    dbErrors: number;
  };
}

export type WorkerLogLevel = "info" | "warn" | "error";

export function logWorkerEvent(
  level: WorkerLogLevel,
  event: string,
  fields: Record<string, unknown> = {}
): void {
  const payload = {
    ts: new Date().toISOString(),
    component: "optimization-worker",
    level,
    event,
    ...fields,
  };
  const serialized = JSON.stringify(payload);
  if (level === "error") {
    console.error(serialized);
  } else if (level === "warn") {
    console.warn(serialized);
  } else {
    console.log(serialized);
  }
}

interface ActiveJobHandle {
  job: ClaimedJobRecord;
  abortController: AbortController;
  heartbeatTimer: NodeJS.Timeout | null;
  finished: boolean;
}

/**
 * Persistent background worker runner managing bounded concurrency, PostgreSQL lease claims,
 * heartbeats, expired-lease crash recovery, retry backoff, and graceful SIGTERM/SIGINT draining.
 */
export class OptimizationWorkerRunner {
  private readonly activeHandles = new Map<string, ActiveJobHandle>();
  private readonly throttledShopUntil = new Map<string, number>();
  private readonly loopPromises: Array<Promise<void>> = [];
  private shuttingDown = false;
  private running = false;
  private schemaReady = false;
  private dbConnected = false;
  private consecutiveDbErrors = 0;
  private startedAt: string | null = null;
  private lastPollAt: string | null = null;
  private lastRecoveryAt: string | null = null;
  private lastDbErrorAt: string | null = null;
  private lastDbError: string | null = null;
  private recoveryTimer: NodeJS.Timeout | null = null;
  private healthServer: http.Server | null = null;
  private readonly stopController = new AbortController();

  private readonly metrics = {
    claimed: 0,
    completed: 0,
    skipped: 0,
    retried: 0,
    failed: 0,
    recovered: 0,
    leaseLost: 0,
    shutdownReleased: 0,
    dbErrors: 0,
  };

  constructor(
    private readonly repo: WorkerQueueRepository,
    private readonly executeJobFn: ExecuteClaimedJobFn,
    private readonly config: WorkerConfig,
    private readonly deps: {
      nowFn?: () => Date;
      onDisconnect?: () => Promise<void>;
      logger?: (level: WorkerLogLevel, event: string, fields?: Record<string, unknown>) => void;
    } = {}
  ) {}

  private now(): Date {
    return this.deps.nowFn ? this.deps.nowFn() : new Date();
  }

  private log(level: WorkerLogLevel, event: string, fields: Record<string, unknown> = {}): void {
    const logger = this.deps.logger ?? logWorkerEvent;
    logger(level, event, fields);
  }

  getHealthState(): WorkerHealthState {
    return {
      workerId: this.config.workerId,
      startedAt: this.startedAt,
      shuttingDown: this.shuttingDown,
      schemaReady: this.schemaReady,
      dbConnected: this.dbConnected,
      activeJobs: this.activeHandles.size,
      concurrency: this.config.concurrency,
      lastPollAt: this.lastPollAt,
      lastRecoveryAt: this.lastRecoveryAt,
      lastDbErrorAt: this.lastDbErrorAt,
      lastDbError: this.lastDbError,
      metrics: { ...this.metrics },
    };
  }

  /**
   * Verifies required PostgreSQL lease schema before entering polling loops.
   * Refuses to run with an unsafe fallback if `PART_39_WORKER_MIGRATION_DRAFT.sql` is unapplied.
   */
  async verifyStartupPreflight(): Promise<void> {
    const schema = await this.repo.verifyLeaseSchema();
    if (!schema.ready) {
      this.schemaReady = false;
      this.log("error", "worker_schema_mismatch", {
        workerId: this.config.workerId,
        missingColumns: schema.missingColumns,
        remediation: "Apply docs/production/PART_38_RECONCILIATION_MIGRATION_DRAFT.sql and PART_39_WORKER_MIGRATION_DRAFT.sql before starting worker.",
      });
      throw new Error(
        `SCHEMA_MIGRATION_REQUIRED: OptimizationJob is missing lease columns: ${schema.missingColumns.join(", ")}`
      );
    }
    this.schemaReady = true;
    this.dbConnected = true;
  }

  /**
   * Starts optional HTTP health/readiness endpoints strictly separate from the web `/health` route.
   */
  async startHealthServer(): Promise<number | null> {
    if (!this.config.healthPort || this.config.healthPort <= 0) {
      return null;
    }

    this.healthServer = http.createServer((req, res) => {
      const state = this.getHealthState();
      const urlPath = (req.url || "/").split("?")[0];

      if (urlPath === "/readyz") {
        const ready = state.schemaReady && state.dbConnected && !state.shuttingDown;
        res.writeHead(ready ? 200 : 503, {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        });
        res.end(JSON.stringify({ ok: ready, status: ready ? "ready" : "not_ready", ...state }));
        return;
      }

      if (urlPath === "/healthz" || urlPath === "/health") {
        res.writeHead(200, {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        });
        res.end(
          JSON.stringify({
            ok: true,
            status: state.shuttingDown ? "shutting_down" : state.dbConnected ? "healthy" : "degraded",
            ...state,
          })
        );
        return;
      }

      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "Not found" }));
    });

    await new Promise<void>((resolve, reject) => {
      this.healthServer!.once("error", reject);
      this.healthServer!.listen(this.config.healthPort, "0.0.0.0", () => resolve());
    });

    const addr = this.healthServer.address();
    return typeof addr === "object" && addr ? addr.port : this.config.healthPort;
  }

  /**
   * Sweeps abandoned `PROCESSING` jobs whose leases have expired.
   */
  async runRecoverySweep(): Promise<number> {
    if (this.shuttingDown) return 0;

    try {
      const recovered = await this.repo.recoverExpiredLeases({
        now: this.now(),
        batchLimit: Math.max(10, this.config.concurrency * 5),
        defaultMaxRetries: this.config.maxRetries,
        orphanTimeoutMs: this.config.orphanTimeoutMs,
        backoffDelayMs: this.config.retryBaseDelayMs,
      });

      this.dbConnected = true;
      this.consecutiveDbErrors = 0;
      this.lastRecoveryAt = this.now().toISOString();

      for (const item of recovered) {
        this.metrics.recovered++;
        this.log(item.outcome === "failed" ? "warn" : "info", "lease_expired", {
          workerId: this.config.workerId,
          jobId: item.id,
          outcome: item.outcome,
          retryCount: item.retryCount,
        });
        this.log("info", "job_recovered", {
          workerId: this.config.workerId,
          jobId: item.id,
          outcome: item.outcome,
          retryCount: item.retryCount,
        });
      }

      return recovered.length;
    } catch (err: unknown) {
      this.handleDbLoopError("recover_expired_leases", err);
      return 0;
    }
  }

  private handleDbLoopError(operation: string, err: unknown): void {
    this.metrics.dbErrors++;
    this.consecutiveDbErrors++;
    this.dbConnected = !isDatabaseConnectionError(err) && this.dbConnected;
    if (isDatabaseConnectionError(err)) {
      this.dbConnected = false;
    }
    const safeMsg = sanitizeErrorMessage(
      err instanceof Error ? err.message : "Database error",
      "Database query failed."
    );
    this.lastDbErrorAt = this.now().toISOString();
    this.lastDbError = safeMsg;
    this.log("error", "db_connection_error", {
      workerId: this.config.workerId,
      operation,
      consecutiveErrors: this.consecutiveDbErrors,
      error: safeMsg,
    });
  }

  private getActiveThrottledShopDomains(nowMs: number): string[] {
    const active: string[] = [];
    for (const [domain, untilMs] of this.throttledShopUntil.entries()) {
      if (untilMs <= nowMs) {
        this.throttledShopUntil.delete(domain);
      } else {
        active.push(domain);
      }
    }
    return active;
  }

  /**
   * Executes one claim-and-process cycle on a single worker slot.
   * Returns `true` if a job was claimed and processed, `false` if queue is currently empty or shutting down.
   */
  async processSingleClaimCycle(): Promise<boolean> {
    if (this.shuttingDown) return false;

    let claimed: ClaimedJobRecord | null = null;
    try {
      const claimNow = this.now();
      const excludedShopDomains = this.getActiveThrottledShopDomains(claimNow.getTime());
      const leaseToken = crypto.randomUUID();
      claimed = await this.repo.claimNextJob({
        workerId: this.config.workerId,
        leaseToken,
        leaseDurationMs: this.config.leaseDurationMs,
        now: claimNow,
        ...(excludedShopDomains.length > 0 ? { excludedShopDomains } : {}),
      });
      this.dbConnected = true;
      this.consecutiveDbErrors = 0;
      this.lastPollAt = claimNow.toISOString();
    } catch (err: unknown) {
      this.handleDbLoopError("claim_next_job", err);
      return false;
    }

    if (!claimed) {
      return false;
    }

    this.metrics.claimed++;
    this.log("info", "job_claimed", {
      workerId: this.config.workerId,
      jobId: claimed.id,
      shop: claimed.shop.shopifyDomain,
      attempt: claimed.retryCount + 1,
      maxRetries: claimed.maxRetries ?? this.config.maxRetries,
      leaseExpiresAt: claimed.leaseExpiresAt.toISOString(),
    });

    await this.executeWithLeaseManagement(claimed);
    return true;
  }

  private async executeWithLeaseManagement(job: ClaimedJobRecord): Promise<void> {
    const abortController = new AbortController();
    const handle: ActiveJobHandle = {
      job,
      abortController,
      heartbeatTimer: null,
      finished: false,
    };
    this.activeHandles.set(job.id, handle);

    const ensureLease = async (): Promise<boolean> => {
      if (this.shuttingDown) {
        return false;
      }
      try {
        const renewed = await this.repo.renewLease({
          jobId: job.id,
          workerId: job.workerId,
          leaseToken: job.leaseToken,
          leaseDurationMs: this.config.leaseDurationMs,
          now: this.now(),
        });
        if (!renewed) {
          this.metrics.leaseLost++;
          this.log("warn", "lease_lost", {
            workerId: this.config.workerId,
            jobId: job.id,
            shop: job.shop.shopifyDomain,
          });
          abortController.abort(new LeaseLostError(job.id, job.workerId));
        }
        return renewed;
      } catch (hbErr: unknown) {
        this.log("warn", "lease_heartbeat_error", {
          workerId: this.config.workerId,
          jobId: job.id,
          error: sanitizeErrorMessage(hbErr instanceof Error ? hbErr.message : "Heartbeat failed"),
        });
        return !abortController.signal.aborted;
      }
    };

    if (this.config.heartbeatIntervalMs > 0) {
      handle.heartbeatTimer = setInterval(() => {
        void ensureLease();
      }, this.config.heartbeatIntervalMs);
      handle.heartbeatTimer.unref?.();
    }

    try {
      // Guard against crash-recovery duplicate execution before mutating Shopify
      const alreadyCompletedDuplicate = await this.repo.hasRecentCompletedDuplicate(job);
      if (alreadyCompletedDuplicate) {
        const skipOutcome = await this.repo.skipJob({
          job,
          workerId: job.workerId,
          leaseToken: job.leaseToken,
          now: this.now(),
          payload: {
            canonicalFileId: resolveCanonicalImageOptimizationFileId(job.image),
            originalFileName: job.image.originalFileName || job.product.title || "image",
            originalUrl: job.image.originalUrl,
            originalSize: job.image.originalSizeBytes || 0,
            optimizedSize: job.image.originalSizeBytes || 0,
            skipReasonMessage: "Duplicate job skipped: image already optimized cleanly.",
          },
        });
        if (skipOutcome.leaseLost) {
          this.metrics.leaseLost++;
          this.log("warn", "lease_lost", { workerId: this.config.workerId, jobId: job.id });
        } else {
          this.metrics.skipped++;
          this.log("info", "job_skipped", {
            workerId: this.config.workerId,
            jobId: job.id,
            shop: job.shop.shopifyDomain,
            reason: "duplicate_completed_job",
          });
        }
        return;
      }

      const outcome = await this.executeJobFn(job, {
        signal: abortController.signal,
        ensureLease,
      });

      if (outcome.kind === "duplicate_skipped") {
        const res = await this.repo.skipJob({
          job,
          workerId: job.workerId,
          leaseToken: job.leaseToken,
          now: this.now(),
          payload: {
            canonicalFileId: resolveCanonicalImageOptimizationFileId(job.image),
            originalFileName: job.image.originalFileName || job.product.title || "image",
            originalUrl: job.image.originalUrl,
            originalSize: job.image.originalSizeBytes || 0,
            optimizedSize: job.image.originalSizeBytes || 0,
            skipReasonMessage: outcome.reason,
          },
        });
        if (res.leaseLost) {
          this.metrics.leaseLost++;
        } else {
          this.metrics.skipped++;
          this.log("info", "job_skipped", {
            workerId: this.config.workerId,
            jobId: job.id,
            shop: job.shop.shopifyDomain,
            reason: outcome.reason,
          });
        }
        return;
      }

      if (outcome.kind === "skipped") {
        const res = await this.repo.skipJob({
          job,
          workerId: job.workerId,
          leaseToken: job.leaseToken,
          now: this.now(),
          payload: outcome.payload,
        });
        if (res.leaseLost) {
          this.metrics.leaseLost++;
          this.log("warn", "lease_lost", { workerId: this.config.workerId, jobId: job.id });
        } else {
          this.metrics.skipped++;
          this.log("info", "job_skipped", {
            workerId: this.config.workerId,
            jobId: job.id,
            shop: job.shop.shopifyDomain,
            reason: outcome.payload.skipReasonMessage,
          });
        }
        return;
      }

      const completeRes = await this.repo.completeJob({
        job,
        workerId: job.workerId,
        leaseToken: job.leaseToken,
        now: this.now(),
        payload: outcome.payload,
      });

      if (completeRes.leaseLost) {
        this.metrics.leaseLost++;
        this.log("warn", "lease_lost", {
          workerId: this.config.workerId,
          jobId: job.id,
          shop: job.shop.shopifyDomain,
        });
      } else {
        this.metrics.completed++;
        this.log("info", "job_completed", {
          workerId: this.config.workerId,
          jobId: job.id,
          shop: job.shop.shopifyDomain,
          savedBytes: outcome.payload.savedBytes,
          savedPercentage: outcome.payload.savedPercentage,
        });
      }
    } catch (err: unknown) {
      // If interrupted cleanly due to graceful worker shutdown, let shutdown handler release lease to PENDING
      if (this.shuttingDown && abortController.signal.aborted) {
        this.log("info", "job_interrupted_for_shutdown", {
          workerId: this.config.workerId,
          jobId: job.id,
          shop: job.shop.shopifyDomain,
        });
        return;
      }

      const classified = classifyWorkerError(err);

      if (classified.category === "lease_lost") {
        this.metrics.leaseLost++;
        this.log("warn", "lease_lost", {
          workerId: this.config.workerId,
          jobId: job.id,
          shop: job.shop.shopifyDomain,
        });
        return;
      }

      if (classified.category === "cancelled") {
        this.log("info", "job_cancelled_observed", {
          workerId: this.config.workerId,
          jobId: job.id,
          shop: job.shop.shopifyDomain,
        });
        return;
      }

      const maxRetriesAllowed = job.maxRetries ?? this.config.maxRetries;
      if (classified.retryable && job.retryCount < maxRetriesAllowed) {
        const delayMs = calculateRetryBackoffMs(job.retryCount, {
          baseDelayMs: this.config.retryBaseDelayMs,
          maxDelayMs: this.config.retryMaxDelayMs,
          retryAfterMs: classified.retryAfterMs,
        });
        const retryNow = this.now();
        if (classified.category === "throttled") {
          const shopKey = job.shop.shopifyDomain;
          const existingCooldown = this.throttledShopUntil.get(shopKey) ?? 0;
          const nextCooldownUntil = retryNow.getTime() + delayMs;
          this.throttledShopUntil.set(shopKey, Math.max(existingCooldown, nextCooldownUntil));
          recordShopThrottleCooldown(shopKey, delayMs, retryNow.getTime());
        }
        const nextRunAt = new Date(retryNow.getTime() + delayMs);
        const retryRes = await this.repo.scheduleRetry({
          job,
          workerId: job.workerId,
          leaseToken: job.leaseToken,
          errorMessage: classified.sanitizedMessage,
          nextRunAt,
          now: retryNow,
        });

        if (retryRes.leaseLost) {
          this.metrics.leaseLost++;
          this.log("warn", "lease_lost", { workerId: this.config.workerId, jobId: job.id });
        } else {
          this.metrics.retried++;
          this.log("warn", "job_retry_scheduled", {
            workerId: this.config.workerId,
            jobId: job.id,
            shop: job.shop.shopifyDomain,
            retryCount: job.retryCount + 1,
            maxRetries: maxRetriesAllowed,
            category: classified.category,
            delayMs,
            nextRunAt: nextRunAt.toISOString(),
            error: classified.sanitizedMessage,
          });
        }
        return;
      }

      // Permanent error OR maximum retries exhausted -> FAILED
      const failMessage =
        classified.retryable && job.retryCount >= maxRetriesAllowed
          ? `${classified.sanitizedMessage} (max retries ${maxRetriesAllowed} exhausted)`
          : classified.sanitizedMessage;

      const failRes = await this.repo.failJob({
        job,
        workerId: job.workerId,
        leaseToken: job.leaseToken,
        now: this.now(),
        payload: {
          canonicalFileId: resolveCanonicalImageOptimizationFileId(job.image),
          originalFileName: job.image.originalFileName || job.product.title || "image",
          originalUrl: job.image.originalUrl,
          originalSize: job.image.originalSizeBytes || 0,
          optimizedSize: 0,
          errorMessage: failMessage,
        },
      });

      if (failRes.leaseLost) {
        this.metrics.leaseLost++;
        this.log("warn", "lease_lost", { workerId: this.config.workerId, jobId: job.id });
      } else {
        this.metrics.failed++;
        this.log("error", "job_failed", {
          workerId: this.config.workerId,
          jobId: job.id,
          shop: job.shop.shopifyDomain,
          retryCount: job.retryCount,
          category: classified.category,
          error: failMessage,
        });
      }
    } finally {
      handle.finished = true;
      if (handle.heartbeatTimer) {
        clearInterval(handle.heartbeatTimer);
        handle.heartbeatTimer = null;
      }
      if (!this.shuttingDown) {
        this.activeHandles.delete(job.id);
      }
    }
  }

  /**
   * Starts concurrent polling loops and periodic expired-lease sweeps until `shutdown()` is invoked.
   */
  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;
    this.shuttingDown = false;
    this.startedAt = this.now().toISOString();

    this.log("info", "worker_starting", {
      workerId: this.config.workerId,
      concurrency: this.config.concurrency,
      pollIntervalMs: this.config.pollIntervalMs,
      leaseDurationMs: this.config.leaseDurationMs,
      heartbeatIntervalMs: this.config.heartbeatIntervalMs,
      maxRetries: this.config.maxRetries,
      shutdownGraceMs: this.config.shutdownGraceMs,
    });

    await this.verifyStartupPreflight();
    const healthPortBound = await this.startHealthServer();
    await this.runRecoverySweep();

    if (this.config.recoveryIntervalMs > 0) {
      this.recoveryTimer = setInterval(() => {
        void this.runRecoverySweep();
      }, this.config.recoveryIntervalMs);
      this.recoveryTimer.unref?.();
    }

    for (let slot = 0; slot < this.config.concurrency; slot++) {
      const loopPromise = this.runSlotLoop(slot);
      this.loopPromises.push(loopPromise);
    }

    this.log("info", "worker_started", {
      workerId: this.config.workerId,
      concurrency: this.config.concurrency,
      healthPort: healthPortBound,
    });

    await Promise.all(this.loopPromises);
  }

  private async runSlotLoop(slotIndex: number): Promise<void> {
    while (!this.shuttingDown) {
      const processed = await this.processSingleClaimCycle();
      if (this.shuttingDown) break;

      if (!processed) {
        const waitMs =
          this.consecutiveDbErrors > 0
            ? Math.min(30_000, this.config.pollIntervalMs * Math.pow(2, Math.min(this.consecutiveDbErrors, 4)))
            : this.config.pollIntervalMs;
        try {
          await sleepWithSignal(waitMs, this.stopController.signal);
        } catch {
          break;
        }
      } else if (slotIndex > 0) {
        // Yield briefly on multi-slot drain
        await Promise.resolve();
      }
    }
  }

  /**
   * Gracefully stops claiming new jobs, waits up to `shutdownGraceMs` for in-flight jobs,
   * releases remaining unfinished leases cleanly back to PENDING, closes health/DB resources.
   */
  async shutdown(signalName: string = "SIGTERM"): Promise<void> {
    if (this.shuttingDown) return;
    this.shuttingDown = true;

    this.log("info", "worker_stopping", {
      workerId: this.config.workerId,
      signal: signalName,
      activeJobs: this.activeHandles.size,
      shutdownGraceMs: this.config.shutdownGraceMs,
    });

    if (this.recoveryTimer) {
      clearInterval(this.recoveryTimer);
      this.recoveryTimer = null;
    }

    this.stopController.abort(new Error(`Worker received ${signalName}`));

    // Wait up to shutdownGraceMs for active slot loops & in-flight jobs to drain naturally
    if (this.loopPromises.length > 0 && this.activeHandles.size > 0) {
      const drainAll = Promise.allSettled(this.loopPromises);
      await Promise.race([
        drainAll,
        new Promise<void>((resolve) => setTimeout(resolve, this.config.shutdownGraceMs)),
      ]);
    } else if (this.loopPromises.length > 0) {
      await Promise.allSettled(this.loopPromises);
    }

    // Abort & release any still-running unfinished jobs cleanly back to PENDING
    for (const [jobId, handle] of this.activeHandles.entries()) {
      if (handle.finished) {
        this.activeHandles.delete(jobId);
        continue;
      }

      handle.abortController.abort(new Error(`Graceful shutdown deadline exceeded (${signalName})`));
      if (handle.heartbeatTimer) {
        clearInterval(handle.heartbeatTimer);
        handle.heartbeatTimer = null;
      }

      try {
        const released = await this.repo.releaseLeaseOnShutdown({
          jobId,
          imageId: handle.job.imageId,
          workerId: handle.job.workerId,
          leaseToken: handle.job.leaseToken,
          now: this.now(),
        });
        if (released) {
          this.metrics.shutdownReleased++;
          this.log("info", "lease_released", {
            workerId: this.config.workerId,
            jobId,
            reason: "graceful_shutdown",
          });
        }
      } catch (releaseErr: unknown) {
        this.log("warn", "lease_release_failed", {
          workerId: this.config.workerId,
          jobId,
          error: sanitizeErrorMessage(releaseErr instanceof Error ? releaseErr.message : "Release failed"),
        });
      }

      this.activeHandles.delete(jobId);
    }

    if (this.healthServer) {
      const serverToClose = this.healthServer;
      await new Promise<void>((resolve) => {
        serverToClose.close(() => resolve());
        serverToClose.closeIdleConnections?.();
        serverToClose.closeAllConnections?.();
      });
      this.healthServer = null;
    }

    if (this.deps.onDisconnect) {
      await this.deps.onDisconnect().catch(() => {});
    }

    this.running = false;
    this.log("info", "worker_stopped", {
      workerId: this.config.workerId,
      signal: signalName,
      metrics: this.metrics,
    });
  }
}
