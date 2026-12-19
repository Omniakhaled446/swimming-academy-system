/**
 * All mutations of the academy data. Each action validates against the
 * business rules first and returns a result instead of throwing, so forms can
 * show a translated message.
 */
import {
  datePart,
  makeTimestamp,
  minutesOf,
  monthRange,
  nowTimestamp,
  todayISO,
} from "@/lib/dates";
import { uuid } from "@/lib/id";
import type {
  AcademySettings,
  AcademyState,
  AttendanceStatus,
  ComplaintStatus,
  Coach,
  NotificationSettings,
  Profile,
  Subscription,
  Swimmer,
} from "@/types";
import {
  SUBSCRIPTION_TOTAL_SESSIONS,
  calcEarnings,
  checkAttendance,
  checkEnroll,
  checkMakeup,
  checkSessionSlot,
  computeEndDate,
  enrollmentStatusFor,
  errorKey,
  findOpenSubscriptions,
  getCoachMonthHours,
  liveEnrollments,
  type RuleError,
  type RuleErrorKey,
} from "./rules";
import { academyStore } from "./store";

export type ActionResult =
  | { ok: true; id?: string }
  | { ok: false; error: RuleErrorKey };

const ok = (id?: string): ActionResult => ({ ok: true, id });
const fail = (error: RuleError): ActionResult => ({ ok: false, error: errorKey(error) });

const state = () => academyStore.getSnapshot();
const commit = (updater: (current: AcademyState) => AcademyState) =>
  academyStore.setState(updater);

const clean = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

/* ------------------------------------------------------------------ */
/* Swimmers                                                            */
/* ------------------------------------------------------------------ */

export interface SwimmerInput {
  fullName: string;
  profileId?: string;
  phone?: string;
  dateOfBirth?: string;
  guardianName?: string;
  guardianPhone?: string;
  level?: string;
  coachId?: string;
  notes?: string;
}

const swimmerFields = (input: SwimmerInput) => ({
  fullName: input.fullName.trim(),
  profileId: clean(input.profileId),
  phone: clean(input.phone),
  dateOfBirth: clean(input.dateOfBirth),
  guardianName: clean(input.guardianName),
  guardianPhone: clean(input.guardianPhone),
  level: clean(input.level),
  coachId: clean(input.coachId),
  notes: clean(input.notes),
});

