/**
 * Business rules (docs/Data-model.md §5 and project documentation §3).
 * Pure functions only: they take the academy state and return derived
 * values or a rule error. Nothing here touches React or storage.
 */
import {
  addDays,
  datePart,
  durationHours,
  diffDays,
  monthKey,
  round2,
  timePart,
  timesOverlap,
} from "@/lib/dates";
import type {
  AcademyState,
  AttendanceStatus,
  SessionEnrollment,
  Subscription,
  SubscriptionStatus,
  TrainingSession,
} from "@/types";

/** A subscription lasts 5 weeks. */
export const SUBSCRIPTION_DURATION_DAYS = 35;
/** … and includes 8 session entitlements in total (2 a week; not per calendar month). */
export const SUBSCRIPTION_TOTAL_SESSIONS = 8;

/**
 * End-date convention (still to be confirmed by the team, see
 * Data-model.md §6): endDate = startDate + 35 days, and the subscription is
 * usable through endDate inclusive. Change it here and nowhere else.
 */
export function computeEndDate(startDate: string): string {
  return addDays(startDate, SUBSCRIPTION_DURATION_DAYS);
}

export type RuleError =
  | "notFound"
  | "swimmerInactive"
  | "coachInactive"
  | "noActiveSubscription"
  | "outsideSubscription"
  | "noSessionsLeft"
  | "alreadyEnrolled"
  | "sessionFull"
  | "sessionNotScheduled"
  | "pastSession"
  | "coachConflict"
  | "swimmerConflict"
  | "futureAttendance"
  | "makeupExists"
  | "makeupNotAllowed"
  | "notMissed"
  | "hasAttendance"
  | "coachHasUpcoming"
  | "overlappingSubscription"
  | "enrollmentCancelled"
  | "makeupBlocksAttendance"
  | "noHoursToPay"
  | "alreadyPaid"
  | "futureDate"
  | "invalidTime"
  | "subscriptionEnded";

export type RuleErrorKey = `err.${RuleError}`;
export const errorKey = (error: RuleError): RuleErrorKey => `err.${error}`;

/* ------------------------------------------------------------------ */
/* Subscription entitlements                                           */
/* ------------------------------------------------------------------ */

export type SlotState = "used" | "booked" | "makeup_booked" | "missed";

export interface Slot {
  original: SessionEnrollment;
  state: SlotState;
  makeup?: SessionEnrollment;
}

export interface SubscriptionUsage {
  total: number;
  /** Entitlements already consumed (attended, or made up). */
  used: number;
  /** Entitlements reserved for an upcoming session or makeup. */
  booked: number;
  /** Missed sessions that can still be made up while the subscription is active. */
  missed: number;
  /** total - used. Never stored: always derived from enrollments. */
  remaining: number;
  /** Entitlements not yet linked to any session (can book new originals). */
  bookable: number;
  slots: Slot[];
}

const isActiveMakeup = (enrollment: SessionEnrollment) =>
  enrollment.isMakeup &&
  (enrollment.status === "makeup_booked" ||
    enrollment.status === "makeup_completed");

export function getSubscriptionUsage(
  state: Pick<AcademyState, "enrollments">,
  subscription: Subscription
): SubscriptionUsage {
  const own = state.enrollments.filter(
    (enrollment) =>
      enrollment.subscriptionId === subscription.id &&
      enrollment.status !== "cancelled"
  );
  const originals = own.filter((enrollment) => !enrollment.isMakeup);
  const makeups = own.filter(isActiveMakeup);

  const slots: Slot[] = originals.map((original) => {
    if (original.status === "attended") return { original, state: "used" };
    if (original.status === "booked") return { original, state: "booked" };

    // The original was missed: a makeup replaces it (never adds an entitlement).
    const makeup = makeups.find((m) => m.originalEnrollmentId === original.id);
    if (!makeup) return { original, state: "missed" };
    return {
      original,
      makeup,
      state: makeup.status === "makeup_completed" ? "used" : "makeup_booked",
    };
  });

  const count = (state: SlotState) =>
    slots.filter((slot) => slot.state === state).length;
  const used = count("used");

  return {
    total: subscription.totalSessions,
    used,
    booked: count("booked") + count("makeup_booked"),
    missed: count("missed"),
    remaining: Math.max(0, subscription.totalSessions - used),
    bookable: Math.max(0, subscription.totalSessions - originals.length),
    slots,
  };
}

export function getEffectiveStatus(
  state: Pick<AcademyState, "enrollments">,
  subscription: Subscription,
  today: string
): SubscriptionStatus {
  if (subscription.status === "cancelled") return "cancelled";
  const usage = getSubscriptionUsage(state, subscription);
  if (usage.used >= subscription.totalSessions) return "completed";
  if (today > subscription.endDate) return "expired";
  return "active";
}

export function daysLeft(subscription: Subscription, today: string): number {
  return Math.max(0, diffDays(today, subscription.endDate));
}

export function isExpiringSoon(
  state: Pick<AcademyState, "enrollments">,
  subscription: Subscription,
  today: string,
  withinDays: number
): boolean {
  return (
    getEffectiveStatus(state, subscription, today) === "active" &&
    daysLeft(subscription, today) <= withinDays
  );
}

