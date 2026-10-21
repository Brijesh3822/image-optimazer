export type PlanTierType = "FREE" | "PRO" | "GROWTH";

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
  status: string;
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
 * Returns the centralized plan configuration for a given plan tier.
 */
export function getPlanConfig(planId: string = "FREE"): PlanConfig {
  const normalized = planId.toUpperCase() as PlanTierType;
  return PLAN_CONFIGS[normalized] || PLAN_CONFIGS.FREE;
}

/**
 * Returns all active plan configurations for display in the billing UI.
 */
export function getAllPlanConfigs(): PlanConfig[] {
  return [PLAN_CONFIGS.FREE, PLAN_CONFIGS.PRO, PLAN_CONFIGS.GROWTH];
}
