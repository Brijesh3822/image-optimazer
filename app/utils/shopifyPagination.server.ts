import { sleepWithSignal } from "../services/shopifyRetry.server";
import { ShopifyThrottledError } from "./workerRetry.server";

export interface ShopifyPageInfo {
  hasNextPage?: boolean | null;
  endCursor?: string | null;
}

export type PaginationTruncatedReason =
  | "none"
  | "max_pages"
  | "max_items"
  | "duplicate_cursor"
  | "missing_cursor"
  | "early_stop"
  | "partial_error"
  | "aborted";

export interface PaginatedShopifyResult<TItem> {
  items: TItem[];
  pagesFetched: number;
  hasMore: boolean;
  nextCursor: string | null;
  truncatedReason: PaginationTruncatedReason;
  partial: boolean;
  error?: string;
  errorCode?: string;
  retryAfterMs?: number;
}

export interface PaginateShopifyConnectionOptions<TItem> {
  fetchPage: (
    cursor: string | null,
    pageIndex: number
  ) => Promise<{
    items: TItem[];
    pageInfo?: ShopifyPageInfo | null;
  }>;
  initialCursor?: string | null;
  maxPages?: number;
  maxItems?: number;
  interPageDelayMs?: number;
  signal?: AbortSignal;
  sleepFn?: (ms: number, signal?: AbortSignal) => Promise<void>;
  stopWhen?: (pageItems: TItem[], allItems: TItem[]) => boolean;
}

/**
 * Shared cursor-based GraphQL connection paginator for Shopify Admin API queries.
 * Enforces max-page and max-item safety caps, duplicate-cursor loop protection,
 * cancellation via AbortSignal, optional inter-page delay, and partial-page preservation.
 */
export async function paginateShopifyConnection<TItem>(
  options: PaginateShopifyConnectionOptions<TItem>
): Promise<PaginatedShopifyResult<TItem>> {
  const maxPages = Math.max(1, options.maxPages ?? 50);
  const maxItems = Math.max(1, options.maxItems ?? 5000);
  const interPageDelayMs = Math.max(0, options.interPageDelayMs ?? 0);
  const sleepFn = options.sleepFn ?? sleepWithSignal;

  const items: TItem[] = [];
  const seenCursors = new Set<string>();
  let currentCursor: string | null = options.initialCursor ?? null;
  if (currentCursor) {
    seenCursors.add(currentCursor);
  }

  let pagesFetched = 0;

  for (let pageIndex = 0; pageIndex < maxPages; pageIndex++) {
    if (options.signal?.aborted) {
      return {
        items,
        pagesFetched,
        hasMore: true,
        nextCursor: currentCursor,
        truncatedReason: "aborted",
        partial: pagesFetched > 0,
        error:
          options.signal.reason instanceof Error
            ? options.signal.reason.message
            : "Pagination aborted.",
        errorCode: "ABORTED",
      };
    }

    if (pageIndex > 0 && interPageDelayMs > 0) {
      try {
        await sleepFn(interPageDelayMs, options.signal);
      } catch (abortErr: unknown) {
        return {
          items,
          pagesFetched,
          hasMore: true,
          nextCursor: currentCursor,
          truncatedReason: "aborted",
          partial: pagesFetched > 0,
          error: abortErr instanceof Error ? abortErr.message : "Pagination aborted.",
          errorCode: "ABORTED",
        };
      }
    }

    let page: { items: TItem[]; pageInfo?: ShopifyPageInfo | null };
    try {
      page = await options.fetchPage(currentCursor, pageIndex);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed while paginating Shopify API.";
      const throttled = err instanceof ShopifyThrottledError ? err : null;
      return {
        items,
        pagesFetched,
        hasMore: true,
        nextCursor: currentCursor,
        truncatedReason: options.signal?.aborted ? "aborted" : "partial_error",
        partial: true,
        error: errorMessage,
        errorCode: throttled ? throttled.code || "THROTTLED" : undefined,
        retryAfterMs: throttled?.retryAfterMs,
      };
    }

    pagesFetched += 1;
    const pageItems = Array.isArray(page.items) ? page.items : [];
    const remainingCapacity = maxItems - items.length;

    if (pageItems.length > remainingCapacity) {
      items.push(...pageItems.slice(0, Math.max(0, remainingCapacity)));
      return {
        items,
        pagesFetched,
        hasMore: true,
        // Keep currentCursor so a resumed sync can re-read the trimmed tail without gaps
        nextCursor: currentCursor,
        truncatedReason: "max_items",
        partial: false,
      };
    }

    items.push(...pageItems);

    if (options.stopWhen && options.stopWhen(pageItems, items)) {
      const hasNext = Boolean(page.pageInfo?.hasNextPage);
      const endCursor = page.pageInfo?.endCursor ?? null;
      return {
        items,
        pagesFetched,
        hasMore: hasNext,
        nextCursor: hasNext ? endCursor : null,
        truncatedReason: "early_stop",
        partial: false,
      };
    }

    const hasNextPage = Boolean(page.pageInfo?.hasNextPage);
    if (!hasNextPage) {
      return {
        items,
        pagesFetched,
        hasMore: false,
        nextCursor: null,
        truncatedReason: "none",
        partial: false,
      };
    }

    const endCursor =
      typeof page.pageInfo?.endCursor === "string" && page.pageInfo.endCursor.length > 0
        ? page.pageInfo.endCursor
        : null;

    if (!endCursor) {
      return {
        items,
        pagesFetched,
        hasMore: true,
        nextCursor: null,
        truncatedReason: "missing_cursor",
        partial: false,
      };
    }

    if (seenCursors.has(endCursor)) {
      return {
        items,
        pagesFetched,
        hasMore: true,
        nextCursor: endCursor,
        truncatedReason: "duplicate_cursor",
        partial: false,
      };
    }

    if (items.length >= maxItems) {
      return {
        items,
        pagesFetched,
        hasMore: true,
        nextCursor: endCursor,
        truncatedReason: "max_items",
        partial: false,
      };
    }

    seenCursors.add(endCursor);
    currentCursor = endCursor;
  }

  return {
    items,
    pagesFetched,
    hasMore: currentCursor !== null,
    nextCursor: currentCursor,
    truncatedReason: "max_pages",
    partial: false,
  };
}
