import prisma from "../db.server";
import { canUseFormat, canUseAutomaticOptimization } from "./billing.server";

export interface OptimizationSettings {
  outputFormat: "webp" | "avif" | "original";
  quality: number;
  skipLargerFiles: boolean;
  preserveDimensions: boolean;
  autoOptimize: boolean;
}

export const DEFAULT_STORE_SETTINGS: OptimizationSettings = {
  outputFormat: "webp",
  quality: 80,
  skipLargerFiles: true,
  preserveDimensions: true,
  autoOptimize: false,
};

/**
 * Validates and sanitizes settings from client input.
 */
export function validateSettings(input: Record<string, unknown> | null | undefined): OptimizationSettings {
  const allowedFormats = ["webp", "avif", "original"];
  const rawFormat = String(input?.outputFormat || input?.format || "webp").toLowerCase();
  const outputFormat: "webp" | "avif" | "original" = allowedFormats.includes(rawFormat)
    ? (rawFormat as "webp" | "avif" | "original")
    : "webp";

  const rawQuality = Number(input?.quality);
  const quality = !isNaN(rawQuality) && rawQuality >= 1 && rawQuality <= 100
    ? Math.round(rawQuality)
    : 80;

  const skipLargerFiles = input?.skipLargerFiles !== undefined
    ? Boolean(input.skipLargerFiles)
    : true;

  const preserveDimensions = input?.preserveDimensions !== undefined
    ? Boolean(input.preserveDimensions)
    : true;

  const autoOptimize = input?.autoOptimize !== undefined
    ? Boolean(input.autoOptimize)
    : false;

  return {
    outputFormat,
    quality,
    skipLargerFiles,
    preserveDimensions,
    autoOptimize,
  };
}

/**
 * Retrieves persisted settings for a specific Shopify store.
 */
export async function getStoreSettings(shopDomain: string): Promise<OptimizationSettings> {
  if (!shopDomain) return DEFAULT_STORE_SETTINGS;

  try {
    const shopRecord = await prisma.shop.findUnique({
      where: { shopifyDomain: shopDomain },
      include: { settings: true },
    });

    if (!shopRecord || !shopRecord.settings) {
      return DEFAULT_STORE_SETTINGS;
    }

    const s = shopRecord.settings;
    let outputFormat: "webp" | "avif" | "original" = "webp";
    if (s.enableAvif) {
      outputFormat = "avif";
    } else if (!s.enableWebP) {
      outputFormat = "original";
    }

    return {
      outputFormat,
      quality: s.compressionQuality || 80,
      skipLargerFiles: true, // Safety rule is always enforced
      preserveDimensions: !s.enableResize,
      autoOptimize: Boolean(s.autoOptimize),
    };
  } catch (error) {
    console.error(`[Settings] Error loading settings for ${shopDomain}:`, error);
    return DEFAULT_STORE_SETTINGS;
  }
}

/**
 * Persists store settings for a specific Shopify store.
 */
export async function saveStoreSettings(
  shopDomain: string,
  input: Record<string, unknown>
): Promise<{ success: boolean; settings: OptimizationSettings; error?: string }> {
  if (!shopDomain) {
    return { success: false, settings: DEFAULT_STORE_SETTINGS, error: "Missing shop domain." };
  }

  const validated = validateSettings(input);

  // Enforce plan restrictions server-side
  if (validated.outputFormat === "avif") {
    const isAvifAllowed = await canUseFormat(shopDomain, "avif");
    if (!isAvifAllowed) {
      return {
        success: false,
        settings: validated,
        error: "AVIF compression is available on Pro and Growth plans. Please upgrade your plan to enable AVIF format.",
      };
    }
  }

  if (validated.autoOptimize) {
    const isAutoAllowed = await canUseAutomaticOptimization(shopDomain);
    if (!isAutoAllowed) {
      return {
        success: false,
        settings: validated,
        error: "Automatic optimization is available on Pro and Growth plans. Please upgrade your plan to enable automatic optimization.",
      };
    }
  }

  try {
    const shopRecord = await prisma.shop.upsert({
      where: { shopifyDomain: shopDomain },
      create: { shopifyDomain: shopDomain },
      update: {},
    });

    await prisma.shopSettings.upsert({
      where: { shopId: shopRecord.id },
      create: {
        shopId: shopRecord.id,
        autoOptimize: validated.autoOptimize,
        compressionQuality: validated.quality,
        enableWebP: validated.outputFormat === "webp",
        enableAvif: validated.outputFormat === "avif",
        enableResize: !validated.preserveDimensions,
      },
      update: {
        autoOptimize: validated.autoOptimize,
        compressionQuality: validated.quality,
        enableWebP: validated.outputFormat === "webp",
        enableAvif: validated.outputFormat === "avif",
        enableResize: !validated.preserveDimensions,
      },
    });

    console.log(`[Settings] Successfully saved settings for ${shopDomain}:`, validated);
    return { success: true, settings: validated };
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Unable to save settings to database.";
    console.error(`[Settings] Failed to save settings for ${shopDomain}:`, errMsg);
    return {
      success: false,
      settings: validated,
      error: errMsg,
    };
  }
}
