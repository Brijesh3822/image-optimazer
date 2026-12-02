import { sanitizeErrorMessage } from "./security.server";

export type WorkerErrorCategory =
  | "throttled"
  | "transient"
  | "permanent"
  | "lease_lost"
  | "cancelled";

export class LeaseLostError extends Error {
  readonly jobId: string;
  readonly workerId: string;

  constructor(jobId: string, workerId: string, message = "Worker lease ownership was lost before completion.") {
    super(message);
    this.name = "LeaseLostError";
    this.jobId = jobId;
    this.workerId = workerId;
  }
}

export class JobCancelledError extends Error {
  constructor(message = "Optimization job was cancelled.") {
    super(message);
    this.name = "JobCancelledError";
  }
}

export class ShopifyThrottledError extends Error {
  readonly status: number;
  readonly retryAfterMs?: number;
  readonly code: string;

  constructor(message: string, options?: { status?: number; retryAfterMs?: number; code?: string }) {
    super(message);
    this.name = "ShopifyThrottledError";
    this.status = options?.status ?? 429;
    this.retryAfterMs = options?.retryAfterMs;
    this.code = options?.code ?? "THROTTLED";
  }
}

export class TransientJobError extends Error {
  readonly status?: number;
  readonly retryAfterMs?: number;

  constructor(message: string, options?: { status?: number; retryAfterMs?: number }) {
    super(message);
    this.name = "TransientJobError";
    this.status = options?.status;
    this.retryAfterMs = options?.retryAfterMs;
  }
}

export class PermanentJobError extends Error {
  readonly code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.name = "PermanentJobError";
    this.code = code;
  }
}

/**
 * Parses HTTP `Retry-After` headers in either integer-seconds or HTTP-date format.
 * Bounded to [1000ms, 300000ms] to avoid extreme/malformed wait directives.
 */
export function parseRetryAfterHeader(
  headerValue: string | null | undefined,
  nowMs: number = Date.now()
): number | undefined {
  if (!headerValue || typeof headerValue !== "string") return undefined;
  const trimmed = headerValue.trim();
  if (!trimmed) return undefined;

  const numericSeconds = Number(trimmed);
  if (Number.isFinite(numericSeconds) && numericSeconds >= 0) {
    return Math.min(300_000, Math.max(1000, Math.round(numericSeconds * 1000)));
  }

  const parsedDateMs = Date.parse(trimmed);
  if (Number.isFinite(parsedDateMs)) {
    const delta = parsedDateMs - nowMs;
    if (delta > 0) {
      return Math.min(300_000, Math.max(1000, delta));
    }
    return 1000;
  }

  return undefined;
}

/**
 * Computes bounded exponential backoff with optional jitter, respecting Retry-After floors.
 */
export function calculateRetryBackoffMs(
  retryAttempt: number,
  options?: {
    baseDelayMs?: number;
    maxDelayMs?: number;
    retryAfterMs?: number;
    jitterRatio?: number;
    randomFn?: () => number;
  }
): number {
  const safeAttempt = Math.max(0, Math.floor(retryAttempt));
  const baseDelayMs = Math.max(250, options?.baseDelayMs ?? 5000);
  const maxDelayMs = Math.max(baseDelayMs, options?.maxDelayMs ?? 300_000);
  const jitterRatio = Math.min(0.5, Math.max(0, options?.jitterRatio ?? 0.2));
  const rand = options?.randomFn ? options.randomFn() : Math.random();

  const exponential = Math.min(maxDelayMs, baseDelayMs * Math.pow(2, Math.min(safeAttempt, 10)));
  const jitter = Math.round(exponential * jitterRatio * Math.min(1, Math.max(0, rand)));
  const computed = Math.min(maxDelayMs, exponential + jitter);

  if (options?.retryAfterMs !== undefined && Number.isFinite(options.retryAfterMs) && options.retryAfterMs > 0) {
    return Math.min(maxDelayMs, Math.max(computed, Math.round(options.retryAfterMs)));
  }

  return computed;
}

