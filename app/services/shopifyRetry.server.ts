import {
  ShopifyThrottledError,
  TransientJobError,
  calculateRetryBackoffMs,
  parseRetryAfterHeader,
} from "../utils/workerRetry.server";

export interface ShopifyGraphQLThrottleCost {
  requestedQueryCost?: number;
  actualQueryCost?: number;
  throttleStatus?: {
    maximumAvailable?: number;
    currentlyAvailable?: number;
    restoreRate?: number;
  };
}

export interface ShopifyGraphQLErrorItem {
  message?: string;
  extensions?: {
    code?: string;
    [key: string]: unknown;
  };
}

export interface WithShopifyThrottlingOptions {
  operation: string;
  shopDomain?: string;
  maxInlineRetries?: number;
  inlineWaitCapMs?: number;
  baseDelayMs?: number;
  requestTimeoutMs?: number;
  signal?: AbortSignal;
  sleepFn?: (ms: number, signal?: AbortSignal) => Promise<void>;
  nowFn?: () => number;
}

const MAX_SHOP_COOLDOWN_ENTRIES = 2000;
const MAX_SHOP_COOLDOWN_MS = 180_000;
const shopThrottleCooldownUntil = new Map<string, number>();

function normalizeShopDomain(shopDomain?: string): string {
  return shopDomain ? shopDomain.trim().toLowerCase() : "";
}

function pruneExpiredCooldowns(nowMs: number): void {
  for (const [domain, untilMs] of shopThrottleCooldownUntil.entries()) {
    if (untilMs <= nowMs) {
      shopThrottleCooldownUntil.delete(domain);
    }
  }
  while (shopThrottleCooldownUntil.size > MAX_SHOP_COOLDOWN_ENTRIES) {
    const oldestKey = shopThrottleCooldownUntil.keys().next().value;
    if (oldestKey === undefined) break;
    shopThrottleCooldownUntil.delete(oldestKey);
  }
}

/**
 * Records a temporary per-shop Shopify API throttle cooldown so concurrent requests
 * or worker slots for the same store avoid piling onto an exhausted API bucket.
 */
export function recordShopThrottleCooldown(
  shopDomain: string | undefined,
  waitMs: number,
  nowMs: number = Date.now()
): number {
  const key = normalizeShopDomain(shopDomain);
  if (!key || !Number.isFinite(waitMs) || waitMs <= 0) return 0;

  pruneExpiredCooldowns(nowMs);
  const boundedWait = Math.min(MAX_SHOP_COOLDOWN_MS, Math.max(0, Math.round(waitMs)));
  const candidateUntil = nowMs + boundedWait;
  const existingUntil = shopThrottleCooldownUntil.get(key) ?? 0;
  const finalUntil = Math.max(existingUntil, candidateUntil);
  shopThrottleCooldownUntil.set(key, finalUntil);
  return finalUntil - nowMs;
}

/**
 * Returns remaining cooldown milliseconds for a shop, or 0 if clear to call Shopify.
 */
export function getShopThrottleRemainingMs(
  shopDomain: string | undefined,
  nowMs: number = Date.now()
): number {
  const key = normalizeShopDomain(shopDomain);
  if (!key) return 0;
  const untilMs = shopThrottleCooldownUntil.get(key);
  if (untilMs === undefined) return 0;
  if (untilMs <= nowMs) {
    shopThrottleCooldownUntil.delete(key);
    return 0;
  }
  return untilMs - nowMs;
}

export function clearShopThrottleCooldown(shopDomain?: string): void {
  const key = normalizeShopDomain(shopDomain);
  if (key) {
    shopThrottleCooldownUntil.delete(key);
  }
}

export function resetAllShopThrottleCooldowns(): void {
  shopThrottleCooldownUntil.clear();
}

/**
 * Composes an optional caller signal with a per-request timeout AbortController cleanly.
 */
