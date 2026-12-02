export type PlanTierType = "FREE" | "PRO" | "GROWTH";

export type SubscriptionStatusType =
  | "PENDING"
  | "ACTIVE"
  | "CANCELLED"
  | "EXPIRED"
  | "DECLINED"
  | "FROZEN";

export const SUBSCRIPTION_STATUSES: readonly SubscriptionStatusType[] = [
  "PENDING",
  "ACTIVE",
  "CANCELLED",
  "EXPIRED",
  "DECLINED",
  "FROZEN",
] as const;

export const BILLING_RENEWAL_SYNC_GRACE_MS = 24 * 60 * 60 * 1000;

export const ALLOWED_SUBSCRIPTION_TRANSITIONS: Record<
  SubscriptionStatusType | "NONE",
  readonly SubscriptionStatusType[]
> = {
  NONE: ["PENDING", "ACTIVE"],
  PENDING: ["PENDING", "ACTIVE", "CANCELLED", "DECLINED", "EXPIRED"],
  ACTIVE: ["ACTIVE", "PENDING", "CANCELLED", "EXPIRED", "FROZEN", "DECLINED"],
  CANCELLED: ["CANCELLED", "PENDING", "ACTIVE"],
  EXPIRED: ["EXPIRED", "PENDING", "ACTIVE", "CANCELLED"],
  DECLINED: ["DECLINED", "PENDING", "ACTIVE", "CANCELLED"],
  FROZEN: ["FROZEN", "ACTIVE", "CANCELLED", "EXPIRED"],
};

export interface PlanConfig {
  id: PlanTierType;
  name: string;
  price: number;
  currency: string;
  billingInterval: string;
  monthlyImageLimit: number;
  allowedFormats: Array<"webp" | "avif" | "png" | "jpeg" | "original">;
  automaticOptimization: boolean;
  advancedAnalytics: boolean;
  bulkOptimization: boolean;
  priorityProcessing: boolean;
  maxFileSize: number; // in bytes
  maxDimensions: number; // in pixels (width/height)
  description: string;
  badge?: string;
  features: string[];
}

export interface MonthlyUsageInfo {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  plan: PlanTierType;
  requestedPlan?: PlanTierType | null;
  status: SubscriptionStatusType | string;
  isActivePaidPlan?: boolean;
  isPendingConfirmation?: boolean;
  isApproachingLimit: boolean; // >= 80%
  isNearLimit: boolean;        // >= 90%
  isLimitReached: boolean;     // 100%
  periodStart: Date | string;
  periodEnd: Date | string;
  formattedPeriodStart: string;
  formattedPeriodEnd: string;
}

export interface FeatureGateCheck {
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
  plan: PlanTierType;
  error?: string;
  code?: string;
}

export const PLAN_CONFIGS: Record<PlanTierType, PlanConfig> = {
  FREE: {
    id: "FREE",
    name: "Free",
    price: 0.0,
    currency: "USD",
    billingInterval: "EVERY_30_DAYS",
    monthlyImageLimit: 100,
    allowedFormats: ["webp", "png", "jpeg", "original"],
    automaticOptimization: false,
    advancedAnalytics: false,
    bulkOptimization: true,
    priorityProcessing: false,
    maxFileSize: 15 * 1024 * 1024, // 15 MB
    maxDimensions: 2048,
    description: "Perfect for testing and small Shopify stores starting out.",
    features: [
      "100 optimized images / month",
      "Modern WebP compression",
      "Shopify Files & Media support",
      "Manual & Bulk optimization",
      "Basic SEO & Alt text analysis",
      "Standard processing queue",
    ],
  },
  PRO: {
    id: "PRO",
    name: "Pro",
    price: 9.99,
    currency: "USD",
    billingInterval: "EVERY_30_DAYS",
    monthlyImageLimit: 1000,
    allowedFormats: ["webp", "avif", "png", "jpeg", "original"],
    automaticOptimization: true,
    advancedAnalytics: true,
    bulkOptimization: true,
    priorityProcessing: true,
    maxFileSize: 30 * 1024 * 1024, // 30 MB
    maxDimensions: 4096,
    badge: "Most Popular",
    description: "Designed for growing stores requiring automation and AVIF support.",
    features: [
      "1,000 optimized images / month",
      "Next-Gen AVIF & WebP formats",
      "⚡ Automatic background optimization",
      "Advanced storage & activity analytics",
      "Bulk optimizer with queue retry",
      "High priority processing speed",
    ],
  },
  GROWTH: {
    id: "GROWTH",
    name: "Growth",
    price: 29.99,
    currency: "USD",
    billingInterval: "EVERY_30_DAYS",
    monthlyImageLimit: 5000,
    allowedFormats: ["webp", "avif", "png", "jpeg", "original"],
    automaticOptimization: true,
    advancedAnalytics: true,
    bulkOptimization: true,
    priorityProcessing: true,
    maxFileSize: 50 * 1024 * 1024, // 50 MB
    maxDimensions: 8192,
    badge: "Maximum Power",
    description: "Built for high-volume catalogs and enterprise Shopify merchants.",
    features: [
      "5,000 optimized images / month",
      "Next-Gen AVIF & WebP compression",
      "⚡ Real-time automatic optimization",
      "Dedicated highest priority worker queue",
      "Complete analytics history & reports",
      "Uncapped bulk queueing capacity",
    ],
  },
};

