// Safety guard: ensure zero connections to external/baseline PostgreSQL databases
process.env.DATABASE_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.DIRECT_URL = "postgresql://invalid:invalid@127.0.0.1:1/mock_db";
process.env.ALLOW_TEST_LOOPBACK = "true";

import fs from "node:fs";
import path from "node:path";
import {
  clearShopThrottleCooldown,
  executeShopifyGraphQLWithRetry,
  fetchWithThrottling,
  getShopThrottleRemainingMs,
  recordShopThrottleCooldown,
  resetAllShopThrottleCooldowns,
} from "../app/services/shopifyRetry.server";
import { paginateShopifyConnection } from "../app/utils/shopifyPagination.server";
import {
  fetchProductMediaFromAdmin,
  fetchStoreFilesPaginated,
  fetchStoreProductsPaginated,
  mergeProductImagesAndMedia,
} from "../app/services/shopifyCatalog.server";
import { shouldSkipWebhookImageUpdate } from "../app/utils/webhookEcho.server";
import {
  WebhookIdempotencyStore,
  extractWebhookDeliveryId,
} from "../app/utils/webhookIdempotency.server";
import { OptimizationWorkerRunner, type WorkerConfig } from "../app/services/workerRunner.server";
import type {
  ClaimedJobRecord,
  CompletedJobPayload,
  LeaseOwnershipResult,
  RecoveredLeaseRecord,
  WorkerQueueRepository,
} from "../app/services/workerQueue.server";
import { ShopifyThrottledError, TransientJobError } from "../app/utils/workerRetry.server";

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
}

let passedCount = 0;

async function runTest(name: string, fn: () => Promise<void> | void): Promise<void> {
  resetAllShopThrottleCooldowns();
  await fn();
  passedCount++;
  console.log(`PASS [${passedCount}] ${name}`);
}

function makeJsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  });
}