export function composeAbortSignal(signals: Array<AbortSignal | undefined>): {
  signal: AbortSignal | undefined;
  cleanup: () => void;
} {
  const activeSignals = signals.filter((s): s is AbortSignal => Boolean(s));
  if (activeSignals.length === 0) {
    return { signal: undefined, cleanup: () => {} };
  }
  if (activeSignals.length === 1) {
    return { signal: activeSignals[0], cleanup: () => {} };
  }

  if (typeof AbortSignal.any === "function") {
    return { signal: AbortSignal.any(activeSignals), cleanup: () => {} };
  }

  const controller = new AbortController();
  const listeners: Array<{ sig: AbortSignal; fn: () => void }> = [];

  for (const sig of activeSignals) {
    if (sig.aborted) {
      controller.abort(sig.reason);
      return { signal: controller.signal, cleanup: () => {} };
    }
    const handler = () => controller.abort(sig.reason);
    sig.addEventListener("abort", handler, { once: true });
    listeners.push({ sig, fn: handler });
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      for (const { sig, fn } of listeners) {
        sig.removeEventListener("abort", fn);
      }
    },
  };
}

/**
 * Abort-aware sleep helper so shutdown or lost-lease signals wake pending waits immediately.
 */
export async function sleepWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return;
  if (signal?.aborted) {
    throw signal.reason instanceof Error ? signal.reason : new Error("Operation aborted.");
  }

  await new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason instanceof Error ? signal.reason : new Error("Operation aborted."));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function estimateGraphQLThrottleWaitMs(extensions?: { cost?: ShopifyGraphQLThrottleCost }): number | undefined {
  const throttle = extensions?.cost?.throttleStatus;
  if (!throttle) return undefined;
  const restoreRate = throttle.restoreRate ?? 0;
  const currentlyAvailable = throttle.currentlyAvailable ?? 0;
  const requested = extensions?.cost?.requestedQueryCost ?? 50;
  if (restoreRate > 0 && requested > currentlyAvailable) {
    const deficit = requested - currentlyAvailable;
    const waitMs = Math.ceil((deficit / restoreRate) * 1000) + 250;
    return Math.min(60_000, Math.max(1000, waitMs));
  }
  return undefined;
}

function estimateProactiveThrottleDelayMs(extensions?: { cost?: ShopifyGraphQLThrottleCost }): number {
  const throttle = extensions?.cost?.throttleStatus;
  if (!throttle || throttle.currentlyAvailable === undefined) return 0;
  const restoreRate = throttle.restoreRate ?? 0;
  if (restoreRate <= 0) return 0;

  const requested = Math.max(15, extensions?.cost?.requestedQueryCost ?? 25);
  const reserveTarget = Math.min(100, requested);
  if (throttle.currentlyAvailable >= reserveTarget) {
    return 0;
  }

  const deficit = reserveTarget - throttle.currentlyAvailable;
  return Math.min(2500, Math.max(150, Math.ceil((deficit / restoreRate) * 1000) + 100));
}

async function runAttemptWithTimeout<T>(
  execFn: (attemptSignal?: AbortSignal) => Promise<T>,
  parentSignal: AbortSignal | undefined,
  timeoutMs: number,
  operation: string
): Promise<T> {
  if (parentSignal?.aborted) {
    throw parentSignal.reason instanceof Error
      ? parentSignal.reason
      : new Error(`${operation} aborted.`);
  }

  if (timeoutMs <= 0) {
    return execFn(parentSignal);
  }

  const timeoutController = new AbortController();
  const composed = composeAbortSignal([parentSignal, timeoutController.signal]);
  let timer: ReturnType<typeof setTimeout> | null = null;

  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        const err = new TransientJobError(`${operation} timed out after ${timeoutMs}ms.`);
        timeoutController.abort(err);
        reject(err);
      }, timeoutMs);
    });

    return await Promise.race([execFn(composed.signal), timeoutPromise]);
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
    composed.cleanup();
  }
}

/**
 * Executes a Shopify Admin GraphQL call (`admin.graphql`) returning parsed JSON while handling:
 * - Cross-request per-shop cooldown awareness before firing doomed requests
 * - Per-attempt request timeout enforcement & AbortSignal cancellation
 * - HTTP 429 with `Retry-After` header
 * - GraphQL `THROTTLED` errors with cost-aware backoff & proactive bucket reserve pacing
 * - Transient HTTP 5xx network retries for short inline delays, or throwing `ShopifyThrottledError`
 *   with `retryAfterMs` so worker jobs can release leases and back off asynchronously in PostgreSQL.
 */
