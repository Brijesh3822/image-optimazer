import { executeShopifyGraphQLWithRetry } from "./shopifyRetry.server";
import {
  paginateShopifyConnection,
  type PaginatedShopifyResult,
  type ShopifyPageInfo,
} from "../utils/shopifyPagination.server";

export interface AdminGraphQLClient {
  graphql: (
    query: string,
    options?: { variables?: Record<string, unknown> }
  ) => Promise<Response>;
}

export interface DetectedCatalogImage {
  shopifyImageId: string;
  shopifyMediaId?: string | null;
  imageUrl: string;
  width?: number | null;
  height?: number | null;
  altText?: string | null;
}

export interface CatalogMediaNodeItem {
  id: string;
  mediaContentType?: string;
  image?: {
    id?: string;
    url?: string;
    width?: number | null;
    height?: number | null;
    altText?: string | null;
  } | null;
}

export interface CatalogImageNodeItem {
  id: string;
  url: string;
  width?: number | null;
  height?: number | null;
  altText?: string | null;
}

export interface CatalogProductNode {
  id: string;
  title: string;
  handle?: string | null;
  status?: string | null;
  vendor?: string | null;
  productType?: string | null;
  images?: {
    pageInfo?: ShopifyPageInfo | null;
    nodes?: CatalogImageNodeItem[];
  };
  media?: {
    pageInfo?: ShopifyPageInfo | null;
    nodes?: CatalogMediaNodeItem[];
  };
}

export interface StoreFileNode {
  id: string;
  createdAt?: string | null;
  alt?: string | null;
  fileStatus?: string | null;
  image?: {
    url?: string;
    width?: number | null;
    height?: number | null;
  } | null;
  originalSource?: {
    fileSize?: number | null;
  } | null;
}

/**
 * Merges `product.media` and `product.images` nodes without duplicating entries,
 * preserving canonical `MediaImage` GIDs alongside legacy `ProductImage` IDs.
 */
export function mergeProductImagesAndMedia(
  mediaNodes: CatalogMediaNodeItem[],
  imageNodes: CatalogImageNodeItem[]
): DetectedCatalogImage[] {
  const detectedMap = new Map<string, DetectedCatalogImage>();

  for (const m of mediaNodes) {
    if (m.id && m.image?.url) {
      const imgId = m.image.id || m.id;
      detectedMap.set(imgId, {
        shopifyImageId: imgId,
        shopifyMediaId: m.id,
        imageUrl: m.image.url,
        width: m.image.width,
        height: m.image.height,
        altText: m.image.altText,
      });
    }
  }

  for (const img of imageNodes) {
    if (!img.id || !img.url) continue;
    if (!detectedMap.has(img.id)) {
      const matchedMedia = mediaNodes.find(
        (m) => m.image?.url?.split("?")[0] === img.url?.split("?")[0]
      );
      detectedMap.set(img.id, {
        shopifyImageId: img.id,
        shopifyMediaId: matchedMedia?.id ?? null,
        imageUrl: img.url,
        width: img.width,
        height: img.height,
        altText: img.altText,
      });
    }
  }

  return Array.from(detectedMap.values());
}

/**
 * Fetches remaining paginated `product.images` and/or `product.media` pages ONLY
 * when a product reports `hasNextPage === true` past the initial 50 nodes.
 */