export function addSwimmer(input: SwimmerInput): ActionResult {
  const now = nowTimestamp();
  const swimmer: Swimmer = {
    id: uuid(),
    ...swimmerFields(input),
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  commit((s) => ({ ...s, swimmers: [swimmer, ...s.swimmers] }));
  return ok(swimmer.id);
}

export function updateSwimmer(id: string, input: SwimmerInput): ActionResult {
  if (!state().swimmers.some((item) => item.id === id)) return fail("notFound");
  commit((s) => ({
    ...s,
    swimmers: s.swimmers.map((item) =>
      item.id === id
        ? { ...item, ...swimmerFields(input), updatedAt: nowTimestamp() }
        : item
    ),
  }));
  return ok(id);
}

export function setSwimmerActive(id: string, isActive: boolean): ActionResult {
  if (!state().swimmers.some((item) => item.id === id)) return fail("notFound");
  commit((s) => ({
    ...s,
    swimmers: s.swimmers.map((item) =>
      item.id === id ? { ...item, isActive, updatedAt: nowTimestamp() } : item
    ),
  }));
  return ok(id);
}

/* ------------------------------------------------------------------ */
/* Coaches                                                             */
/* ------------------------------------------------------------------ */

export interface CoachInput {
  fullName: string;
  phone: string;
  dateOfBirth?: string;
}

export function addCoach(input: CoachInput): ActionResult {
  const now = nowTimestamp();
  const coach: Coach = {
    id: uuid(),
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    dateOfBirth: clean(input.dateOfBirth),
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  commit((s) => ({ ...s, coaches: [coach, ...s.coaches] }));
  return ok(coach.id);
}

export function updateCoach(id: string, input: CoachInput): ActionResult {
  if (!state().coaches.some((item) => item.id === id)) return fail("notFound");
  commit((s) => ({
    ...s,
    coaches: s.coaches.map((item) =>
      item.id === id
        ? {
            ...item,
            fullName: input.fullName.trim(),
            phone: input.phone.trim(),
            dateOfBirth: clean(input.dateOfBirth),
            updatedAt: nowTimestamp(),
          }
        : item
    ),
  }));
  return ok(id);
}

export function setCoachActive(id: string, isActive: boolean): ActionResult {
  const current = state();
  if (!current.coaches.some((item) => item.id === id)) return fail("notFound");

  if (!isActive) {
    const today = todayISO();
    const hasUpcoming = current.trainingSessions.some(
      (session) =>
        session.coachId === id &&
        session.status === "scheduled" &&
        datePart(session.startsAt) >= today
    );
    if (hasUpcoming) return fail("coachHasUpcoming");
  }

  commit((s) => ({
    ...s,
    coaches: s.coaches.map((item) =>
      item.id === id ? { ...item, isActive, updatedAt: nowTimestamp() } : item
    ),
  }));
  return ok(id);
}

/* ------------------------------------------------------------------ */
/* Subscriptions                                                       */
/* ------------------------------------------------------------------ */

export interface SubscriptionInput {
  swimmerId: string;
  startDate: string;
  price?: number;
}

function nextSubscriptionNumber(subscriptions: Subscription[]): string {
  const highest = subscriptions.reduce((max, item) => {
    const n = Number(item.subscriptionNumber.replace(/\D/g, ""));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);
  return `SUB-${String(highest + 1).padStart(3, "0")}`;
}

export function createSubscription(input: SubscriptionInput): ActionResult {
  const current = state();
  const today = todayISO();

  const swimmer = current.swimmers.find((item) => item.id === input.swimmerId);
  if (!swimmer) return fail("notFound");
  if (!swimmer.isActive) return fail("swimmerInactive");

  const endDate = computeEndDate(input.startDate);
  if (endDate < today) return fail("subscriptionEnded");

  // A swimmer cannot hold two overlapping active subscriptions.
  const overlapping = findOpenSubscriptions(current, input.swimmerId, today).some(
    (item) => input.startDate <= item.endDate && endDate >= item.startDate
  );
  if (overlapping) return fail("overlappingSubscription");

  const now = nowTimestamp();
  const subscription: Subscription = {
    id: uuid(),
    swimmerId: input.swimmerId,
    subscriptionNumber: nextSubscriptionNumber(current.subscriptions),
    startDate: input.startDate,
    endDate,
    totalSessions: SUBSCRIPTION_TOTAL_SESSIONS,
    status: "active",
    price: input.price,
    createdAt: now,
    updatedAt: now,
  };
  commit((s) => ({ ...s, subscriptions: [subscription, ...s.subscriptions] }));
  return ok(subscription.id);
}

/** Cancels the subscription and releases its upcoming bookings. */
export function cancelSubscription(id: string): ActionResult {
  const current = state();
  const subscription = current.subscriptions.find((item) => item.id === id);
  if (!subscription) return fail("notFound");
  const today = todayISO();

  commit((s) => ({
    ...s,
    subscriptions: s.subscriptions.map((item) =>
      item.id === id
        ? { ...item, status: "cancelled", updatedAt: nowTimestamp() }
        : item
    ),
    enrollments: s.enrollments.map((enrollment) => {
      if (enrollment.subscriptionId !== id) return enrollment;
      if (enrollment.status !== "booked" && enrollment.status !== "makeup_booked") {
        return enrollment;
      }
      const session = s.trainingSessions.find(
        (item) => item.id === enrollment.trainingSessionId
      );
      return session && datePart(session.startsAt) >= today
        ? { ...enrollment, status: "cancelled" }
        : enrollment;
    }),
  }));
  return ok(id);
}

/* ------------------------------------------------------------------ */
/* Training sessions                                                   */
/* ------------------------------------------------------------------ */

export interface SessionCreateInput {
  title: string;
  coachId: string;
  date: string;
  start: string;
  end: string;
  capacity: number;
  notes?: string;
}

export function createSession(input: SessionCreateInput): ActionResult {
  if (minutesOf(input.end) <= minutesOf(input.start)) return fail("invalidTime");

  const error = checkSessionSlot(state(), input, todayISO());
  if (error) return fail(error);

  const id = uuid();
  commit((s) => ({
    ...s,
    trainingSessions: [
      ...s.trainingSessions,
      {
        id,
        coachId: input.coachId,
        title: input.title.trim(),
        startsAt: makeTimestamp(input.date, input.start),
        endsAt: makeTimestamp(input.date, input.end),
        capacity: input.capacity,
        status: "scheduled",
        notes: clean(input.notes),
        createdAt: nowTimestamp(),
      },
    ],
  }));
  return ok(id);
}

export function cancelSession(sessionId: string): ActionResult {
  const current = state();
  const session = current.trainingSessions.find((item) => item.id === sessionId);
  if (!session) return fail("notFound");
  if (session.status !== "scheduled") return fail("sessionNotScheduled");

  const recorded = liveEnrollments(current, sessionId).some(
    (item) => item.status === "attended" || item.status === "makeup_completed" || item.status === "absent"
  );
  if (recorded) return fail("hasAttendance");

  // Released entitlements go back to the swimmers (cancelled bookings don't count).
  commit((s) => ({
    ...s,
    trainingSessions: s.trainingSessions.map((item) =>
      item.id === sessionId ? { ...item, status: "cancelled" } : item
    ),
    enrollments: s.enrollments.map((item) =>
      item.trainingSessionId === sessionId && item.status !== "cancelled"
        ? { ...item, status: "cancelled" }
        : item
    ),
  }));
  return ok(sessionId);
}

export function enrollSwimmer(sessionId: string, swimmerId: string): ActionResult {
  const current = state();
  const check = checkEnroll(current, sessionId, swimmerId, todayISO());
  if ("error" in check) return fail(check.error);

  const id = uuid();
  commit((s) => ({
    ...s,
    enrollments: [
      ...s.enrollments,
      {
        id,
        trainingSessionId: sessionId,
        swimmerId,
        subscriptionId: check.subscription.id,
        isMakeup: false,
        status: "booked",
        createdAt: nowTimestamp(),
      },
    ],
  }));
  return ok(id);
}

/** Removes an upcoming booking (only while no attendance is recorded). */
export function removeEnrollment(enrollmentId: string): ActionResult {
  const enrollment = state().enrollments.find((item) => item.id === enrollmentId);
  if (!enrollment) return fail("notFound");
  if (enrollment.status !== "booked" && enrollment.status !== "makeup_booked") {
    return fail("hasAttendance");
  }
  commit((s) => ({
    ...s,
    enrollments: s.enrollments.map((item) =>
      item.id === enrollmentId ? { ...item, status: "cancelled" } : item
    ),
  }));
  return ok(enrollmentId);
}

export function bookMakeup(
  originalEnrollmentId: string,
  sessionId: string
): ActionResult {
  const current = state();
  const error = checkMakeup(current, originalEnrollmentId, sessionId, todayISO());
  if (error) return fail(error);

  const original = current.enrollments.find((item) => item.id === originalEnrollmentId)!;
  const id = uuid();
  commit((s) => ({
    ...s,
    enrollments: [
      ...s.enrollments,
      {
        id,
        trainingSessionId: sessionId,
        swimmerId: original.swimmerId,
        subscriptionId: original.subscriptionId,
        originalEnrollmentId,
        isMakeup: true,
        status: "makeup_booked",
        createdAt: nowTimestamp(),
      },
    ],
  }));
  return ok(id);
}

/* ------------------------------------------------------------------ */
/* Attendance                                                          */
/* ------------------------------------------------------------------ */

/** A session counts as held ("completed") once any attendance is recorded. */
function syncSessionStatus(s: AcademyState, sessionId: string): AcademyState {
  const hasRecord = s.enrollments.some(
    (enrollment) =>
      enrollment.trainingSessionId === sessionId &&
      s.attendance.some((record) => record.enrollmentId === enrollment.id)
  );
  return {
    ...s,
    trainingSessions: s.trainingSessions.map((session) => {
      if (session.id !== sessionId || session.status === "cancelled") return session;
      return { ...session, status: hasRecord ? "completed" : "scheduled" };
    }),
  };
}

export function recordAttendance(
  enrollmentId: string,
  status: AttendanceStatus,
  recordedBy?: string
): ActionResult {
  const error = checkAttendance(state(), enrollmentId, status, todayISO());
  if (error) return fail(error);

  commit((s) => {
    const enrollment = s.enrollments.find((item) => item.id === enrollmentId)!;
    const existing = s.attendance.find((item) => item.enrollmentId === enrollmentId);
    const record = {
      id: existing?.id ?? uuid(),
      enrollmentId,
      status,
      recordedBy,
      recordedAt: nowTimestamp(),
    };
    const next: AcademyState = {
      ...s,
      attendance: existing
        ? s.attendance.map((item) => (item.id === existing.id ? record : item))
        : [...s.attendance, record],
      enrollments: s.enrollments.map((item) =>
        item.id === enrollmentId
          ? { ...item, status: enrollmentStatusFor(item.isMakeup, status) }
          : item
      ),
    };
    return syncSessionStatus(next, enrollment.trainingSessionId);
  });
  return ok(enrollmentId);
}

/** Undo a recorded attendance (fixes a mistake). */
export function clearAttendance(enrollmentId: string): ActionResult {
  const error = checkAttendance(state(), enrollmentId, null, todayISO());
  if (error) return fail(error);

  commit((s) => {
    const enrollment = s.enrollments.find((item) => item.id === enrollmentId)!;
    const next: AcademyState = {
      ...s,
      attendance: s.attendance.filter((item) => item.enrollmentId !== enrollmentId),
      enrollments: s.enrollments.map((item) =>
        item.id === enrollmentId
          ? { ...item, status: enrollmentStatusFor(item.isMakeup, null) }
          : item
      ),
    };
    return syncSessionStatus(next, enrollment.trainingSessionId);
  });
  return ok(enrollmentId);
}

/* ------------------------------------------------------------------ */
/* Complaints                                                          */
/* ------------------------------------------------------------------ */

export function updateComplaint(
  id: string,
  input: { status: ComplaintStatus; adminResponse?: string }
): ActionResult {
  if (!state().complaints.some((item) => item.id === id)) return fail("notFound");
  const closing = input.status === "resolved" || input.status === "rejected";

  commit((s) => ({
    ...s,
    complaints: s.complaints.map((item) => {
      if (item.id !== id) return item;
      return {
        ...item,
        status: input.status,
        adminResponse: clean(input.adminResponse),
        resolvedAt: closing ? item.resolvedAt ?? nowTimestamp() : undefined,
      };
    }),
  }));
  return ok(id);
}

/* ------------------------------------------------------------------ */
/* Coach payments                                                      */
/* ------------------------------------------------------------------ */

/** Records a payment for the coach's eligible hours in `month` (YYYY-MM). */
export function recordCoachPayment(
  coachId: string,
  month: string,
  paidDate: string
): ActionResult {
  const current = state();
  if (!current.coaches.some((item) => item.id === coachId)) return fail("notFound");
  if (paidDate > todayISO()) return fail("futureDate");

  const { start, end } = monthRange(month);
  const alreadyPaid = current.coachPayments.some(
    (item) =>
      item.coachId === coachId && item.periodStart === start && item.status === "paid"
  );
  if (alreadyPaid) return fail("alreadyPaid");

  const { hours } = getCoachMonthHours(current, coachId, month);
  if (hours <= 0) return fail("noHoursToPay");

  const rate = current.settings.defaultHourlyRate;
  const id = uuid();
  commit((s) => ({
    ...s,
    coachPayments: [
      ...s.coachPayments,
      {
        id,
        coachId,
        periodStart: start,
        periodEnd: end,
        eligibleHours: hours,
        hourlyRate: rate, // snapshot: later rate changes never alter this record
        totalAmount: calcEarnings(hours, rate),
        status: "paid",
        paidAt: makeTimestamp(paidDate, "12:00"),
        createdAt: nowTimestamp(),
      },
    ],
  }));
  return ok(id);
}

/* ------------------------------------------------------------------ */
/* Schedule requests                                                   */
/* ------------------------------------------------------------------ */

export function reviewScheduleRequest(
  id: string,
  status: "approved" | "rejected"
): ActionResult {
  const request = state().scheduleRequests.find((item) => item.id === id);
  if (!request || request.status !== "pending") return fail("notFound");
  commit((s) => ({
    ...s,
    scheduleRequests: s.scheduleRequests.map((item) =>
      item.id === id ? { ...item, status } : item
    ),
  }));
  return ok(id);
}

/* ------------------------------------------------------------------ */
/* Settings & admin profile                                            */
/* ------------------------------------------------------------------ */

export function updateSettings(
  input: Pick<
    AcademySettings,
    "academyName" | "email" | "phone" | "address" | "defaultHourlyRate"
  >
): ActionResult {
  commit((s) => ({
    ...s,
    settings: {
      ...s.settings,
      academyName: input.academyName.trim(),
      email: clean(input.email),
      phone: clean(input.phone),
      address: clean(input.address),
      defaultHourlyRate: input.defaultHourlyRate,
      updatedAt: nowTimestamp(),
    },
  }));
  return ok();
}

export function updateNotificationSettings(input: NotificationSettings): ActionResult {
  commit((s) => ({ ...s, notificationSettings: { ...input } }));
  return ok();
}

export function updateAdminProfile(
  input: Pick<Profile, "fullName" | "phone">
): ActionResult {
  commit((s) => ({
    ...s,
    adminProfile: {
      ...s.adminProfile,
      fullName: input.fullName.trim(),
      phone: clean(input.phone),
      updatedAt: nowTimestamp(),
    },
  }));
  return ok();
}

export function resetDemoData(): void {
  academyStore.reset();
}
