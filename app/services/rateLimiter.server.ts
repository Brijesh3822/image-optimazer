import { addSecurityHeaders } from "../utils/securityHeaders.server";

/**
 * Sliding window in-memory rate limiter.
 * Tracks request timestamps per key (e.g. `shop:api_action`) to enforce rate limits.
 *
 * PRODUCTION LIMITATION:
 * Store state is process-local in Node.js memory. In multi-instance deployments or after
 * container restarts, counters reset and are not shared across instances. Replace with a
 * shared store (e.g., Redis / Upstash) before scaling horizontally across multiple replicas.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();
const MAX_STORE_KEYS = 10000;

// Periodically clean up stale rate limit entries older than 5 minutes
const CLEANUP_INTERVAL_MS = 60000;
let lastCleanup = Date.now();

function cleanupStaleEntries() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS && rateLimitStore.size < MAX_STORE_KEYS) return;
  lastCleanup = now;

  const fiveMinutesAgo = now - 300000;
  for (const [key, record] of rateLimitStore.entries()) {
    record.timestamps = record.timestamps.filter((ts) => ts > fiveMinutesAgo);
    if (record.timestamps.length === 0) {
      rateLimitStore.delete(key);
    }
  }

  // Evict oldest keys if map still exceeds cap
  if (rateLimitStore.size >= MAX_STORE_KEYS) {
    const excess = rateLimitStore.size - Math.floor(MAX_STORE_KEYS * 0.8);
    let removed = 0;
    for (const key of rateLimitStore.keys()) {
      rateLimitStore.delete(key);
      removed++;
      if (removed >= excess) break;
    }
  }
}

export interface RateLimitOptions {
  /** Maximum allowed requests within the time window */
  maxRequests: number;
  /** Time window in seconds (default: 60) */
  windowSeconds?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
  retryAfterSeconds?: number;
}

/**
 * Checks and records rate limit for a given key.
 *
 * @param key Unique key for the rate-limited client (e.g., `shopDomain:endpoint`)
 * @param options maxRequests and windowSeconds
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions
): RateLimitResult {
  cleanupStaleEntries();

  const now = Date.now();
  const windowMs = (options.windowSeconds || 60) * 1000;
  const maxRequests = options.maxRequests;
  const windowStart = now - windowMs;

  let record = rateLimitStore.get(key);
  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(key, record);
  }

  // Filter out timestamps outside the active sliding window
  record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

  const currentCount = record.timestamps.length;

  if (currentCount >= maxRequests) {
    const oldestTimestamp = record.timestamps[0] || now;
    const resetMs = Math.max(0, oldestTimestamp + windowMs - now);
    const retryAfterSeconds = Math.ceil(resetMs / 1000) || 1;

    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetSeconds: retryAfterSeconds,
      retryAfterSeconds,
    };
  }

  // Record this request timestamp
  record.timestamps.push(now);
  const remaining = Math.max(0, maxRequests - (currentCount + 1));
  const oldestTimestamp = record.timestamps[0] || now;
  const resetMs = Math.max(0, oldestTimestamp + windowMs - now);

  return {
    allowed: true,
    limit: maxRequests,
    remaining,
    resetSeconds: Math.ceil(resetMs / 1000) || 1,
  };
}

/**
 * Convenience helper to create a rate-limited JSON response with proper HTTP 429 headers.
 */
export function createRateLimitResponse(result: RateLimitResult): Response {
  const res = Response.json(
    {
      success: false,
      code: "RATE_LIMIT_EXCEEDED",
      error: `Too many requests. You have exceeded the rate limit of ${result.limit} requests per window. Please try again in ${result.retryAfterSeconds} seconds.`,
      retryAfter: result.retryAfterSeconds,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds || 1),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Reset": String(result.resetSeconds),
      },
    }
  );
  return addSecurityHeaders(res, undefined, { isApi: true, noStore: true });
}
