export const PACKAGES = [4, 8];
export const VALID_DAYS = 35; // 5 weeks

// weekday: 0 = Sun ... 6 = Sat
export const GROUPS = [
  // Saturday
  { id: 1, location: "Montaza", weekday: 6, dayLabel: "Sat", start: "08:00 AM", end: "09:00 AM" },
  { id: 2, location: "Sidi Gaber Railway Club", weekday: 6, dayLabel: "Sat", start: "10:00 AM", end: "11:00 AM" },
  { id: 3, location: "Green Plaza Club", weekday: 6, dayLabel: "Sat", start: "09:00 PM", end: "10:00 PM" },
  // Monday
  { id: 4, location: "Sidi Gaber Railway Club", weekday: 1, dayLabel: "Mon", start: "10:00 AM", end: "11:00 AM" },
  // Tuesday
  { id: 5, location: "Smouha Youth Center", weekday: 2, dayLabel: "Tue", start: "08:00 PM", end: "09:00 PM" },
  // Wednesday
  { id: 6, location: "Sidi Gaber Railway Club", weekday: 3, dayLabel: "Wed", start: "10:00 AM", end: "11:00 AM" },
  { id: 7, location: "Green Plaza Club", weekday: 3, dayLabel: "Wed", start: "12:00 PM", end: "01:00 PM" },
  // Friday
  { id: 8, location: "Sidi Gaber Railway Club", weekday: 5, dayLabel: "Fri", start: "11:00 AM", end: "12:00 PM" },
  { id: 9, location: "Sidi Gaber Railway Club", weekday: 5, dayLabel: "Fri", start: "12:00 PM", end: "01:00 PM" },
  { id: 10, location: "Smouha Youth Center", weekday: 5, dayLabel: "Fri", start: "02:00 PM", end: "03:00 PM" },
  { id: 11, location: "Green Plaza Club", weekday: 5, dayLabel: "Fri", start: "04:00 PM", end: "05:00 PM" },
  { id: 12, location: "Green Plaza Club", weekday: 5, dayLabel: "Fri", start: "05:00 PM", end: "06:00 PM" },
];
export type Group = (typeof GROUPS)[number];

export type Subscription = {
  packageSessions: number;
  groupIds: number[]; // 1 group for 4 sessions, 2 groups for 8 sessions
  firstSession: string; // yyyy-mm-dd, the date she picked
};

// 4 sessions = 1 session a week, 8 sessions = 2 sessions a week
export const daysPerWeek = (pkg: number) => (pkg >= 8 ? 2 : 1);

// Display language for dates and labels. Stored data (ids, ISO dates, group names) never changes;
// only what the swimmer reads is translated.
export type Lang = "ar" | "en";

const DAYS: Record<Lang, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
};
const FULL_DAYS: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
};
const MONTHS: Record<Lang, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

// Club names as shown to an Arabic reader (the English names stay the stored values)
const LOCATIONS_AR: Record<string, string> = {
  Montaza: "المنتزه",
  "Sidi Gaber Railway Club": "نادي السكة الحديد بسيدي جابر",
  "Green Plaza Club": "نادي جرين بلازا",
  "Smouha Youth Center": "مركز شباب سموحة",
};

export const locationName = (name: string, lang: Lang = "en") =>
  lang === "ar" ? (LOCATIONS_AR[name] ?? name) : name;

// "08:00 AM" -> "08:00 ص" for Arabic
export const timeLabel = (label: string, lang: Lang = "en") =>
  lang === "ar" ? label.replace(/\s*AM\b/i, " ص").replace(/\s*PM\b/i, " م") : label;

export const fmtDate = (d: Date, lang: Lang = "en") =>
  `${DAYS[lang][d.getDay()]} ${d.getDate()} ${MONTHS[lang][d.getMonth()]} ${d.getFullYear()}`;
export const fmtShort = (d: Date, lang: Lang = "en") =>
  `${d.getDate()} ${MONTHS[lang][d.getMonth()]} ${d.getFullYear()}`;
export const fmtLong = (d: Date, lang: Lang = "en") =>
  `${FULL_DAYS[lang][d.getDay()]} | ${d.getDate()} ${MONTHS[lang][d.getMonth()]} ${d.getFullYear()}`;
export const groupDay = (g: Group, lang: Lang = "en") => DAYS[lang][g.weekday];
export const groupLabel = (g: Group, lang: Lang = "en") =>
  `${locationName(g.location, lang)} | ${groupDay(g, lang)} ${timeLabel(g.start, lang)}`;

export function parseISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function toISO(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
export function startOfToday() {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
}

export function getGroups(sub: Subscription) {
  return sub.groupIds.map((id) => GROUPS.find((g) => g.id === id)).filter(Boolean) as Group[];
}