/**
 * Strictly parses a plan identifier into `"FREE" | "PRO" | "GROWTH"`, returning `null`
 * if unknown/invalid so unrecognized strings never grant paid features or silently cancel plans.
 */
export function parsePlanTier(planId: unknown): PlanTierType | null {
  if (typeof planId !== "string") return null;
  const normalized = planId.trim().toUpperCase();
  if (normalized === "FREE" || normalized === "PRO" || normalized === "GROWTH") {
    return normalized;
  }
  return null;
}

/**
 * Normalizes a billing status string against the known `SubscriptionStatusType` enum.
 */
export function normalizeSubscriptionStatus(status: unknown): SubscriptionStatusType | "UNKNOWN" {
  if (typeof status !== "string") return "UNKNOWN";
  const normalized = status.trim().toUpperCase();
  if (normalized === "ACCEPTED") {
    return "PENDING";
  }
  if ((SUBSCRIPTION_STATUSES as readonly string[]).includes(normalized)) {
    return normalized as SubscriptionStatusType;
  }
  return "UNKNOWN";
}

/**
 * Checks whether transitioning from `currentStatus` to `nextStatus` is valid in the billing state machine.
 */
export function isValidSubscriptionTransition(
  currentStatus: SubscriptionStatusType | "NONE" | unknown,
  nextStatus: unknown
): boolean {
  const toNorm = normalizeSubscriptionStatus(nextStatus);
  if (toNorm === "UNKNOWN") return false;
  if (currentStatus === "NONE" || currentStatus === null || currentStatus === undefined) {
    return ALLOWED_SUBSCRIPTION_TRANSITIONS.NONE.includes(toNorm);
  }
  const fromNorm = normalizeSubscriptionStatus(currentStatus);
  if (fromNorm === "UNKNOWN") {
    // Unknown existing state may only transition safely after verification to CANCELLED/EXPIRED/ACTIVE
    return toNorm === "CANCELLED" || toNorm === "EXPIRED" || toNorm === "ACTIVE" || toNorm === "PENDING";
  }
  return ALLOWED_SUBSCRIPTION_TRANSITIONS[fromNorm].includes(toNorm);
}

/**
 * Resolves the authoritative effective plan tier for feature & quota enforcement.
 * Paid entitlements (`PRO` / `GROWTH`) are granted ONLY when:
 * - shop is installed (`installed !== false`),
 * - `subscription.status` is strictly `"ACTIVE"`,
 * - `subscription.plan` is `"PRO"` or `"GROWTH"`, and
 * - any set `currentPeriodEnd` has not lapsed beyond the 24h billing-renewal sync window.
 * Pending, cancelled, expired, declined, frozen, missing, or unknown states enforce `"FREE"`.
 */
export function resolveEffectivePlanTier(
  subscription?: {
    plan?: unknown;
    status?: unknown;
    currentPeriodEnd?: Date | string | null;
  } | null,
  options?: {
    installed?: boolean;
    now?: Date;
  }
): PlanTierType {
  if (options?.installed === false) return "FREE";
  if (!subscription) return "FREE";

  const normStatus = normalizeSubscriptionStatus(subscription.status);
  if (normStatus !== "ACTIVE") {
    return "FREE";
  }

  const parsedPlan = parsePlanTier(subscription.plan);
  if (!parsedPlan || parsedPlan === "FREE") {
    return "FREE";
  }

  if (subscription.currentPeriodEnd) {
    const endMs = new Date(subscription.currentPeriodEnd).getTime();
    const nowMs = (options?.now ?? new Date()).getTime();
    if (Number.isFinite(endMs) && endMs + BILLING_RENEWAL_SYNC_GRACE_MS < nowMs) {
      return "FREE";
    }
  }

  return parsedPlan;
}

/**
 * Returns `true` when the local subscription should be re-verified with Shopify Admin GraphQL
 * (e.g., pending confirmation or paid cycle period boundary passed).
 */
export function needsSubscriptionResync(
  subscription?: {
    plan?: unknown;
    status?: unknown;
    currentPeriodEnd?: Date | string | null;
  } | null,
  now: Date = new Date()
): boolean {
  if (!subscription) return false;
  const status = normalizeSubscriptionStatus(subscription.status);
  if (status === "PENDING" || status === "FROZEN") {
    return true;
  }
  const plan = parsePlanTier(subscription.plan);
  if (status === "ACTIVE" && plan && plan !== "FREE" && subscription.currentPeriodEnd) {
    const endMs = new Date(subscription.currentPeriodEnd).getTime();
    if (Number.isFinite(endMs) && endMs <= now.getTime()) {
      return true;
    }
  }
  return false;
}

/**
 * Returns the centralized plan configuration for a given plan tier.
 */
export function getPlanConfig(planId: string = "FREE"): PlanConfig {
  const parsed = parsePlanTier(planId);
  return parsed ? PLAN_CONFIGS[parsed] : PLAN_CONFIGS.FREE;
}

/**
 * Returns all active plan configurations for display in the billing UI.
 */
export function getAllPlanConfigs(): PlanConfig[] {
  return [PLAN_CONFIGS.FREE, PLAN_CONFIGS.PRO, PLAN_CONFIGS.GROWTH];
}