export async function executeShopifyGraphQLWithRetry<TJson = Record<string, unknown>>(
  callFn: (signal?: AbortSignal) => Promise<Response>,
  options: WithShopifyThrottlingOptions
): Promise<TJson> {
  const maxInlineRetries = options.maxInlineRetries ?? 2;
  const inlineWaitCapMs = options.inlineWaitCapMs ?? 5000;
  const baseDelayMs = options.baseDelayMs ?? 1500;
  const requestTimeoutMs = options.requestTimeoutMs ?? 25_000;
  const sleepFn = options.sleepFn ?? sleepWithSignal;
  const nowFn = options.nowFn ?? Date.now;

  for (let attempt = 0; attempt <= maxInlineRetries; attempt++) {
    if (options.signal?.aborted) {
      throw options.signal.reason instanceof Error
        ? options.signal.reason
        : new Error(`${options.operation} aborted.`);
    }

    if (attempt === 0) {
      const activeCooldownMs = getShopThrottleRemainingMs(options.shopDomain, nowFn());
      if (activeCooldownMs > 0) {
        if (activeCooldownMs <= inlineWaitCapMs && maxInlineRetries > 0) {
          await sleepFn(activeCooldownMs, options.signal);
        } else {
          throw new ShopifyThrottledError(
            `${options.operation} deferred: Shopify API cooldown active for ${options.shopDomain} (${Math.ceil(activeCooldownMs / 1000)}s).`,
            { status: 429, retryAfterMs: activeCooldownMs, code: "SHOP_COOLDOWN" }
          );
        }
      }
    }

    let response: Response;
    try {
      response = await runAttemptWithTimeout(callFn, options.signal, requestTimeoutMs, options.operation);
    } catch (networkErr: unknown) {
      if (options.signal?.aborted) throw networkErr;
      if (attempt < maxInlineRetries) {
        const waitMs = calculateRetryBackoffMs(attempt, { baseDelayMs, maxDelayMs: inlineWaitCapMs });
        await sleepFn(waitMs, options.signal);
        continue;
      }
      if (networkErr instanceof TransientJobError) {
        throw networkErr;
      }
      const msg = networkErr instanceof Error ? networkErr.message : "Network error contacting Shopify";
      throw new TransientJobError(`${options.operation} network error: ${msg}`);
    }

    if (response.status === 429) {
      const retryAfterMs = parseRetryAfterHeader(response.headers.get("retry-after"));
      const delayMs = calculateRetryBackoffMs(attempt, {
        baseDelayMs,
        maxDelayMs: 120_000,
        retryAfterMs,
      });
      recordShopThrottleCooldown(options.shopDomain, delayMs, nowFn());

      if (attempt < maxInlineRetries && delayMs <= inlineWaitCapMs) {
        await sleepFn(delayMs, options.signal);
        continue;
      }

      throw new ShopifyThrottledError(
        `${options.operation} rate-limited by Shopify (HTTP 429).`,
        { status: 429, retryAfterMs: delayMs, code: "HTTP_429" }
      );
    }

    if (response.status >= 500) {
      const delayMs = calculateRetryBackoffMs(attempt, { baseDelayMs, maxDelayMs: inlineWaitCapMs });
      if (attempt < maxInlineRetries) {
        await sleepFn(delayMs, options.signal);
        continue;
      }
      throw new TransientJobError(
        `${options.operation} failed with Shopify HTTP ${response.status}.`,
        { status: response.status, retryAfterMs: delayMs }
      );
    }

    if ("ok" in response && !response.ok) {
      throw new Error(`${options.operation} failed with HTTP ${response.status}.`);
    }

    const json = (await response.json()) as TJson & {
      errors?: ShopifyGraphQLErrorItem[];
      extensions?: { cost?: ShopifyGraphQLThrottleCost };
    };

    const gqlErrors = Array.isArray(json?.errors) ? json.errors : [];
    const throttledError = gqlErrors.find(
      (e) =>
        e?.extensions?.code === "THROTTLED" ||
        (typeof e?.message === "string" && /throttl/i.test(e.message))
    );

    if (throttledError) {
      const retryAfterMs =
        parseRetryAfterHeader(response.headers.get("retry-after")) ??
        estimateGraphQLThrottleWaitMs(json.extensions);
      const delayMs = calculateRetryBackoffMs(attempt, {
        baseDelayMs,
        maxDelayMs: 120_000,
        retryAfterMs,
      });
      recordShopThrottleCooldown(options.shopDomain, delayMs, nowFn());

      if (attempt < maxInlineRetries && delayMs <= inlineWaitCapMs) {
        await sleepFn(delayMs, options.signal);
        continue;
      }

      throw new ShopifyThrottledError(
        `${options.operation} GraphQL THROTTLED: ${throttledError.message || "API cost limit reached"}`,
        { status: 429, retryAfterMs: delayMs, code: "THROTTLED" }
      );
    }

    // Proactively pace subsequent calls for this shop if available query cost reserve is near zero
    const proactiveWaitMs = estimateProactiveThrottleDelayMs(json.extensions);
    if (proactiveWaitMs > 0 && options.shopDomain) {
      recordShopThrottleCooldown(options.shopDomain, proactiveWaitMs, nowFn());
    }

    return json;
  }

  throw new TransientJobError(`${options.operation} exhausted inline retry attempts.`);
}