export async function completeProductMediaPagination(
  admin: AdminGraphQLClient,
  shopDomain: string | undefined,
  product: CatalogProductNode,
  signal?: AbortSignal
): Promise<{
  mediaNodes: CatalogMediaNodeItem[];
  imageNodes: CatalogImageNodeItem[];
  truncated: boolean;
}> {
  const mediaNodes: CatalogMediaNodeItem[] = [...(product.media?.nodes ?? [])];
  const imageNodes: CatalogImageNodeItem[] = [...(product.images?.nodes ?? [])];
  let truncated = false;

  if (product.media?.pageInfo?.hasNextPage && product.media.pageInfo.endCursor) {
    const extraMedia = await paginateShopifyConnection<CatalogMediaNodeItem>({
      initialCursor: product.media.pageInfo.endCursor,
      maxPages: 10,
      maxItems: 500,
      interPageDelayMs: 50,
      signal,
      fetchPage: async (cursor) => {
        const json = await executeShopifyGraphQLWithRetry<{
          data?: {
            product?: {
              media?: {
                pageInfo?: ShopifyPageInfo;
                nodes?: CatalogMediaNodeItem[];
              };
            };
          };
          errors?: Array<{ message: string }>;
        }>(
          () =>
            admin.graphql(
              `#graphql
                query getAdditionalProductMedia($id: ID!, $after: String) {
                  product(id: $id) {
                    media(first: 50, after: $after) {
                      pageInfo {
                        hasNextPage
                        endCursor
                      }
                      nodes {
                        id
                        ... on MediaImage {
                          id
                          image {
                            id
                            url
                            width
                            height
                            altText
                          }
                        }
                      }
                    }
                  }
                }
              `,
              { variables: { id: product.id, after: cursor } }
            ),
          { operation: "getAdditionalProductMedia", shopDomain, signal }
        );
        if (json.errors?.length) {
          throw new Error(json.errors.map((e) => e.message).join(", "));
        }
        return {
          items: json.data?.product?.media?.nodes ?? [],
          pageInfo: json.data?.product?.media?.pageInfo,
        };
      },
    });
    mediaNodes.push(...extraMedia.items);
    if (extraMedia.hasMore || extraMedia.error) {
      truncated = true;
    }
  }

  if (product.images?.pageInfo?.hasNextPage && product.images.pageInfo.endCursor) {
    const extraImages = await paginateShopifyConnection<CatalogImageNodeItem>({
      initialCursor: product.images.pageInfo.endCursor,
      maxPages: 10,
      maxItems: 500,
      interPageDelayMs: 50,
      signal,
      fetchPage: async (cursor) => {
        const json = await executeShopifyGraphQLWithRetry<{
          data?: {
            product?: {
              images?: {
                pageInfo?: ShopifyPageInfo;
                nodes?: CatalogImageNodeItem[];
              };
            };
          };
          errors?: Array<{ message: string }>;
        }>(
          () =>
            admin.graphql(
              `#graphql
                query getAdditionalProductImages($id: ID!, $after: String) {
                  product(id: $id) {
                    images(first: 50, after: $after) {
                      pageInfo {
                        hasNextPage
                        endCursor
                      }
                      nodes {
                        id
                        url
                        width
                        height
                        altText
                      }
                    }
                  }
                }
              `,
              { variables: { id: product.id, after: cursor } }
            ),
          { operation: "getAdditionalProductImages", shopDomain, signal }
        );
        if (json.errors?.length) {
          throw new Error(json.errors.map((e) => e.message).join(", "));
        }
        return {
          items: json.data?.product?.images?.nodes ?? [],
          pageInfo: json.data?.product?.images?.pageInfo,
        };
      },
    });
    imageNodes.push(...extraImages.items);
    if (extraImages.hasMore || extraImages.error) {
      truncated = true;
    }
  }

  return { mediaNodes, imageNodes, truncated };
}

/**
 * Fetches all images and MediaImage GIDs for a single Shopify Product via cursor pagination + retry.
 */
export async function fetchProductMediaFromAdmin(
  admin: AdminGraphQLClient,
  shopifyProductId: string,
  shopDomain?: string,
  signal?: AbortSignal
): Promise<DetectedCatalogImage[]> {
  try {
    const json = await executeShopifyGraphQLWithRetry<{
      data?: {
        product?: CatalogProductNode | null;
      };
      errors?: Array<{ message: string }>;
    }>(
      () =>
        admin.graphql(
          `#graphql
            query getProductMediaForWebhook($id: ID!) {
              product(id: $id) {
                id
                title
                images(first: 50) {
                  pageInfo {
                    hasNextPage
                    endCursor
                  }
                  nodes {
                    id
                    url
                    width
                    height
                    altText
                  }
                }
                media(first: 50) {
                  pageInfo {
                    hasNextPage
                    endCursor
                  }
                  nodes {
                    id
                    ... on MediaImage {
                      id
                      image {
                        id
                        url
                        width
                        height
                        altText
                      }
                    }
                  }
                }
              }
            }
          `,
          { variables: { id: shopifyProductId } }
        ),
      { operation: "getProductMediaForWebhook", shopDomain, signal }
    );

    if (json.errors?.length) {
      console.warn(
        `[ShopifyCatalog] GraphQL errors fetching product ${shopifyProductId}:`,
        json.errors.map((e) => e.message).join(", ")
      );
      return [];
    }

    const product = json.data?.product;
    if (!product) return [];

    const completed = await completeProductMediaPagination(admin, shopDomain, product, signal);
    return mergeProductImagesAndMedia(completed.mediaNodes, completed.imageNodes);
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : "Admin GraphQL fetch error";
    console.warn(
      `[ShopifyCatalog] Admin GraphQL fetch for ${shopifyProductId} skipped/failed:`,
      errMsg
    );
    return [];
  }
}

/**
 * Cursor-paginated Shopify `products` fetcher with nested >50 image/media pagination,
 * per-shop throttle retry, cycle guard, and partial-page preservation.
 */
