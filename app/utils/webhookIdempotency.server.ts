export interface WebhookDeliveryCheckInput {
  shop: string;
  topic: string;
  webhookId?: string | null;
}

export interface WebhookDeliveryBeginResult {
  accepted: boolean;
  reason?: "duplicate_inflight" | "duplicate_completed";
  deliveryKey?: string;
}

export function extractWebhookDeliveryId(request: Pick<Request, "headers">): string | null {
  const raw =
    request.headers.get("x-shopify-webhook-id") ??
    request.headers.get("X-Shopify-Webhook-Id");
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 128) : null;
}

export function buildWebhookDeliveryKey(
  shop: string,
  topic: string,
  webhookId: string
): string {
  return `${shop.trim().toLowerCase()}::${topic.trim().toLowerCase()}::${webhookId.trim()}`;
}

/**
 * Bounded per-process TTL delivery deduplication cache for Shopify `X-Shopify-Webhook-Id` headers.
 * Prevents duplicate parallel or retried webhook deliveries on the same instance while DB locks and
 * unique constraints guarantee cross-instance idempotency.
 */
export class WebhookIdempotencyStore {
  private readonly inFlight = new Set<string>();
  private readonly completed = new Map<string, number>();

  constructor(
    private readonly ttlMs: number = 15 * 60 * 1000,
    private readonly maxEntries: number = 10_000
  ) {}

  private pruneExpired(nowMs: number): void {
    for (const [key, expiresAt] of this.completed.entries()) {
      if (expiresAt <= nowMs) {
        this.completed.delete(key);
      }
    }
    while (this.completed.size > this.maxEntries) {
      const oldestKey = this.completed.keys().next().value;
      if (oldestKey === undefined) break;
      this.completed.delete(oldestKey);
    }
  }

  tryBeginDelivery(
    input: WebhookDeliveryCheckInput,
    nowMs: number = Date.now()
  ): WebhookDeliveryBeginResult {
    const rawId = input.webhookId ? input.webhookId.trim() : "";
    if (!rawId) {
      return { accepted: true };
    }

    const key = buildWebhookDeliveryKey(input.shop, input.topic, rawId);
    this.pruneExpired(nowMs);

    if (this.inFlight.has(key)) {
      return {
        accepted: false,
        reason: "duplicate_inflight",
        deliveryKey: key,
      };
    }

    const existingExpiry = this.completed.get(key);
    if (existingExpiry !== undefined && existingExpiry > nowMs) {
      return {
        accepted: false,
        reason: "duplicate_completed",
        deliveryKey: key,
      };
    }

    this.inFlight.add(key);
    return {
      accepted: true,
      deliveryKey: key,
    };
  }

  markCompleted(deliveryKey: string | undefined, nowMs: number = Date.now()): void {
    if (!deliveryKey) return;
    this.inFlight.delete(deliveryKey);
    this.pruneExpired(nowMs);
    this.completed.set(deliveryKey, nowMs + this.ttlMs);
  }

  releaseInFlight(deliveryKey: string | undefined): void {
    if (!deliveryKey) return;
    this.inFlight.delete(deliveryKey);
  }

  clear(): void {
    this.inFlight.clear();
    this.completed.clear();
  }
}

export const productWebhookDeliveryStore = new WebhookIdempotencyStore();
export const billingWebhookDeliveryStore = new WebhookIdempotencyStore(6 * 60 * 60 * 1000);
export const uninstallWebhookDeliveryStore = new WebhookIdempotencyStore(6 * 60 * 60 * 1000);