/**
 * Executes a multipart/binary HTTP fetch (e.g. staged upload POST) with HTTP 429 and 5xx backoff.
 */
export async function fetchWithThrottling(
  url: string,
  init: RequestInit,
  options: WithShopifyThrottlingOptions
): Promise<Response> {
  const maxInlineRetries = options.maxInlineRetries ?? 2;
  const inlineWaitCapMs = options.inlineWaitCapMs ?? 5000;
  const baseDelayMs = options.baseDelayMs ?? 1500;
  const requestTimeoutMs = options.requestTimeoutMs ?? 30_000;
  const sleepFn = options.sleepFn ?? sleepWithSignal;

  for (let attempt = 0; attempt <= maxInlineRetries; attempt++) {
    if (options.signal?.aborted) {
      throw options.signal.reason instanceof Error
        ? options.signal.reason
        : new Error(`${options.operation} aborted.`);
    }

    let response: Response;
    try {
      response = await runAttemptWithTimeout(
        (attemptSignal) => {
          const composed = composeAbortSignal([init.signal ?? undefined, attemptSignal]);
          return fetch(url, {
            ...init,
            signal: composed.signal,
          }).finally(() => composed.cleanup());
        },
        options.signal,
        requestTimeoutMs,
        options.operation
      );
    } catch (networkErr: unknown) {
      if (options.signal?.aborted) throw networkErr;
      if (attempt < maxInlineRetries) {
        await sleepFn(
          calculateRetryBackoffMs(attempt, { baseDelayMs, maxDelayMs: inlineWaitCapMs }),
          options.signal
        );
        continue;
      }
      if (networkErr instanceof TransientJobError) {
        throw networkErr;
      }
      const msg = networkErr instanceof Error ? networkErr.message : "Network error";
      throw new TransientJobError(`${options.operation} network error: ${msg}`);
    }

    if (response.status === 429) {
      const retryAfterMs = parseRetryAfterHeader(response.headers.get("retry-after"));
      const delayMs = calculateRetryBackoffMs(attempt, {
        baseDelayMs,
        maxDelayMs: 120_000,
        retryAfterMs,
      });

      if (attempt < maxInlineRetries && delayMs <= inlineWaitCapMs) {
        await sleepFn(delayMs, options.signal);
        continue;
      }

      throw new ShopifyThrottledError(`${options.operation} rate-limited (HTTP 429).`, {
        status: 429,
        retryAfterMs: delayMs,
        code: "HTTP_429",
      });
    }

    if (response.status >= 500 && attempt < maxInlineRetries) {
      await sleepFn(
        calculateRetryBackoffMs(attempt, { baseDelayMs, maxDelayMs: inlineWaitCapMs }),
        options.signal
      );
      continue;
    }

    return response;
  }

  throw new TransientJobError(`${options.operation} exhausted retry attempts.`);
}
