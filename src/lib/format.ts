import { parseISODate } from "./dates";
import type { Language } from "./i18n";

/** Arabic month/day names but Latin digits, to match IDs and phone numbers. */
const locales: Record<Language, string> = {
  ar: "ar-EG-u-nu-latn",
  en: "en-GB",
};

const localDate = (iso: string) => {
  const { y, m, d } = parseISODate(iso);
  return new Date(y, m - 1, d, 12);
};

export function formatDate(iso: string | undefined, language: Language): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(locales[language], {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(localDate(iso.slice(0, 10)));
}

export function formatLongDate(iso: string, language: Language): string {
  return new Intl.DateTimeFormat(locales[language], {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(localDate(iso.slice(0, 10)));
}

export function formatWeekday(
  iso: string,
  language: Language,
  width: "long" | "short" = "long"
): string {
  return new Intl.DateTimeFormat(locales[language], { weekday: width }).format(
    localDate(iso)
  );
}

/** Weekday name for an index 0 (Sunday) – 6 (Saturday). */
export function weekdayName(
  index: number,
  language: Language,
  width: "long" | "short" = "long"
): string {
  // 2026-11-01 is a Sunday.
  const base = new Date(2026, 10, 1 + index, 12);
  return new Intl.DateTimeFormat(locales[language], { weekday: width }).format(base);
}

export function formatMonth(key: string, language: Language): string {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(locales[language], {
    month: "long",
    year: "numeric",
  }).format(new Date(y, m - 1, 1, 12));
}

export function formatTime(time: string, language: Language): string {
  const [h, m] = time.slice(0, 5).split(":").map(Number);
  return new Intl.DateTimeFormat(locales[language], {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, h, m));
}

export function formatDateTime(timestamp: string, language: Language): string {
  return `${formatDate(timestamp, language)} · ${formatTime(timestamp.slice(11, 16), language)}`;
}

export function formatNumber(value: number, language: Language): string {
  return new Intl.NumberFormat(locales[language], {
    maximumFractionDigits: 2,
  }).format(value);
}
