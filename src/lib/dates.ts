/** Business timezone — used for server-side "today" so validation is consistent. */
export const BUSINESS_TIME_ZONE = "Asia/Kolkata";

function formatParts(date: Date, timeZone?: string): string {
  // "en-CA" yields YYYY-MM-DD.
  return date.toLocaleDateString("en-CA", timeZone ? { timeZone } : undefined);
}

/** Today's date as YYYY-MM-DD in the visitor's local timezone (browser use). */
export function getLocalTodayString(): string {
  return formatParts(new Date());
}

/** Today's date as YYYY-MM-DD in the business timezone (server validation). */
export function getBusinessTodayString(): string {
  return formatParts(new Date(), BUSINESS_TIME_ZONE);
}

/** True when `value` (YYYY-MM-DD) is earlier than `today` (YYYY-MM-DD). */
export function isPastDate(value: string, today: string): boolean {
  return Boolean(value) && value < today;
}
