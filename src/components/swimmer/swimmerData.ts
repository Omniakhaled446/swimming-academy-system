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

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FULL_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const fmtDate = (d: Date) => `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const fmtShort = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const fmtLong = (d: Date) => `${FULL_DAYS[d.getDay()]} | ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const groupLabel = (g: Group) => `${g.location} | ${g.dayLabel} ${g.start}`;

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

// First day on/after the picked date that matches the group's weekday
function nextWeekday(iso: string, weekday: number) {
  const d = parseISO(iso);
  return addDays(d, (weekday - d.getDay() + 7) % 7);
}

export function getGroups(sub: Subscription) {
  return sub.groupIds.map((id) => GROUPS.find((g) => g.id === id)).filter(Boolean) as Group[];
}

// Exactly as many sessions as the package, spread over the chosen groups each week
export function buildSessions(sub: Subscription) {
  const groups = getGroups(sub);
  const all: { id: string; date: Date; group: Group }[] = [];
  for (let week = 0; week < sub.packageSessions; week++) {
    for (const group of groups) {
      const date = addDays(nextWeekday(sub.firstSession, group.weekday), week * 7);
      all.push({ id: `${toISO(date)}-${group.id}`, date, group });
    }
  }
  all.sort((a, b) => a.date.getTime() - b.date.getTime());
  const picked = all.slice(0, sub.packageSessions);
  return picked.map((s, i) => ({ ...s, isLast: i === picked.length - 1 }));
}

// The later of: 5 weeks from the first session, or the last session
export function validUntil(sub: Subscription) {
  const list = buildSessions(sub);
  if (!list.length) return parseISO(sub.firstSession);
  const first = list[0].date;
  const last = list[list.length - 1].date;
  const fiveWeeks = addDays(first, VALID_DAYS);
  return last > fiveWeeks ? last : fiveWeeks;
}