async function runSuite() {
  console.log("=== Part 40 Shopify API Reliability & Pagination Test Suite ===");

  // 1. Retry on HTTP 429 + per-shop cooldown isolation
  await runTest("executeShopifyGraphQLWithRetry handles 429 Retry-After, records cooldown, and isolates shops", async () => {
    let callsShopA = 0;
    const sleeps: number[] = [];

    const okJson = await executeShopifyGraphQLWithRetry<{ data: { ok: boolean } }>(
      async () => {
        callsShopA++;
        if (callsShopA === 1) {
          return makeJsonResponse({ errors: [] }, 429, { "Retry-After": "1" });
        }
        return makeJsonResponse({ data: { ok: true } }, 200);
      },
      {
        operation: "TestRetry429",
        shopDomain: "shop-a.myshopify.com",
        maxInlineRetries: 2,
        inlineWaitCapMs: 3000,
        sleepFn: async (ms) => {
          sleeps.push(ms);
        },
      }
    );

    assert(okJson.data.ok === true, "Expected recovered 200 payload after 429 retry");
    assert(callsShopA === 2, `Expected 2 attempts, got ${callsShopA}`);
    assert(sleeps.length === 1 && sleeps[0] >= 1000, "Expected >=1000ms retry sleep");

    // Simulate long 20s cooldown recorded for shop-a; next call skips HTTP hit immediately
    recordShopThrottleCooldown("shop-a.myshopify.com", 20_000);
    assert(getShopThrottleRemainingMs("shop-a.myshopify.com") > 15_000, "Shop A cooldown active");
    assert(getShopThrottleRemainingMs("shop-b.myshopify.com") === 0, "Shop B unaffected");

    let hitShopAAfterCooldown = false;
    let caughtCooldownErr: unknown = null;
    try {
      await executeShopifyGraphQLWithRetry(
        async () => {
          hitShopAAfterCooldown = true;
          return makeJsonResponse({ data: {} }, 200);
        },
        {
          operation: "ShopACooldownCheck",
          shopDomain: "shop-a.myshopify.com",
          maxInlineRetries: 1,
          inlineWaitCapMs: 3000,
        }
      );
    } catch (err) {
      caughtCooldownErr = err;
    }

    assert(!hitShopAAfterCooldown, "Must not fire doomed HTTP request while shop is in cooldown");
    assert(caughtCooldownErr instanceof ShopifyThrottledError, "Expected ShopifyThrottledError on cooldown");
    assert((caughtCooldownErr as ShopifyThrottledError).code === "SHOP_COOLDOWN", "Expected SHOP_COOLDOWN code");

    // Meanwhile shop-b runs freely
    const shopBRes = await executeShopifyGraphQLWithRetry<{ data: { shop: string } }>(
      async () => makeJsonResponse({ data: { shop: "B" } }, 200),
      {
        operation: "ShopBIndependentCheck",
        shopDomain: "shop-b.myshopify.com",
      }
    );
    assert(shopBRes.data.shop === "B", "Expected Shop B to remain unblocked");
    clearShopThrottleCooldown("shop-a.myshopify.com");
  });

  // 2. GraphQL THROTTLED cost-aware retry + proactive reserve cooldown + timeout fallback
  await runTest("GraphQL THROTTLED cost backoff, proactive reserve pacing, and hung timeout", async () => {
    let attempts = 0;
    const result = await executeShopifyGraphQLWithRetry<{ data: { ok: boolean } }>(
      async () => {
        attempts++;
        if (attempts === 1) {
          return makeJsonResponse({
            errors: [{ message: "Throttled", extensions: { code: "THROTTLED" } }],
            extensions: {
              cost: {
                requestedQueryCost: 60,
                throttleStatus: {
                  currentlyAvailable: 10,
                  restoreRate: 50,
                  maximumAvailable: 1000,
                },
              },
            },
          });
        }
        return makeJsonResponse({
          data: { ok: true },
          extensions: {
            cost: {
              requestedQueryCost: 50,
              throttleStatus: {
                currentlyAvailable: 5,
                restoreRate: 50,
                maximumAvailable: 1000,
              },
            },
          },
        });
      },
      {
        operation: "CostThrottleTest",
        shopDomain: "cost-shop.myshopify.com",
        maxInlineRetries: 2,
        inlineWaitCapMs: 5000,
        sleepFn: async () => {},
      }
    );

    assert(result.data.ok === true && attempts === 2, "Expected GraphQL THROTTLED retry recovery");
    assert(
      getShopThrottleRemainingMs("cost-shop.myshopify.com") > 0,
      "Expected proactive pacing cooldown when currentlyAvailable < requestedQueryCost"
    );

    // Timeout test when promise stalls past requestTimeoutMs
    let timedOutErr: unknown = null;
    try {
      await executeShopifyGraphQLWithRetry(
        async (attemptSignal) =>
          new Promise<Response>((_, reject) => {
            attemptSignal?.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
          }),
        {
          operation: "TimeoutTest",
          maxInlineRetries: 0,
          requestTimeoutMs: 40,
        }
      );
    } catch (err) {
      timedOutErr = err;
    }
    assert(timedOutErr instanceof TransientJobError, "Expected TransientJobError after request timeout");
  });

  // 3. fetchWithThrottling retries 5xx cleanly
  await runTest("fetchWithThrottling recovers on transient 503 via inline retry", async () => {
    const origFetch = globalThis.fetch;
    let callCount = 0;
    globalThis.fetch = (async () => {
      callCount++;
      if (callCount === 1) {
        return new Response("Service Unavailable", { status: 503 });
      }
      return new Response("Created", { status: 201 });
    }) as typeof fetch;

    try {
      const res = await fetchWithThrottling(
        "https://storage.example.com/upload",
        { method: "POST" },
        {
          operation: "BinaryUploadTest",
          maxInlineRetries: 2,
          sleepFn: async () => {},
        }
      );
      assert(res.status === 201 && callCount === 2, "Expected binary upload recovery on 2nd attempt");
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  // 4. paginateShopifyConnection invariants (multi-page, loop guard, caps, abort, partial preservation)
  await runTest("paginateShopifyConnection handles multi-page, duplicate cursors, caps, abort, and partial failures", async () => {
    // 4a. Multi-page full traversal
    const fullRes = await paginateShopifyConnection<number>({
      maxPages: 10,
      fetchPage: async (cursor) => {
        if (!cursor) {
          return { items: [1, 2], pageInfo: { hasNextPage: true, endCursor: "c1" } };
        }
        if (cursor === "c1") {
          return { items: [3, 4], pageInfo: { hasNextPage: true, endCursor: "c2" } };
        }
        return { items: [5], pageInfo: { hasNextPage: false, endCursor: null } };
      },
    });
    assert(fullRes.items.join(",") === "1,2,3,4,5", "All 3 pages should merge in order");
    assert(!fullRes.hasMore && fullRes.nextCursor === null && fullRes.truncatedReason === "none", "Clean termination");

    // 4b. Duplicate cursor loop protection
    const dupRes = await paginateShopifyConnection<number>({
      maxPages: 10,
      fetchPage: async (cursor) => {
        if (!cursor) return { items: [10], pageInfo: { hasNextPage: true, endCursor: "loop-c" } };
        return { items: [11], pageInfo: { hasNextPage: true, endCursor: "loop-c" } };
      },
    });
    assert(dupRes.truncatedReason === "duplicate_cursor", "Duplicate cursor must halt safely");
    assert(dupRes.pagesFetched === 2, "Expected 2 pages before duplicate cursor detected");

    // 4c. Max pages cap preserves resume cursor
    const maxPageRes = await paginateShopifyConnection<number>({
      maxPages: 2,
      fetchPage: async (cursor) => {
        const idx = cursor ? Number(cursor.replace("p", "")) : 1;
        return {
          items: [idx],
          pageInfo: { hasNextPage: true, endCursor: `p${idx + 1}` },
        };
      },
    });
    assert(maxPageRes.truncatedReason === "max_pages", "Expected max_pages truncation");
    assert(maxPageRes.hasMore === true && maxPageRes.nextCursor === "p3", "Expected exact next resume cursor p3");

    // 4d. Partial error after page 1 preserves partial items and failed cursor
    const partialRes = await paginateShopifyConnection<string>({
      maxPages: 5,
      fetchPage: async (cursor) => {
        if (!cursor) {
          return { items: ["prod-1"], pageInfo: { hasNextPage: true, endCursor: "page-2" } };
        }
        throw new ShopifyThrottledError("Rate limit on page 2", {
          status: 429,
          retryAfterMs: 7000,
          code: "THROTTLED",
        });
      },
    });
    assert(partialRes.partial === true, "Expected partial flag on mid-pagination failure");
    assert(partialRes.items.length === 1 && partialRes.items[0] === "prod-1", "Page 1 items must be kept");
    assert(partialRes.nextCursor === "page-2", "Resume cursor should point to failed page-2");
    assert(partialRes.errorCode === "THROTTLED" && partialRes.retryAfterMs === 7000, "Throttle metadata preserved");

    // 4e. AbortSignal cancellation
    const controller = new AbortController();
    const abortRes = await paginateShopifyConnection<number>({
      maxPages: 5,
      signal: controller.signal,
      fetchPage: async (cursor) => {
        if (!cursor) {
          controller.abort(new Error("Client cancelled"));
          return { items: [1], pageInfo: { hasNextPage: true, endCursor: "next" } };
        }
        return { items: [2], pageInfo: { hasNextPage: false, endCursor: null } };
      },
    });
    assert(abortRes.truncatedReason === "aborted" && abortRes.items.length === 1, "Aborted after page 1");
  });

  // 5. Store products & nested >50 media/images pagination + files pagination
  await runTest("fetchStoreProductsPaginated paginates products + >50 nested media, and skips extra calls on small products", async () => {
    const opsCalled: string[] = [];
    const mockAdmin = {
      graphql: async (query: string, opts?: { variables?: Record<string, unknown> }) => {
        if (query.includes("getStoreProductsWithMedia")) {
          opsCalled.push(`products:${opts?.variables?.after ?? "start"}`);
          if (!opts?.variables?.after) {
            return makeJsonResponse({
              data: {
                products: {
                  pageInfo: { hasNextPage: true, endCursor: "prod-p2" },
                  nodes: [
                    {
                      id: "gid://shopify/Product/1",
                      title: "Large Media Product",
                      images: {
                        pageInfo: { hasNextPage: true, endCursor: "img-c1" },
                        nodes: [{ id: "gid://shopify/ProductImage/1", url: "https://cdn.shopify.com/1.jpg" }],
                      },
                      media: {
                        pageInfo: { hasNextPage: true, endCursor: "med-c1" },
                        nodes: [
                          {
                            id: "gid://shopify/MediaImage/10",
                            image: { id: "gid://shopify/ProductImage/1", url: "https://cdn.shopify.com/1.jpg" },
                          },
                        ],
                      },
                    },
                  ],
                },
              },
            });
          }
          return makeJsonResponse({
            data: {
              products: {
                pageInfo: { hasNextPage: false, endCursor: null },
                nodes: [
                  {
                    id: "gid://shopify/Product/2",
                    title: "Normal Product",
                    images: {
                      pageInfo: { hasNextPage: false, endCursor: null },
                      nodes: [{ id: "gid://shopify/ProductImage/2", url: "https://cdn.shopify.com/2.jpg" }],
                    },
                    media: {
                      pageInfo: { hasNextPage: false, endCursor: null },
                      nodes: [],
                    },
                  },
                ],
              },
            },
          });
        }

        if (query.includes("getAdditionalProductMedia")) {
          opsCalled.push(`extraMedia:${opts?.variables?.after}`);
          return makeJsonResponse({
            data: {
              product: {
                media: {
                  pageInfo: { hasNextPage: false, endCursor: null },
                  nodes: [
                    {
                      id: "gid://shopify/MediaImage/51",
                      image: { id: "gid://shopify/ProductImage/51", url: "https://cdn.shopify.com/51.jpg" },
                    },
                  ],
                },
              },
            },
          });
        }

        if (query.includes("getAdditionalProductImages")) {
          opsCalled.push(`extraImages:${opts?.variables?.after}`);
          return makeJsonResponse({
            data: {
              product: {
                images: {
                  pageInfo: { hasNextPage: false, endCursor: null },
                  nodes: [{ id: "gid://shopify/ProductImage/52", url: "https://cdn.shopify.com/52.jpg" }],
                },
              },
            },
          });
        }

        return makeJsonResponse({ errors: [{ message: "Unexpected query" }] }, 400);
      },
    };

    const res = await fetchStoreProductsPaginated(mockAdmin, "paginate-shop.myshopify.com", {
      interPageDelayMs: 0,
    });

    assert(!res.error && res.items.length === 2, "Expected 2 products across 2 pages");
    assert(res.items[0].resolvedImages.length === 3, `Expected 3 merged images on Product 1, got ${res.items[0].resolvedImages.length}`);
    assert(res.items[1].resolvedImages.length === 1, "Expected 1 image on Product 2 without N+1 calls");
    assert(opsCalled.includes("extraMedia:med-c1") && opsCalled.includes("extraImages:img-c1"), "Nested >50 cursors paginated");
    assert(opsCalled.length === 4, `Expected exactly 4 GraphQL calls (no N+1 on product 2), got ${opsCalled.length}`);

    // Test files pagination + webhook admin media pagination
    let fileCalls = 0;
    const filesRes = await fetchStoreFilesPaginated(
      {
        graphql: async (_q, opts) => {
          fileCalls++;
          if (!opts?.variables?.after) {
            return makeJsonResponse({
              data: {
                files: {
                  pageInfo: { hasNextPage: true, endCursor: "f-2" },
                  edges: [{ node: { id: "gid://shopify/MediaImage/100", image: { url: "https://cdn.shopify.com/f1.jpg" } } }],
                },
              },
            });
          }
          return makeJsonResponse({ errors: [{ message: "Throttled", extensions: { code: "THROTTLED" } }] });
        },
      },
      "files-shop.myshopify.com",
      { interPageDelayMs: 0 }
    );
    assert(fileCalls >= 2, "Should attempt second page");
    assert(filesRes.items.length === 1 && filesRes.partial === true && filesRes.nextCursor === "f-2", "First page files preserved when page 2 throttles");

    const singleProdMedia = await fetchProductMediaFromAdmin(
      mockAdmin,
      "gid://shopify/Product/1",
      "paginate-shop.myshopify.com"
    );
    const mergedOnly = mergeProductImagesAndMedia([], []);
    assert(mergedOnly.length === 0, "Empty merge sanity check");
    assert(Array.isArray(singleProdMedia), "fetchProductMediaFromAdmin succeeds");
  });

  // 6. Webhook idempotency + echo prevention + skipped-image loop prevention
  await runTest("WebhookIdempotencyStore & shouldSkipWebhookImageUpdate block duplicate deliveries and loops", async () => {
    const store = new WebhookIdempotencyStore(60_000, 100);
    const req = new Request("https://app.example.com/webhooks/products/update", {
      method: "POST",
      headers: { "X-Shopify-Webhook-Id": "wh-12345" },
    });
    const webhookId = extractWebhookDeliveryId(req);
    assert(webhookId === "wh-12345", "Expected extracted webhook delivery header ID");

    const first = store.tryBeginDelivery({ shop: "a.myshopify.com", topic: "PRODUCTS_UPDATE", webhookId }, 1000);
    const concurrentDup = store.tryBeginDelivery({ shop: "a.myshopify.com", topic: "PRODUCTS_UPDATE", webhookId }, 1001);
    assert(first.accepted && first.deliveryKey, "First webhook delivery accepted");
    assert(!concurrentDup.accepted && concurrentDup.reason === "duplicate_inflight", "Concurrent duplicate rejected");

    store.markCompleted(first.deliveryKey, 1010);
    const replayDup = store.tryBeginDelivery({ shop: "a.myshopify.com", topic: "PRODUCTS_UPDATE", webhookId }, 5000);
    assert(!replayDup.accepted && replayDup.reason === "duplicate_completed", "Completed delivery replay rejected within TTL");

    const expiredReplay = store.tryBeginDelivery({ shop: "a.myshopify.com", topic: "PRODUCTS_UPDATE", webhookId }, 70_000);
    assert(expiredReplay.accepted, "Expired TTL allows fresh delivery");

    // Failed handler releases in-flight lock so genuine retry succeeds
    const retryable = store.tryBeginDelivery({ shop: "a.myshopify.com", topic: "PRODUCTS_UPDATE", webhookId: "wh-err" }, 70_000);
    store.releaseInFlight(retryable.deliveryKey);
    const retried = store.tryBeginDelivery({ shop: "a.myshopify.com", topic: "PRODUCTS_UPDATE", webhookId: "wh-err" }, 70_050);
    assert(retried.accepted, "Released in-flight lock allows legitimate retry");

    // Echo & SKIPPED checks
    assert(
      shouldSkipWebhookImageUpdate(
        {
          status: "OPTIMIZED",
          originalUrl: "https://cdn.shopify.com/shoe.jpg?v=1",
          optimizedUrl: "https://cdn.shopify.com/shoe.webp?v=2",
          optimizedFileName: "shoe.webp",
          shopifyMediaId: "gid://shopify/MediaImage/99",
        },
        "https://cdn.shopify.com/shoe.webp?v=999",
        "gid://shopify/MediaImage/99"
      ).skip,
      "Versioned CDN echo of optimized asset must be skipped"
    );

    assert(
      shouldSkipWebhookImageUpdate(
        {
          status: "OPTIMIZED",
          originalUrl: "https://cdn.shopify.com/anim.gif?v=1",
          optimizedUrl: null,
          lastError: "Animated image (skipped)",
          shopifyMediaId: "gid://shopify/MediaImage/101",
        },
        "https://cdn.shopify.com/anim.gif?v=2",
        "gid://shopify/MediaImage/101"
      ).skip,
      "Skipped animated/larger image on unchanged asset must be skipped"
    );

    assert(
      !shouldSkipWebhookImageUpdate(
        {
          status: "PENDING",
          originalUrl: "https://cdn.shopify.com/old.jpg?v=1",
          optimizedUrl: null,
          shopifyMediaId: "gid://shopify/MediaImage/202",
        },
        "https://cdn.shopify.com/brand-new.jpg?v=1",
        "gid://shopify/MediaImage/202"
      ).skip,
      "Legitimate new/unoptimized image update should NOT be skipped"
    );
  });

  // 7. Dynamic tests on fileOptimizer, billing, and alt-text helpers (safe loopback DB env)
  await runTest("resolveShopifyMediaId, getGrantedShopifyScopes, updateShopifyFileAltText, and billing handle throttling + pagination", async () => {
    const fileOpt = await import("../app/services/shopifyFileOptimizer.server");
    const billing = await import("../app/services/billing.server");

    // resolveShopifyMediaId paginates across >50 nodes
    let resolveCalls = 0;
    const matchedId = await fileOpt.resolveShopifyMediaId(
      {
        graphql: async (_q, opts) => {
          resolveCalls++;
          if (!opts?.variables?.after) {
            return makeJsonResponse({
              data: {
                product: {
                  id: "gid://shopify/Product/77",
                  media: {
                    pageInfo: { hasNextPage: true, endCursor: "m2" },
                    nodes: [
                      {
                        id: "gid://shopify/MediaImage/1",
                        mediaContentType: "IMAGE",
                        image: { id: "gid://shopify/ProductImage/1", url: "https://cdn.shopify.com/1.jpg" },
                      },
                    ],
                  },
                },
              },
            });
          }
          return makeJsonResponse({
            data: {
              product: {
                id: "gid://shopify/Product/77",
                media: {
                  pageInfo: { hasNextPage: false, endCursor: null },
                  nodes: [
                    {
                      id: "gid://shopify/MediaImage/55",
                      mediaContentType: "IMAGE",
                      image: { id: "gid://shopify/ProductImage/55", url: "https://cdn.shopify.com/target.jpg" },
                    },
                  ],
                },
              },
            },
          });
        },
      },
      "77",
      "gid://shopify/ProductImage/55",
      "https://cdn.shopify.com/target.jpg",
      undefined,
      "resolve-shop.myshopify.com"
    );
    assert(matchedId === "gid://shopify/MediaImage/55" && resolveCalls === 2, "Expected paginated MediaImage resolution");

    // Verify throttled resolveShopifyMediaId rethrows ShopifyThrottledError instead of false permanent null
    recordShopThrottleCooldown("throttled-resolve.myshopify.com", 30_000);
    let resolveThrewThrottle = false;
    try {
      await fileOpt.resolveShopifyMediaId(
        { graphql: async () => makeJsonResponse({}, 200) },
        "77",
        null,
        null,
        undefined,
        "throttled-resolve.myshopify.com"
      );
    } catch (e) {
      resolveThrewThrottle = e instanceof ShopifyThrottledError;
    }
    assert(resolveThrewThrottle, "resolveShopifyMediaId must propagate ShopifyThrottledError so worker reschedules");
    clearShopThrottleCooldown("throttled-resolve.myshopify.com");

    // getGrantedShopifyScopes retries transient 503
    let scopeAttempts = 0;
    const scopes = await fileOpt.getGrantedShopifyScopes(
      {
        graphql: async () => {
          scopeAttempts++;
          if (scopeAttempts === 1) return makeJsonResponse({}, 503);
          return makeJsonResponse({
            data: {
              currentAppInstallation: {
                accessScopes: [{ handle: "read_files" }, { handle: "write_files" }],
              },
            },
          });
        },
      },
      "scope-shop.myshopify.com"
    );
    assert(scopeAttempts === 2 && scopes.includes("write_files"), "getGrantedShopifyScopes retries 503");

    // updateShopifyFileAltText retries 429 cleanly
    let altAttempts = 0;
    const altRes = await fileOpt.updateShopifyFileAltText(
      {
        graphql: async () => {
          altAttempts++;
          if (altAttempts === 1) return makeJsonResponse({}, 429, { "Retry-After": "1" });
          return makeJsonResponse({
            data: {
              fileUpdate: {
                files: [{ id: "gid://shopify/MediaImage/1", alt: "Updated Alt" }],
                userErrors: [],
              },
            },
          });
        },
      },
      "alt-shop.myshopify.com",
      "gid://shopify/MediaImage/1",
      "Updated Alt"
    );
    assert(altAttempts === 2 && altRes.altText === "Updated Alt", "updateShopifyFileAltText retries 429");

    // billing syncSubscription retries transient 502 cleanly before failing on unreachable local test DB (expected)
    let billingGraphqlAttempts = 0;
    try {
      await billing.syncSubscription(
        {
          graphql: async () => {
            billingGraphqlAttempts++;
            if (billingGraphqlAttempts === 1) return makeJsonResponse({}, 502);
            return makeJsonResponse({
              data: { currentAppInstallation: { activeSubscriptions: [] } },
            });
          },
        },
        "billing-shop.myshopify.com"
      );
    } catch {
      // Expected DB error against loopback 127.0.0.1:1 after GraphQL succeeded on retry!
    }
    assert(billingGraphqlAttempts === 2, "billing syncSubscription should retry transient 502 via shared retry helper");
  });

  // 8. Worker runner per-shop throttle cooldown isolation
  await runTest("OptimizationWorkerRunner isolates throttled shop cooldown while processing other shops", async () => {
    const claimedExcludedHistory: string[][] = [];
    let currentNow = new Date("2026-12-01T10:00:00.000Z");

    const jobShopA: ClaimedJobRecord = {
      id: "job-a1",
      shopId: "s-a",
      productId: "p-a",
      imageId: "img-a1",
      targetFormat: "webp",
      quality: 80,
      retryCount: 0,
      maxRetries: 3,
      workerId: "w-1",
      leaseToken: "t-a1",
      leaseExpiresAt: new Date(currentNow.getTime() + 60_000),
      createdAt: currentNow,
      startedAt: currentNow,
      shop: { id: "s-a", shopifyDomain: "throttled-a.myshopify.com" },
      product: { id: "p-a", shopifyProductId: "gid://shopify/Product/1", title: "A" },
      image: {
        id: "img-a1",
        shopifyImageId: "gid://shopify/ProductImage/1",
        shopifyMediaId: "gid://shopify/MediaImage/1",
        originalUrl: "https://cdn.shopify.com/a1.jpg",
        originalFileName: "a1.jpg",
        originalSizeBytes: 1000,
        optimizedUrl: null,
        optimizedFileName: null,
        status: "PROCESSING",
      },
    };

    const jobShopB: ClaimedJobRecord = {
      ...jobShopA,
      id: "job-b1",
      shopId: "s-b",
      productId: "p-b",
      imageId: "img-b1",
      leaseToken: "t-b1",
      shop: { id: "s-b", shopifyDomain: "healthy-b.myshopify.com" },
      product: { id: "p-b", shopifyProductId: "gid://shopify/Product/2", title: "B" },
      image: {
        ...jobShopA.image,
        id: "img-b1",
        shopifyImageId: "gid://shopify/ProductImage/2",
        shopifyMediaId: "gid://shopify/MediaImage/2",
      },
    };

    const jobsPool = [jobShopA, jobShopB];
    const completedIds: string[] = [];
    const retriedIds: string[] = [];

    const mockRepo: WorkerQueueRepository = {
      verifyLeaseSchema: async () => ({ ready: true, missingColumns: [] }),
      recoverExpiredLeases: async (): Promise<RecoveredLeaseRecord[]> => [],
      claimNextJob: async ({ excludedShopDomains }): Promise<ClaimedJobRecord | null> => {
        claimedExcludedHistory.push([...(excludedShopDomains ?? [])]);
        const excluded = new Set(excludedShopDomains ?? []);
        const nextIdx = jobsPool.findIndex((j) => !excluded.has(j.shop.shopifyDomain));
        if (nextIdx === -1) return null;
        return jobsPool.splice(nextIdx, 1)[0];
      },
      renewLease: async () => true,
      hasRecentCompletedDuplicate: async () => false,
      completeJob: async ({ job }): Promise<LeaseOwnershipResult> => {
        completedIds.push(job.id);
        return { updated: true, leaseLost: false };
      },
      skipJob: async () => ({ updated: true, leaseLost: false }),
      scheduleRetry: async ({ job }): Promise<LeaseOwnershipResult> => {
        retriedIds.push(job.id);
        return { updated: true, leaseLost: false };
      },
      failJob: async () => ({
        updated: true,
        leaseLost: false,
      }),
      releaseLeaseOnShutdown: async () => true,
    };

    const config: WorkerConfig = {
      workerId: "w-1",
      concurrency: 1,
      pollIntervalMs: 100,
      leaseDurationMs: 60_000,
      heartbeatIntervalMs: 0,
      recoveryIntervalMs: 0,
      maxRetries: 3,
      retryBaseDelayMs: 5000,
      retryMaxDelayMs: 60_000,
      orphanTimeoutMs: 60_000,
      shutdownGraceMs: 1000,
      healthPort: 0,
    };

    const completedPayload: CompletedJobPayload = {
      targetFileId: "gid://shopify/MediaImage/2",
      optimizedUrl: "https://cdn.shopify.com/b1.webp",
      optimizedFileName: "b1.webp",
      optimizedFormat: "webp",
      optimizedWidth: 100,
      optimizedHeight: 100,
      optimizedSize: 500,
      originalFileName: "b1.jpg",
      originalFormat: "jpg",
      originalWidth: 100,
      originalHeight: 100,
      originalSize: 1000,
      savedBytes: 500,
      savedPercentage: 50,
    };

    const runner = new OptimizationWorkerRunner(
      mockRepo,
      async (job) => {
        if (job.shop.shopifyDomain === "throttled-a.myshopify.com") {
          throw new ShopifyThrottledError("429 on Shop A", { status: 429, retryAfterMs: 15_000 });
        }
        return { kind: "completed", payload: completedPayload };
      },
      config,
      { nowFn: () => currentNow, logger: () => {} }
    );

    const c1 = await runner.processSingleClaimCycle();
    const c2 = await runner.processSingleClaimCycle();
    assert(c1 && c2, "Both cycles should run");
    assert(retriedIds.includes("job-a1"), "Shop A job scheduled for retry");
    assert(completedIds.includes("job-b1"), "Shop B completed uninterrupted");
    assert(
      claimedExcludedHistory[1]?.includes("throttled-a.myshopify.com"),
      "Second claim excluded throttled Shop A"
    );
    assert(
      getShopThrottleRemainingMs("throttled-a.myshopify.com", currentNow.getTime()) >= 15_000,
      "Shared shop cooldown recorded from worker retry"
    );

    // Advance clock past cooldown and verify exclusion clears
    currentNow = new Date(currentNow.getTime() + 60_000);
    await runner.processSingleClaimCycle();
    assert(claimedExcludedHistory[2]?.length === 0, "Cooldown expires cleanly once retry window elapses");
  });

  // 9. Static regression & security hygiene checks across app/routes & app/services
  await runTest("Static regression checks verify zero raw admin.graphql or installed resurrection bugs", () => {
    const appDir = path.resolve(process.cwd(), "app");
    const filesToCheck: string[] = [];

    function walk(dir: string) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
          filesToCheck.push(full);
        }
      }
    }
    walk(appDir);

    const allowedDirectAdminGraphql = new Set([
      "shopifyCatalog.server.ts",
      "shopifyFileOptimizer.server.ts",
      "billing.server.ts",
      "app._index.tsx",
      "api.optimization.bulk.ts",
    ]);

    for (const filePath of filesToCheck) {
      const content = fs.readFileSync(filePath, "utf8");
      const base = path.basename(filePath);
      const rawAwaitMatches = content.match(/\bawait\s+\w*admin\w*\.graphql\(/gi) || [];
      if (rawAwaitMatches.length > 0) {
        throw new Error(
          `Found unretried raw await admin.graphql(...) in ${base}: ${rawAwaitMatches.join(", ")}`
        );
      }
      if (base !== "shopifyRetry.server.ts" && content.includes(".graphql(")) {
        const hasRetryImport =
          content.includes("executeShopifyGraphQLWithRetry") ||
          content.includes("fetchProductMediaFromAdmin") ||
          content.includes("fetchStoreProductsPaginated") ||
          content.includes("updateShopifyFileAltText") ||
          content.includes("paginateShopifyConnection");
        if (!hasRetryImport && allowedDirectAdminGraphql.has(base)) {
          throw new Error(`Expected retry wrapper import in ${base}`);
        }
      }
    }

    // Verify productWebhook does not blindly reset installed: true on update
    const webhookServiceSrc = fs.readFileSync(
      path.join(appDir, "services", "productWebhook.server.ts"),
      "utf8"
    );
    assert(
      !webhookServiceSrc.includes("update: { installed: true }") &&
        !webhookServiceSrc.includes("update: {\n        installed: true"),
      "productWebhook.server.ts must never resurrect installed: true on webhook delivery"
    );
    assert(
      webhookServiceSrc.includes("!shopRecord.installed") &&
        webhookServiceSrc.includes("productWebhookDeliveryStore"),
      "productWebhook.server.ts must guard uninstalled shops and deduplicate delivery IDs"
    );
  });

  console.log(`\nALL PART 40 RELIABILITY TESTS PASSED (${passedCount} test suites)`);
}

runSuite().catch((err) => {
  console.error("TEST SUITE FAILED:", err);
  process.exit(1);
});
