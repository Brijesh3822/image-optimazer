export interface ImageSeoAnalysis {
  score: number; // 0 to 100
  status: "Excellent" | "Good" | "Needs Attention" | "Poor";
  statusColor: string;
  statusBg: string;
  issues: string[];
  positives: string[];
  recommendations: string[];
  altLength: number;
  altQualityStatus: "Optimal" | "Short" | "Lengthy" | "Missing";
  filenameQuality: "Descriptive" | "Generic / Unoptimized";
  breakdown: {
    altTextExistsScore: number;
    altTextQualityScore: number;
    filenameScore: number;
    dimensionsScore: number;
    optimizationScore: number;
    formatScore: number;
  };
}

export interface SeoImageInput {
  name?: string | null;
  alt?: string | null;
  url?: string | null;
  fileSize?: number | null;
  width?: number | null;
  height?: number | null;
  isOptimized?: boolean;
  format?: string | null;
}

/**
 * Checks if a filename is generic or numeric (e.g. IMG_1234, 123456, screenshot)
 */
function isGenericFileName(name: string): boolean {
  const base = name.split(".")[0].toLowerCase().trim();
  if (/^(img|dsc|photo|image|screenshot|scan|picture|file|untitled)[\-_0-9]*$/i.test(base)) {
    return true;
  }
  if (/^[0-9\-_]+$/.test(base)) {
    return true;
  }
  return false;
}

/**
 * Deterministic SEO Score Calculation (Part 7 Spec)
 * Factors:
 * - Alt text exists: +40
 * - Alt text quality (25-125 chars): +20
 * - Filename quality (descriptive): +10
 * - Image dimensions available: +10
 * - Optimized image: +10
 * - Supported web format (WebP/AVIF/JPEG/PNG): +10
 * Maximum: 100
 */
export function calculateImageSeoScore(input: SeoImageInput): ImageSeoAnalysis {
  const issues: string[] = [];
  const positives: string[] = [];
  const recommendations: string[] = [];

  let altTextExistsScore = 0;
  let altTextQualityScore = 0;
  let filenameScore = 0;
  let dimensionsScore = 0;
  let optimizationScore = 0;
  let formatScore = 0;

  const alt = (input.alt || "").trim();
  const name = (input.name || "").trim();
  const format = (input.format || "").toLowerCase();
  const hasDimensions = Boolean(input.width && input.height && input.width > 0 && input.height > 0);
  const isOptimized = Boolean(input.isOptimized);

  const altLength = alt.length;
  let altQualityStatus: "Optimal" | "Short" | "Lengthy" | "Missing" = "Missing";

  // 1. Alt text exists (+40)
  if (!alt) {
    issues.push("Missing alt text");
    recommendations.push("Add descriptive alt text to improve accessibility and Google Image search ranking.");
  } else {
    altTextExistsScore = 40;
    positives.push("Alt text exists");

    // 2. Alt text quality (+20)
    if (altLength >= 25 && altLength <= 125) {
      altTextQualityScore = 20;
      altQualityStatus = "Optimal";
      positives.push("Optimal alt text length (25–125 characters)");
    } else if (altLength < 25) {
      altTextQualityScore = 10;
      altQualityStatus = "Short";
      issues.push("Alt text is short (< 25 characters)");
      recommendations.push("Expand alt text to describe product colors, materials, or context.");
    } else if (altLength > 150) {
      altTextQualityScore = 10;
      altQualityStatus = "Lengthy";
      issues.push("Alt text is lengthy (> 150 characters)");
      recommendations.push("Keep alt text concise and focused on key product attributes.");
    } else {
      altTextQualityScore = 15;
      altQualityStatus = "Optimal";
      positives.push("Good descriptive alt text");
    }
  }

  // 3. Filename quality (+10)
  const isGeneric = !name || isGenericFileName(name);
  const filenameQuality = isGeneric ? "Generic / Unoptimized" : "Descriptive";
  if (isGeneric) {
    filenameScore = 0;
    issues.push("Filename is generic or unoptimized (e.g. IMG_1234)");
    recommendations.push("Use clean, hyphenated keywords in filenames (e.g. organic-cotton-shirt.webp).");
  } else {
    filenameScore = 10;
    positives.push("Descriptive filename");
  }

  // 4. Image dimensions available (+10)
  if (hasDimensions) {
    dimensionsScore = 10;
    positives.push(`Explicit dimensions (${input.width} × ${input.height})`);
  } else {
    dimensionsScore = 0;
    issues.push("Missing image dimensions");
    recommendations.push("Ensure dimensions are defined to prevent Cumulative Layout Shift (CLS).");
  }

  // 5. Optimized image (+10)
  if (isOptimized) {
    optimizationScore = 10;
    positives.push("Image is compressed and optimized");
  } else {
    optimizationScore = 0;
    issues.push("Image has not been optimized");
    recommendations.push("Optimize this image to reduce load time and improve Google Core Web Vitals.");
  }

  // 6. Supported web format (+10)
  if (
    format.includes("webp") ||
    format.includes("avif") ||
    name.endsWith(".webp") ||
    name.endsWith(".avif")
  ) {
    formatScore = 10;
    positives.push("Modern next-gen format (WebP/AVIF)");
  } else if (
    format.includes("jpeg") ||
    format.includes("jpg") ||
    format.includes("png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".png")
  ) {
    formatScore = 7;
    positives.push("Standard web format (JPEG/PNG)");
    recommendations.push("Convert to WebP or AVIF for 30–50% smaller file sizes.");
  } else {
    formatScore = 3;
    issues.push("Uncommon or legacy image format");
  }

  const rawScore =
    altTextExistsScore +
    altTextQualityScore +
    filenameScore +
    dimensionsScore +
    optimizationScore +
    formatScore;

  const score = Math.max(0, Math.min(100, rawScore));

  // Status tiers: 90-100: Excellent, 70-89: Good, 40-69: Needs Attention, 0-39: Poor
  let status: "Excellent" | "Good" | "Needs Attention" | "Poor";
  let statusColor: string;
  let statusBg: string;

  if (score >= 90) {
    status = "Excellent";
    statusColor = "#047857";
    statusBg = "#ecfdf5";
  } else if (score >= 70) {
    status = "Good";
    statusColor = "#059669";
    statusBg = "#ecfdf5";
  } else if (score >= 40) {
    status = "Needs Attention";
    statusColor = "#d97706";
    statusBg = "#fffbeb";
  } else {
    status = "Poor";
    statusColor = "#dc2626";
    statusBg = "#fef2f2";
  }

  return {
    score,
    status,
    statusColor,
    statusBg,
    issues,
    positives,
    recommendations,
    altLength,
    altQualityStatus,
    filenameQuality,
    breakdown: {
      altTextExistsScore,
      altTextQualityScore,
      filenameScore,
      dimensionsScore,
      optimizationScore,
      formatScore,
    },
  };
}

// Backward-compatible alias
export const analyzeImageSeo = calculateImageSeoScore;