const PERMANENT_ERROR_PATTERNS = [
  /write_files|missing.*permission|access denied|access scope/i,
  /offline token unavailable|open the app to authenticate/i,
  /monthly optimization limit|not permitted on the .* plan|plan upgrade required|usage_limit_exceeded/i,
  /ssrf protection|malformed url|disallowed protocol|invalid image url/i,
  /unsupported image format|unsupported content-type|invalid or corrupted image|image buffer is empty/i,
  /exceeds maximum (plan )?limit|dimension/i,
  /could not resolve shopify mediaimage id/i,
  /was not found in shopify|file with id .* was not found/i,
  /validation|invalid g?id/i,
];

const THROTTLED_ERROR_PATTERNS = [
  /\b429\b/i,
  /throttl/i,
  /too many requests/i,
  /rate limit/i,
];

const TRANSIENT_ERROR_PATTERNS = [
  /\b500\b|\b502\b|\b503\b|\b504\b/i,
  /econnreset|etimedout|eai_again|enotfound|epipe|econnrefused/i,
  /timed out|timeout|aborted|aborterror|fetch failed|network/i,
  /shopify_processing_timeout/i,
  /connection terminated|can't reach database/i,
];

export interface ClassifiedWorkerError {
  retryable: boolean;
  category: WorkerErrorCategory;
  sanitizedMessage: string;
  retryAfterMs?: number;
}

/**
 * Classifies job execution failures into throttled retry, transient retry, permanent failure,
 * lease loss, or cancellation so workers apply safe backoff without looping on invalid jobs.
 */
export function classifyWorkerError(err: unknown): ClassifiedWorkerError {
  if (err instanceof LeaseLostError) {
    return {
      retryable: false,
      category: "lease_lost",
      sanitizedMessage: sanitizeErrorMessage(err.message, "Worker lease ownership lost."),
    };
  }

  if (err instanceof JobCancelledError) {
    return {
      retryable: false,
      category: "cancelled",
      sanitizedMessage: sanitizeErrorMessage(err.message, "Job was cancelled."),
    };
  }

  const rawMessage = err instanceof Error ? err.message : String(err || "Optimization failed.");
  const sanitizedMessage = sanitizeErrorMessage(rawMessage, "Optimization failed.");

  if (err instanceof ShopifyThrottledError) {
    return {
      retryable: true,
      category: "throttled",
      sanitizedMessage,
      retryAfterMs: err.retryAfterMs,
    };
  }

  if (err instanceof PermanentJobError) {
    return {
      retryable: false,
      category: "permanent",
      sanitizedMessage,
    };
  }

  if (err instanceof TransientJobError) {
    return {
      retryable: true,
      category: "transient",
      sanitizedMessage,
      retryAfterMs: err.retryAfterMs,
    };
  }

  const retryAfterMs =
    err && typeof err === "object" && "retryAfterMs" in err && typeof err.retryAfterMs === "number"
      ? err.retryAfterMs
      : undefined;

  if (THROTTLED_ERROR_PATTERNS.some((pattern) => pattern.test(rawMessage))) {
    return {
      retryable: true,
      category: "throttled",
      sanitizedMessage,
      retryAfterMs,
    };
  }

  if (PERMANENT_ERROR_PATTERNS.some((pattern) => pattern.test(rawMessage))) {
    return {
      retryable: false,
      category: "permanent",
      sanitizedMessage,
    };
  }

  if (TRANSIENT_ERROR_PATTERNS.some((pattern) => pattern.test(rawMessage))) {
    return {
      retryable: true,
      category: "transient",
      sanitizedMessage,
      retryAfterMs,
    };
  }

  // Default: classify unknown operational errors as permanent to prevent infinite retry loops
  return {
    retryable: false,
    category: "permanent",
    sanitizedMessage,
  };
}

/**
 * Detects PostgreSQL / Prisma connectivity failures for resilient poll backoff without crashing.
 */
export function isDatabaseConnectionError(err: unknown): boolean {
  if (!err) return false;
  const code =
    typeof err === "object" && err !== null && "code" in err && typeof err.code === "string"
      ? err.code
      : "";
  if (["P1001", "P1002", "P1008", "P1017", "57P01", "57P02", "57P03", "ECONNREFUSED", "ETIMEDOUT"].includes(code)) {
    return true;
  }
  const msg = err instanceof Error ? err.message : String(err);
  return /can't reach database|connection.*closed|connection.*terminated|econnrefused|too many clients|timeout expired/i.test(
    msg
  );
}
