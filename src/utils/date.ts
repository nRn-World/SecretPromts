/**
 * Returns the local calendar date as YYYY-MM-DD (never shifted to UTC).
 * Fixes the off-by-one-day bug when saving prompts shortly after local midnight.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Safely formats a stored date string (YYYY-MM-DD or full ISO timestamp)
 * into a clean YYYY-MM-DD string without UTC off-by-one shifts.
 */
export function formatSavedDate(raw?: string): string {
  if (!raw) return getLocalDateString();
  const trimmed = raw.trim();

  // Already a pure calendar date YYYY-MM-DD — return verbatim (never parse as UTC midnight)
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  // Full ISO timestamp with time/timezone — format in user's local timezone
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return getLocalDateString(parsed);
  }

  return trimmed;
}

/**
 * Converts a YYYY-MM-DD or ISO string into a comparable timestamp (local noon for date-only)
 * for accurate chronological sorting without timezone drift.
 */
export function getDateSortValue(raw?: string): number {
  if (!raw) return 0;
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0).getTime();
  }
  const ts = new Date(trimmed).getTime();
  return Number.isNaN(ts) ? 0 : ts;
}