export async function fetchStoreProductsPaginated(
  admin: AdminGraphQLClient,
  shopDomain: string,
  options: {
    pageSize?: number;
    maxPages?: number;
    maxItems?: number;
    initialCursor?: string | null;
    interPageDelayMs?: number;
    signal?: AbortSignal;
    includeNestedContinuation?: boolean;
  } = {}
): Promise<PaginatedShopifyResult<CatalogProductNode & { resolvedImages: DetectedCatalogImage[] }>> {
  const pageSize = Math.min(50, Math.max(1, options.pageSize ?? 25));

  return paginateShopifyConnection<CatalogProductNode & { resolvedImages: DetectedCatalogImage[] }>({
    initialCursor: options.initialCursor ?? null,
    maxPages: options.maxPages ?? 40,
    maxItems: options.maxItems ?? 1000,
    interPageDelayMs: options.interPageDelayMs ?? 100,
    signal: options.signal,
    fetchPage: async (cursor) => {
      const json = await executeShopifyGraphQLWithRetry<{
        data?: {
          products?: {
            pageInfo?: ShopifyPageInfo;
            nodes?: CatalogProductNode[];
          };
        };
        errors?: Array<{ message: string }>;
      }>(
        () =>
          admin.graphql(
            `#graphql
              query getStoreProductsWithMedia($first: Int!, $after: String) {
                products(first: $first, after: $after) {
                  pageInfo {
                    hasNextPage
                    endCursor
                  }
                  nodes {
                    id
                    title
                    handle
                    status
                    vendor
                    productType
                    images(first: 50) {
                      pageInfo {
                        hasNextPage
                        endCursor
                      }
                      nodes {
                        id
                        url
                        width
                        height
                        altText
                      }
                    }
                    media(first: 50) {
                      pageInfo {
                        hasNextPage
                        endCursor
                      }
                      nodes {
                        id
                        ... on MediaImage {
                          id
                          image {
                            id
                            url
                            width
                            height
                            altText
                          }
                        }
                      }
                    }
                  }
                }
              }
            `,
            {
              variables: {
                first: pageSize,
                after: cursor,
              },
            }
          ),
        { operation: "getStoreProductsWithMedia", shopDomain, signal: options.signal }
      );

      if (json.errors?.length) {
        throw new Error(`Shopify GraphQL error: ${json.errors.map((e) => e.message).join(", ")}`);
      }

      const productsConn = json.data?.products;
      const rawNodes = productsConn?.nodes ?? [];
      const enrichedNodes: Array<CatalogProductNode & { resolvedImages: DetectedCatalogImage[] }> = [];

      for (const prod of rawNodes) {
        if (options.includeNestedContinuation !== false) {
          const completed = await completeProductMediaPagination(
            admin,
            shopDomain,
            prod,
            options.signal
          );
          enrichedNodes.push({
            ...prod,
            resolvedImages: mergeProductImagesAndMedia(completed.mediaNodes, completed.imageNodes),
          });
        } else {
          enrichedNodes.push({
            ...prod,
            resolvedImages: mergeProductImagesAndMedia(
              prod.media?.nodes ?? [],
              prod.images?.nodes ?? []
            ),
          });
        }
      }

      return {
        items: enrichedNodes,
        pageInfo: productsConn?.pageInfo,
      };
    },
  });
}

/**
 * Cursor-paginated Shopify `files` (Content > Files) fetcher shared between SSR dashboard and product sync.
 */
export async function fetchStoreFilesPaginated(
  admin: AdminGraphQLClient,
  shopDomain: string,
  options: {
    pageSize?: number;
    maxPages?: number;
    maxItems?: number;
    initialCursor?: string | null;
    interPageDelayMs?: number;
    signal?: AbortSignal;
    queryFilter?: string;
  } = {}
): Promise<PaginatedShopifyResult<StoreFileNode>> {
  const pageSize = Math.min(100, Math.max(1, options.pageSize ?? 50));

  return paginateShopifyConnection<StoreFileNode>({
    initialCursor: options.initialCursor ?? null,
    maxPages: options.maxPages ?? 20,
    maxItems: options.maxItems ?? 1000,
    interPageDelayMs: options.interPageDelayMs ?? 100,
    signal: options.signal,
    fetchPage: async (cursor) => {
      const json = await executeShopifyGraphQLWithRetry<{
        data?: {
          files?: {
            pageInfo?: ShopifyPageInfo;
            edges?: Array<{ node?: StoreFileNode | null }>;
          };
        };
        errors?: Array<{ message: string }>;
      }>(
        () =>
          admin.graphql(
            `#graphql
              query getStoreFilesPaginated($first: Int!, $after: String, $query: String) {
                files(first: $first, after: $after, query: $query, sortKey: CREATED_AT, reverse: true) {
                  pageInfo {
                    hasNextPage
                    endCursor
                  }
                  edges {
                    node {
                      id
                      createdAt
                      alt
                      fileStatus
                      ... on MediaImage {
                        image {
                          url
                          width
                          height
                        }
                        originalSource {
                          fileSize
                        }
                      }
                    }
                  }
                }
              }
            `,
            {
              variables: {
                first: pageSize,
                after: cursor,
                query: options.queryFilter ?? "media_type:IMAGE",
              },
            }
          ),
        { operation: "getStoreFilesPaginated", shopDomain, signal: options.signal }
      );

      if (json.errors?.length) {
        throw new Error(`Shopify Files GraphQL error: ${json.errors.map((e) => e.message).join(", ")}`);
      }

      const filesConn = json.data?.files;
      const items = (filesConn?.edges ?? [])
        .map((edge) => edge?.node)
        .filter((node): node is StoreFileNode => Boolean(node?.id));

      return {
        items,
        pageInfo: filesConn?.pageInfo,
      };
    },
  });
}
