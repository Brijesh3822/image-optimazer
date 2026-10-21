/**
 * Consistent file size formatter utility across all components.
 * Examples:
 *   0 -> 0 B
 *   500 -> 500 B
 *   1024 -> 1.00 KB
 *   9288 -> 9.07 KB
 *   1488979 -> 1.42 MB
 */
export function formatBytes(bytes?: number | null): string {
  if (bytes === undefined || bytes === null || isNaN(bytes) || bytes < 0) {
    return "0 B";
  }
  if (bytes === 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) {
    const kb = bytes / 1024;
    return `${Number(kb.toFixed(2))} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${Number(mb.toFixed(2))} MB`;
  }
  const gb = bytes / (1024 * 1024 * 1024);
  return `${Number(gb.toFixed(2))} GB`;
}

/**
 * Format compression or savings percentage cleanly.
 */
export function formatPercentage(percent?: number | null): string {
  if (percent === undefined || percent === null || isNaN(percent)) {
    return "0%";
  }
  return `${Number(percent.toFixed(1))}%`;
}

/**
 * Short date format for charts and tables (e.g., "Sep 14, 09:30")
 */
export function formatDateShort(dateInput?: string | Date | null): string {
  if (!dateInput) return "Unavailable";
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "Unavailable";
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Unavailable";
  }
}

/**
 * Format date consistently
 */
export function formatDate(dateInput?: string | Date | null): string {
  if (!dateInput) return "Unavailable";
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "Unavailable";
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Unavailable";
  }
}
