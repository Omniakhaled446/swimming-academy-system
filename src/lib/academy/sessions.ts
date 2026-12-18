// Mock data layer for training sessions and enrollments.
// It follows docs/Data-model.md: a training session is ONE dated class and a
// session enrollment links a swimmer to it. The weekly slots in GROUPS are only the
// template the sessions are generated from. When the database is ready, only this file
// changes (it will read from Supabase); the pages keep calling the same functions.

import type { SessionEnrollment, TrainingSession } from "@/types";
import { GROUPS, VALID_DAYS, addDays, parseISO, timeLabel, toISO } from "@/components/swimmer/swimmerData";
import type { Group, Lang, Subscription as PortalSubscription } from "@/components/swimmer/swimmerData";

// TEMPORARY: the Admin will decide these. Change them here only.
export const TEMP_CAPACITY = 10;
export const TEMP_COACH_ID = "temp-coach";

const MOCK_CREATED = "2026-01-01T00:00:00.000Z";

// A training session plus mock-only fields: the weekly slot (GROUPS id) it was
// generated from and its location. They are not database columns.
export type MockSession = TrainingSession & { slotId: number; location: string };

// "08:00 AM" -> { hour: 8, minute: 0 }, "01:00 PM" -> { hour: 13, minute: 0 }
function to24h(label: string) {
  const [time, period] = label.split(" ");
  const [h, m] = time.split(":").map(Number);
  return { hour: (h % 12) + (period === "PM" ? 12 : 0), minute: m };
}

function makeSession(group: Group, date: Date): MockSession {
  const s = to24h(group.start);
  const e = to24h(group.end);
  const y = date.getFullYear();
  const mo = date.getMonth();
  const d = date.getDate();
  return {
    // same id format the portal already uses ("2026-12-19-1"), so saved replies and attendance still match
    id: `${toISO(date)}-${group.id}`,
    slotId: group.id,
    coachId: TEMP_COACH_ID,
    title: `${group.location} | ${group.dayLabel} ${group.start}`,
    startsAt: new Date(y, mo, d, s.hour, s.minute).toISOString(),
    endsAt: new Date(y, mo, d, e.hour, e.minute).toISOString(),
    capacity: TEMP_CAPACITY,
    status: "scheduled",
    location: group.location,
    createdAt: MOCK_CREATED,
  };
}

const byStart = (a: MockSession, b: MockSession) => a.startsAt.localeCompare(b.startsAt);

// Sessions of ONE weekly slot, one per week, from the first matching day on/after fromISO
export function generateSlotSessions(group: Group, fromISO: string, weeks: number): MockSession[] {
  const from = parseISO(fromISO);
  const first = addDays(from, (group.weekday - from.getDay() + 7) % 7);
  return Array.from({ length: weeks }, (_, w) => makeSession(group, addDays(first, w * 7)));
}

// Every slot's sessions for the next `weeks` weeks, sorted by time
export function generateSessions(fromISO: string, weeks = 10): MockSession[] {
  return GROUPS.flatMap((g) => generateSlotSessions(g, fromISO, weeks)).sort(byStart);
}

// The sessions a subscription gets: the package size, spread over the chosen groups each week
export function sessionsForSubscription(sub: PortalSubscription): MockSession[] {
  const all = sub.groupIds.flatMap((id) => {
    const group = GROUPS.find((g) => g.id === id);
    return group ? generateSlotSessions(group, sub.firstSession, sub.packageSessions) : [];
  });
  return all.sort(byStart).slice(0, sub.packageSessions);
}

// One enrollment (booking) per session of the subscription
export function enrollmentsFor(sub: PortalSubscription, swimmerId: string, subscriptionId: string): SessionEnrollment[] {
  const now = new Date().toISOString();
  return sessionsForSubscription(sub).map((session) => ({
    id: `enr-${session.id}`,
    trainingSessionId: session.id,
    swimmerId,
    subscriptionId,
    isMakeup: false,
    status: "booked",
    createdAt: now,
  }));
}

// Free places = capacity minus enrollments that are not cancelled
export function spotsLeft(session: TrainingSession, enrollments: SessionEnrollment[]): number {
  const taken = enrollments.filter((e) => e.trainingSessionId === session.id && e.status !== "cancelled").length;
  return Math.max(session.capacity - taken, 0);
}

// Local calendar day of the session (midnight), to compare with "today"
export function sessionDate(session: TrainingSession): Date {
  const d = new Date(session.startsAt);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// "08:00 AM - 09:00 AM" (or "08:00 ص - 09:00 ص" when the language is Arabic)
export function fmtTimeRange(session: TrainingSession, lang: Lang = "en"): string {
  const f = (iso: string) =>
    timeLabel(new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }), lang);
  return `${f(session.startsAt)} - ${f(session.endsAt)}`;
}

// The later of: 5 weeks from the first session, or the last session
export function validUntil(sub: PortalSubscription): Date {
  const list = sessionsForSubscription(sub);
  if (!list.length) return parseISO(sub.firstSession);
  const first = sessionDate(list[0]);
  const last = sessionDate(list[list.length - 1]);
  const fiveWeeks = addDays(first, VALID_DAYS);
  return last > fiveWeeks ? last : fiveWeeks;
}