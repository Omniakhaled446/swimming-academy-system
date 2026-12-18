/**
 * Date helpers that work on plain `YYYY-MM-DD` / `HH:mm` strings so results
 * never depend on the user's timezone.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const { y, m, d } = parseISODate(value);
  const date = new Date(Date.UTC(y, m - 1, d));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
  );
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Only call from event handlers / client snapshots, never during render. */
export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, days: number): string {
  const { y, m, d } = parseISODate(iso);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function diffDays(from: string, to: string): number {
  const a = parseISODate(from);
  const b = parseISODate(to);
  return Math.round(
    (Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86_400_000
  );
}

export function weekdayIndex(iso: string): number {
  const { y, m, d } = parseISODate(iso);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7);
}

export function isValidMonthKey(key: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(key);
}

export function monthRange(key: string): { start: string; end: string } {
  const [y, m] = key.split("-").map(Number);
  const next = m === 12 ? `${y + 1}-01-01` : `${y}-${pad(m + 1)}-01`;
  return { start: `${key}-01`, end: addDays(next, -1) };
}

/* ---------- timestamps & times ---------- */

export const datePart = (timestamp: string) => timestamp.slice(0, 10);
export const timePart = (timestamp: string) => timestamp.slice(11, 16);
export const makeTimestamp = (date: string, time: string) => `${date}T${time}:00`;

export function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function minutesOf(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Hours between two same-day timestamps, rounded to 2 decimals. */
export function durationHours(startsAt: string, endsAt: string): number {
  const minutes = minutesOf(timePart(endsAt)) - minutesOf(timePart(startsAt));
  return Math.round((minutes / 60) * 100) / 100;
}

/** Half-open overlap check for `HH:mm` strings. */
export function timesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** Local timestamp `YYYY-MM-DDTHH:mm:ss`. Only call from event handlers. */
export function nowTimestamp(): string {
  const now = new Date();
  return `${toISODate(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