/** The swimmer's subscription that can currently take bookings, if any. */
export function findOpenSubscriptions(
  state: AcademyState,
  swimmerId: string,
  today: string
): Subscription[] {
  return state.subscriptions.filter(
    (subscription) =>
      subscription.swimmerId === swimmerId &&
      getEffectiveStatus(state, subscription, today) === "active"
  );
}

/* ------------------------------------------------------------------ */
/* Sessions                                                            */
/* ------------------------------------------------------------------ */

export const liveEnrollments = (
  state: Pick<AcademyState, "enrollments">,
  sessionId: string
) =>
  state.enrollments.filter(
    (enrollment) =>
      enrollment.trainingSessionId === sessionId &&
      enrollment.status !== "cancelled"
  );

export interface SessionInput {
  coachId: string;
  date: string;
  start: string;
  end: string;
  capacity: number;
}

/** Coach overlap rule (documentation §3.4). */
export function checkSessionSlot(
  state: AcademyState,
  input: SessionInput,
  today: string,
  excludeSessionId?: string
): RuleError | null {
  const coach = state.coaches.find((item) => item.id === input.coachId);
  if (!coach) return "notFound";
  if (!coach.isActive) return "coachInactive";
  if (input.date < today) return "pastSession";

  const clash = state.trainingSessions.some(
    (session) =>
      session.id !== excludeSessionId &&
      session.coachId === input.coachId &&
      session.status !== "cancelled" &&
      datePart(session.startsAt) === input.date &&
      timesOverlap(
        input.start,
        input.end,
        timePart(session.startsAt),
        timePart(session.endsAt)
      )
  );
  return clash ? "coachConflict" : null;
}

function swimmerHasClash(
  state: AcademyState,
  swimmerId: string,
  session: TrainingSession
): boolean {
  return state.enrollments.some((enrollment) => {
    if (enrollment.swimmerId !== swimmerId) return false;
    if (enrollment.status === "cancelled") return false;
    const other = state.trainingSessions.find(
      (item) => item.id === enrollment.trainingSessionId
    );
    if (!other || other.id === session.id || other.status === "cancelled") {
      return false;
    }
    return (
      datePart(other.startsAt) === datePart(session.startsAt) &&
      timesOverlap(
        timePart(session.startsAt),
        timePart(session.endsAt),
        timePart(other.startsAt),
        timePart(other.endsAt)
      )
    );
  });
}

function commonBookingChecks(
  state: AcademyState,
  session: TrainingSession,
  swimmerId: string,
  today: string
): RuleError | null {
  const swimmer = state.swimmers.find((item) => item.id === swimmerId);
  if (!swimmer) return "notFound";
  if (!swimmer.isActive) return "swimmerInactive";
  if (session.status !== "scheduled") return "sessionNotScheduled";
  if (datePart(session.startsAt) < today) return "pastSession";
  if (liveEnrollments(state, session.id).some((e) => e.swimmerId === swimmerId)) {
    return "alreadyEnrolled";
  }
  if (liveEnrollments(state, session.id).length >= session.capacity) {
    return "sessionFull";
  }
  if (swimmerHasClash(state, swimmerId, session)) return "swimmerConflict";
  return null;
}

export type EnrollCheck =
  | { error: RuleError }
  | { subscription: Subscription };

/** Book a swimmer into a session using one of their active entitlements. */
export function checkEnroll(
  state: AcademyState,
  sessionId: string,
  swimmerId: string,
  today: string
): EnrollCheck {
  const session = state.trainingSessions.find((item) => item.id === sessionId);
  if (!session) return { error: "notFound" };

  const common = commonBookingChecks(state, session, swimmerId, today);
  if (common) return { error: common };

  const open = findOpenSubscriptions(state, swimmerId, today);
  if (open.length === 0) return { error: "noActiveSubscription" };

  const date = datePart(session.startsAt);
  const covering = open.filter(
    (subscription) => date >= subscription.startDate && date <= subscription.endDate
  );
  if (covering.length === 0) return { error: "outsideSubscription" };

  const withSlot = covering.find(
    (subscription) => getSubscriptionUsage(state, subscription).bookable > 0
  );
  if (!withSlot) return { error: "noSessionsLeft" };

  return { subscription: withSlot };
}

/** Swimmers that could be added to a session right now. */
export function eligibleSwimmerIds(
  state: AcademyState,
  sessionId: string,
  today: string
): string[] {
  return state.swimmers
    .filter((swimmer) => {
      const result = checkEnroll(state, sessionId, swimmer.id, today);
      return "subscription" in result;
    })
    .map((swimmer) => swimmer.id);
}

/* ------------------------------------------------------------------ */
/* Makeups                                                             */
/* ------------------------------------------------------------------ */

export interface MissedSession {
  enrollment: SessionEnrollment;
  subscription: Subscription;
  session: TrainingSession;
  missedDate: string;
  daysLeft: number;
}

