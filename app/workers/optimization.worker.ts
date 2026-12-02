import "dotenv/config";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
import prisma from "../db.server";
import { PostgresWorkerQueueRepository } from "../services/workerQueue.server";
import { OptimizationWorkerRunner, type WorkerConfig, logWorkerEvent } from "../services/workerRunner.server";
import { executeClaimedOptimizationJob } from "../services/queue.server";
import { sanitizeErrorMessage } from "../utils/security.server";

function parseBoundedInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (!raw) return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

export function loadWorkerConfigFromEnv(env: NodeJS.ProcessEnv = process.env): WorkerConfig {
  const leaseDurationMs = parseBoundedInt(env.WORKER_LEASE_DURATION_MS, 60_000, 10_000, 600_000);
  const rawHeartbeat = parseBoundedInt(env.WORKER_HEARTBEAT_INTERVAL_MS, 15_000, 2_000, 120_000);
  const heartbeatIntervalMs = Math.min(rawHeartbeat, Math.max(2_000, Math.floor(leaseDurationMs / 3)));

  return {
    workerId:
      env.WORKER_ID?.trim() ||
      `worker-${os.hostname()}-${process.pid}-${crypto.randomUUID().slice(0, 8)}`,
    concurrency: parseBoundedInt(env.WORKER_CONCURRENCY, 2, 1, 10),
    pollIntervalMs: parseBoundedInt(env.WORKER_POLL_INTERVAL_MS, 2_000, 250, 30_000),
    leaseDurationMs,
    heartbeatIntervalMs,
    recoveryIntervalMs: parseBoundedInt(env.WORKER_RECOVERY_INTERVAL_MS, 15_000, 2_000, 120_000),
    maxRetries: parseBoundedInt(env.WORKER_MAX_RETRIES, 3, 0, 10),
    retryBaseDelayMs: parseBoundedInt(env.WORKER_RETRY_BASE_DELAY_MS, 5_000, 500, 60_000),
    retryMaxDelayMs: parseBoundedInt(env.WORKER_RETRY_MAX_DELAY_MS, 300_000, 5_000, 3_600_000),
    orphanTimeoutMs: parseBoundedInt(env.WORKER_ORPHAN_TIMEOUT_MS, 180_000, 30_000, 900_000),
    shutdownGraceMs: parseBoundedInt(env.WORKER_SHUTDOWN_GRACE_MS, 25_000, 1_000, 120_000),
    healthPort: parseBoundedInt(env.WORKER_HEALTH_PORT, 0, 0, 65535),
  };
}

function isPlaceholderEnvValue(value: string | undefined, forbidden: string[] = []): boolean {
  const trimmed = value?.trim() || "";
  return !trimmed || forbidden.includes(trimmed) || trimmed.includes("<YOUR_");
}

/**
 * Validates required production/staging worker environment configuration before
 * claiming jobs so misconfigured worker deployments fail fast cleanly.
 */
export function validateWorkerProductionEnv(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV !== "production") {
    return;
  }

  const invalidVars: string[] = [];
  if (isPlaceholderEnvValue(env.DATABASE_URL)) {
    invalidVars.push("DATABASE_URL");
  }
  if (isPlaceholderEnvValue(env.SHOPIFY_API_KEY, ["dummy_api_key_for_testing"])) {
    invalidVars.push("SHOPIFY_API_KEY");
  }
  if (isPlaceholderEnvValue(env.SHOPIFY_API_SECRET, ["dummy_api_secret_for_testing"])) {
    invalidVars.push("SHOPIFY_API_SECRET");
  }
  const appUrl = env.SHOPIFY_APP_URL?.trim() || "";
  if (
    isPlaceholderEnvValue(appUrl, ["https://example.com", "http://example.com"]) ||
    !appUrl.startsWith("https://")
  ) {
    invalidVars.push("SHOPIFY_APP_URL");
  }

  if (invalidVars.length > 0) {
    throw new Error(
      `[WorkerConfig] Missing or invalid production environment variable(s): ${invalidVars.join(", ")}.`
    );
  }
}

async function main() {
  const config = loadWorkerConfigFromEnv();
  const repo = new PostgresWorkerQueueRepository(prisma);

  const runner = new OptimizationWorkerRunner(repo, executeClaimedOptimizationJob, config, {
    onDisconnect: async () => {
      await prisma.$disconnect();
    },
  });

  const handleSignal = (signal: NodeJS.Signals) => {
    void runner
      .shutdown(signal)
      .then(() => {
        process.exit(0);
      })
      .catch((err) => {
        logWorkerEvent("error", "worker_shutdown_error", {
          workerId: config.workerId,
          signal,
          error: sanitizeErrorMessage(err instanceof Error ? err.message : "Shutdown error"),
        });
        process.exit(1);
      });
  };

  process.once("SIGTERM", () => handleSignal("SIGTERM"));
  process.once("SIGINT", () => handleSignal("SIGINT"));

  try {
    validateWorkerProductionEnv();
    await runner.start();
  } catch (fatalErr: unknown) {
    logWorkerEvent("error", "worker_fatal_error", {
      workerId: config.workerId,
      error: sanitizeErrorMessage(fatalErr instanceof Error ? fatalErr.message : "Fatal worker error"),
    });
    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  }
}

const entryArg = process.argv[1];
let isMainModule = false;
if (entryArg) {
  const resolvedHref = pathToFileURL(path.resolve(entryArg)).href;
  let realHref: string | null = null;
  try {
    realHref = pathToFileURL(fs.realpathSync(entryArg)).href;
  } catch {
    realHref = null;
  }
  isMainModule = import.meta.url === resolvedHref || (realHref !== null && import.meta.url === realHref);
}

if (isMainModule) {
  void main();
}
