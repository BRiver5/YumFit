import type { Range } from "../api/types";

/**
 * Local calendar date as YYYY-MM-DD. Deliberately NOT toISOString() (which is
 * UTC) — day/week/month boundaries must follow the device's local calendar,
 * not flip at UTC midnight.
 */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Local-time timestamp ("YYYY-MM-DDTHH:mm:ss.mmm", no timezone conversion)
 * so the first 10 characters always match toISODate() for the same instant.
 */
export function localTimestamp(d: Date): string {
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  return (
    `${toISODate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` +
    `.${pad(d.getMilliseconds(), 3)}`
  );
}

/**
 * Parses a "YYYY-MM-DD" string as a local-midnight Date. Deliberately not
 * `new Date(str)` — the date-only ECMA-262 form parses as UTC midnight,
 * which shifts a day in most timezones once you read back local fields.
 */
export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

/**
 * Mirrors backend/app/utils.py range_bounds: returns [startDate, endDate]
 * (inclusive, YYYY-MM-DD) for the given range anchored on refDate.
 * Week is Monday-Sunday, matching Python's date.weekday() (Monday = 0).
 */
export function rangeBounds(range: Range, refDate: Date): { start: string; end: string } {
  if (range === "day") {
    const iso = toISODate(refDate);
    return { start: iso, end: iso };
  }

  if (range === "week") {
    const dow = (refDate.getDay() + 6) % 7; // Monday = 0 .. Sunday = 6
    const start = addDays(refDate, -dow);
    const end = addDays(start, 6);
    return { start: toISODate(start), end: toISODate(end) };
  }

  // month
  const start = new Date(refDate.getFullYear(), refDate.getMonth(), 1);
  const end = new Date(refDate.getFullYear(), refDate.getMonth() + 1, 0);
  return { start: toISODate(start), end: toISODate(end) };
}

export function daysInRange(range: Range, refDate: Date): number {
  if (range === "day") return 1;
  if (range === "week") return 7;
  return new Date(refDate.getFullYear(), refDate.getMonth() + 1, 0).getDate();
}