/** Missed sessions that are still eligible for a makeup. */
export function getMissedSessions(
  state: AcademyState,
  today: string
): MissedSession[] {
  const result: MissedSession[] = [];

  for (const subscription of state.subscriptions) {
    if (getEffectiveStatus(state, subscription, today) !== "active") continue;
    const usage = getSubscriptionUsage(state, subscription);

    for (const slot of usage.slots) {
      if (slot.state !== "missed") continue;
      const session = state.trainingSessions.find(
        (item) => item.id === slot.original.trainingSessionId
      );
      if (!session) continue;
      result.push({
        enrollment: slot.original,
        subscription,
        session,
        missedDate: datePart(session.startsAt),
        daysLeft: daysLeft(subscription, today),
      });
    }
  }

  return result.sort((a, b) => a.subscription.endDate.localeCompare(b.subscription.endDate));
}

export function checkMakeup(
  state: AcademyState,
  originalEnrollmentId: string,
  sessionId: string,
  today: string
): RuleError | null {
  const original = state.enrollments.find((item) => item.id === originalEnrollmentId);
  const session = state.trainingSessions.find((item) => item.id === sessionId);
  const subscription = original
    ? state.subscriptions.find((item) => item.id === original.subscriptionId)
    : undefined;
  if (!original || !session || !subscription) return "notFound";
  if (original.isMakeup) return "notFound";
  if (original.status !== "absent") return "notMissed";

  // A missed entitlement can only be recovered once.
  const usage = getSubscriptionUsage(state, subscription);
  const slot = usage.slots.find((item) => item.original.id === original.id);
  if (!slot) return "notFound";
  if (slot.state === "makeup_booked" || slot.state === "used") return "makeupExists";
  if (slot.state !== "missed") return "notMissed";

  // No makeup once the subscription is no longer active.
  if (getEffectiveStatus(state, subscription, today) !== "active") {
    return "makeupNotAllowed";
  }
  const date = datePart(session.startsAt);
  if (date < subscription.startDate || date > subscription.endDate) {
    return "makeupNotAllowed";
  }

  return commonBookingChecks(state, session, original.swimmerId, today);
}

/** Sessions where a given missed session can be made up. */
export function makeupSessionOptions(
  state: AcademyState,
  originalEnrollmentId: string,
  today: string
): TrainingSession[] {
  return state.trainingSessions
    .filter((session) => checkMakeup(state, originalEnrollmentId, session.id, today) === null)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/* ------------------------------------------------------------------ */
/* Attendance                                                          */
/* ------------------------------------------------------------------ */

export function checkAttendance(
  state: AcademyState,
  enrollmentId: string,
  status: AttendanceStatus | null,
  today: string
): RuleError | null {
  const enrollment = state.enrollments.find((item) => item.id === enrollmentId);
  if (!enrollment) return "notFound";
  if (enrollment.status === "cancelled") return "enrollmentCancelled";

  const session = state.trainingSessions.find(
    (item) => item.id === enrollment.trainingSessionId
  );
  if (!session) return "notFound";
  if (session.status === "cancelled") return "sessionNotScheduled";
  if (datePart(session.startsAt) > today) return "futureAttendance";

  // An original that already has a live makeup cannot be switched to "attended"
  // (or reset): that would count the same entitlement twice.
  if (!enrollment.isMakeup && status !== "absent" && status !== "excused") {
    const hasLiveMakeup = state.enrollments.some(
      (item) =>
        item.originalEnrollmentId === enrollment.id && isActiveMakeup(item)
    );
    if (hasLiveMakeup) return "makeupBlocksAttendance";
  }
  return null;
}

export function enrollmentStatusFor(
  isMakeup: boolean,
  status: AttendanceStatus | null
): SessionEnrollment["status"] {
  if (status === null) return isMakeup ? "makeup_booked" : "booked";
  if (status === "present") return isMakeup ? "makeup_completed" : "attended";
  return "absent";
}

/* ------------------------------------------------------------------ */
/* Coach payroll                                                       */
/* ------------------------------------------------------------------ */

export interface CoachMonthHours {
  hours: number;
  sessions: TrainingSession[];
}

/**
 * Eligible hours = duration of the coach's sessions that were actually held
 * (status "completed") in the month. Cancelled and still-scheduled sessions
 * are not paid (open question in Data-model.md §6).
 */
export function getCoachMonthHours(
  state: Pick<AcademyState, "trainingSessions">,
  coachId: string,
  month: string
): CoachMonthHours {
  const sessions = state.trainingSessions
    .filter(
      (session) =>
        session.coachId === coachId &&
        session.status === "completed" &&
        monthKey(datePart(session.startsAt)) === month
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const hours = round2(
    sessions.reduce((sum, s) => sum + durationHours(s.startsAt, s.endsAt), 0)
  );
  return { hours, sessions };
}

export const calcEarnings = (hours: number, rate: number) => round2(hours * rate);

/** Latest approved weekly schedule for a coach, if any. */
export function getCoachSchedule(
  state: Pick<AcademyState, "scheduleRequests">,
  coachId: string
) {
  return state.scheduleRequests
    .filter((req) => req.coachId === coachId && req.status === "approved")
    .sort((a, b) => b.submissionDate.localeCompare(a.submissionDate))[0];
}
