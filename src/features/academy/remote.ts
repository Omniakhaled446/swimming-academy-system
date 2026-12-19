/**
 * Everything that talks to Supabase for the admin screens:
 *  - fetchAcademyState(): reads the tables and builds the `AcademyState`
 *    the screens already use (snake_case/enums -> camelCase/UI values).
 *  - remote.*: one function per write. Each returns `null` on success or an
 *    error message. Anything the database rules reject comes back here.
 */
import { getSupabase } from "@/lib/supabase/client";
import { datePart, durationHours, monthRange, round2 } from "@/lib/dates";
import type {
  AcademyState,
  Attendance,
  AttendanceStatus,
  Coach,
  CoachPayment,
  Complaint,
  ComplaintStatus,
  NotificationSettings,
  Profile,
  ScheduleRequest,
  SessionEnrollment,
  Subscription,
  Swimmer,
  TrainingSession,
  UserRole,
} from "@/types";

/* ------------------------------------------------------------------ */
/* Time helpers                                                        */
/* ------------------------------------------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");

/** timestamptz (ISO, UTC) -> local `YYYY-MM-DDTHH:mm:ss` used by the screens. */
export function fromDbTimestamp(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** Local `YYYY-MM-DDTHH:mm:ss` -> ISO string with the right offset. */
export const toDbTimestamp = (local: string): string => new Date(local).toISOString();

const optional = (value: string | null | undefined) => value ?? undefined;
const orNull = (value: string | undefined) => value ?? null;

/* ------------------------------------------------------------------ */
/* Row shapes (only the columns we read)                               */
/* ------------------------------------------------------------------ */

interface SettingsRow {
  id: string;
  academy_name: string;
  default_session_rate: number | string | null;
  currency_code: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}
interface SwimmerRow {
  id: string;
  profile_id: string | null;
  full_name: string;
  date_of_birth: string | null;
  phone: string | null;
  level: string | null;
  primary_coach_id: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
interface CoachRow {
  id: string;
  profile_id: string | null;
  full_name: string;
  date_of_birth: string | null;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
interface SubscriptionRow {
  id: string;
  swimmer_id: string;
  subscription_number: string;
  start_date: string | null;
  end_date: string | null;
  total_sessions: number;
  price: number | string | null;
  status: string;
  created_at: string;
  updated_at: string;
}
interface SessionRow {
  id: string;
  coach_id: string;
  title: string | null;
  starts_at: string;
  ends_at: string;
  capacity: number;
  status: TrainingSession["status"];
  created_at: string;
}
interface EnrollmentRow {
  id: string;
  training_session_id: string;
  swimmer_id: string;
  subscription_id: string;
  makeup_of_enrollment_id: string | null;
  status: "booked" | "cancelled" | "attended" | "absent";
  created_at: string;
}
interface AttendanceRow {
  id: string;
  enrollment_id: string;
  status: "present" | "absent";
  marked_by: string;
  marked_at: string;
  notes: string | null;
}
interface ComplaintRow {
  id: string;
  submitted_by: string;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  admin_response: string | null;
  created_at: string;
  resolved_at: string | null;
}
interface ProfileRow {
  id: string;
  full_name: string;
  phone: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
interface CoachPaymentRow {
  id: string;
  coach_id: string;
  training_session_id: string;
  amount: number | string;
  status: "pending" | "approved" | "paid" | "void";
  paid_at: string | null;
  calculated_at: string;
}
interface ScheduleRow {
  id: string;
  coach_id: string;
  request_type: "new" | "edit";
  requested_days: number[];
  start_time: string;
  end_time: string;
  status: ScheduleRequest["status"];
  notes: string | null;
  created_at: string;
}
interface NoteRow {
  notes: string;
  swimmer_id?: string;
  training_session_id?: string;
}

/* ------------------------------------------------------------------ */
/* Reading                                                             */
/* ------------------------------------------------------------------ */

function rows<T>(
  result: { data: unknown; error: { message: string } | null },
  table: string
): T[] {
  if (result.error) throw new Error(`${table}: ${result.error.message}`);
  return (result.data ?? []) as T[];
}

const complaintStatusFromDb: Record<ComplaintRow["status"], ComplaintStatus> = {
  open: "pending",
  in_progress: "in_progress",
  resolved: "resolved",
  closed: "rejected",
};
const complaintStatusToDb: Record<ComplaintStatus, ComplaintRow["status"]> = {
  pending: "open",
  in_progress: "in_progress",
  resolved: "resolved",
  rejected: "closed",
};

function mapEnrollmentStatus(row: EnrollmentRow): SessionEnrollment["status"] {
  const isMakeup = row.makeup_of_enrollment_id !== null;
  if (row.status === "booked") return isMakeup ? "makeup_booked" : "booked";
  if (row.status === "attended") return isMakeup ? "makeup_completed" : "attended";
  return row.status; // "absent" | "cancelled"
}

/** One CoachPayment per coach + month + (paid | still open). */
function buildCoachPayments(
  payRows: CoachPaymentRow[],
  sessions: TrainingSession[],
  fallbackRate: number
): CoachPayment[] {
  const byId = new Map(sessions.map((session) => [session.id, session]));
  const groups = new Map<string, CoachPayment>();

  for (const row of payRows) {
    if (row.status === "void") continue;
    const session = byId.get(row.training_session_id);
    if (!session) continue;

    const month = datePart(session.startsAt).slice(0, 7);
    const paid = row.status === "paid";
    const key = `${row.coach_id}|${month}|${paid ? "paid" : "open"}`;
    const { start, end } = monthRange(month);
    const hours = durationHours(session.startsAt, session.endsAt);
    const amount = Number(row.amount);
    const paidAt = row.paid_at ? fromDbTimestamp(row.paid_at) : undefined;

    const existing = groups.get(key);
    if (existing) {
      existing.eligibleHours = round2(existing.eligibleHours + hours);
      existing.totalAmount = round2(existing.totalAmount + amount);
      if (paidAt && (!existing.paidAt || paidAt > existing.paidAt)) existing.paidAt = paidAt;
    } else {
      groups.set(key, {
        id: key,
        coachId: row.coach_id,
        periodStart: start,
        periodEnd: end,
        eligibleHours: hours,
        hourlyRate: fallbackRate,
        totalAmount: round2(amount),
        status: paid ? "paid" : "pending",
        paidAt,
        createdAt: fromDbTimestamp(row.calculated_at),
      });
    }
  }

  return [...groups.values()].map((payment) => ({
    ...payment,
    // Coaches are paid per session in the database; show the effective hourly rate.
    hourlyRate:
      payment.eligibleHours > 0
        ? round2(payment.totalAmount / payment.eligibleHours)
        : fallbackRate,
  }));
}

export async function fetchAcademyState(
  user: { id: string; email: string; role: UserRole },
  notificationSettings: NotificationSettings
): Promise<AcademyState> {
  const sb = getSupabase();

  const [
    settingsRes,
    swimmersRes,
    swimmerNotesRes,
    coachesRes,
    subscriptionsRes,
    sessionsRes,
    sessionNotesRes,
    enrollmentsRes,
    attendanceRes,
    complaintsRes,
    profilesRes,
    coachPaymentsRes,
    scheduleRes,
  ] = await Promise.all([
    sb.from("academy_settings").select("*").limit(1),
    sb.from("swimmers").select("*").order("created_at", { ascending: false }),
    sb.from("swimmer_notes").select("swimmer_id, notes"),
    sb.from("coaches").select("*").order("created_at", { ascending: false }),
    sb.from("subscriptions").select("*").order("created_at", { ascending: false }),
    sb.from("training_sessions").select("*").order("starts_at", { ascending: true }),
    sb.from("training_session_notes").select("training_session_id, notes"),
    sb.from("session_enrollments").select("*").order("created_at", { ascending: true }),
    sb.from("attendance").select("*"),
    sb.from("complaints").select("*").order("created_at", { ascending: false }),
    sb.from("profiles").select("*"),
    sb.from("coach_payments").select("*"),
    sb.from("schedule_requests").select("*").order("created_at", { ascending: false }),
  ]);

  const settingsRow = rows<SettingsRow>(settingsRes, "academy_settings")[0];
  const profiles = rows<ProfileRow>(profilesRes, "profiles");
  const profileById = new Map(profiles.map((p) => [p.id, p]));

  const swimmerNotes = new Map(
    rows<NoteRow>(swimmerNotesRes, "swimmer_notes").map((n) => [n.swimmer_id!, n.notes])
  );
  const sessionNotes = new Map(
    rows<NoteRow>(sessionNotesRes, "training_session_notes").map((n) => [
      n.training_session_id!,
      n.notes,
    ])
  );

  const swimmers: Swimmer[] = rows<SwimmerRow>(swimmersRes, "swimmers").map((r) => ({
    id: r.id,
    profileId: optional(r.profile_id),
    fullName: r.full_name,
    dateOfBirth: optional(r.date_of_birth),
    phone: optional(r.phone),
    guardianName: optional(r.guardian_name),
    guardianPhone: optional(r.guardian_phone),
    level: optional(r.level),
    coachId: optional(r.primary_coach_id),
    notes: swimmerNotes.get(r.id) || undefined,
    isActive: r.is_active,
    createdAt: fromDbTimestamp(r.created_at),
    updatedAt: fromDbTimestamp(r.updated_at),
  }));

  const coaches: Coach[] = rows<CoachRow>(coachesRes, "coaches").map((r) => ({
    id: r.id,
    profileId: optional(r.profile_id),
    fullName: r.full_name,
    dateOfBirth: optional(r.date_of_birth),
    phone: r.phone ?? "",
    isActive: r.is_active,
    createdAt: fromDbTimestamp(r.created_at),
    updatedAt: fromDbTimestamp(r.updated_at),
  }));

  // "pending_payment" has no screen yet, so those requests are not listed.
  const subscriptions: Subscription[] = rows<SubscriptionRow>(subscriptionsRes, "subscriptions")
    .filter((r) => r.status !== "pending_payment" && r.start_date && r.end_date)
    .map((r) => ({
      id: r.id,
      swimmerId: r.swimmer_id,
      subscriptionNumber: r.subscription_number,
      startDate: r.start_date!,
      endDate: r.end_date!,
      totalSessions: r.total_sessions,
      status: (r.status === "scheduled"
        ? "active"
        : r.status) as Subscription["status"],
      price: r.price === null ? undefined : Number(r.price),
      createdAt: fromDbTimestamp(r.created_at),
      updatedAt: fromDbTimestamp(r.updated_at),
    }));

  const trainingSessions: TrainingSession[] = rows<SessionRow>(sessionsRes, "training_sessions").map(
    (r) => ({
      id: r.id,
      coachId: r.coach_id,
      title: r.title ?? "",
      startsAt: fromDbTimestamp(r.starts_at),
      endsAt: fromDbTimestamp(r.ends_at),
      capacity: r.capacity,
      status: r.status,
      notes: sessionNotes.get(r.id) || undefined,
      createdAt: fromDbTimestamp(r.created_at),
    })
  );

  const enrollments: SessionEnrollment[] = rows<EnrollmentRow>(
    enrollmentsRes,
    "session_enrollments"
  ).map((r) => ({
    id: r.id,
    trainingSessionId: r.training_session_id,
    swimmerId: r.swimmer_id,
    subscriptionId: r.subscription_id,
    originalEnrollmentId: optional(r.makeup_of_enrollment_id),
    isMakeup: r.makeup_of_enrollment_id !== null,
    status: mapEnrollmentStatus(r),
    createdAt: fromDbTimestamp(r.created_at),
  }));

  const attendance: Attendance[] = rows<AttendanceRow>(attendanceRes, "attendance").map((r) => ({
    id: r.id,
    enrollmentId: r.enrollment_id,
    status: r.status,
    recordedBy: r.marked_by,
    notes: optional(r.notes),
    recordedAt: fromDbTimestamp(r.marked_at),
  }));

  const complaints: Complaint[] = rows<ComplaintRow>(complaintsRes, "complaints").map((r) => {
    const submitter = profileById.get(r.submitted_by);
    return {
      id: r.id,
      submittedBy: r.submitted_by,
      submitterName: submitter?.full_name ?? "",
      submitterRole: submitter?.role === "coach" ? "coach" : "swimmer",
      subject: r.subject,
      message: r.description,
      status: complaintStatusFromDb[r.status],
      adminResponse: optional(r.admin_response),
      createdAt: fromDbTimestamp(r.created_at),
      resolvedAt: r.resolved_at ? fromDbTimestamp(r.resolved_at) : undefined,
    };
  });

  const defaultRate = settingsRow ? Number(settingsRow.default_session_rate ?? 0) : 0;
  const coachPayments = buildCoachPayments(
    rows<CoachPaymentRow>(coachPaymentsRes, "coach_payments"),
    trainingSessions,
    defaultRate
  );

  const scheduleRequests: ScheduleRequest[] = rows<ScheduleRow>(
    scheduleRes,
    "schedule_requests"
  ).map((r) => ({
    id: r.id,
    coachId: r.coach_id,
    requestType: r.request_type,
    submissionDate: datePart(fromDbTimestamp(r.created_at)),
    requestedDays: r.requested_days,
    startTime: r.start_time.slice(0, 5),
    endTime: r.end_time.slice(0, 5),
    status: r.status,
    notes: optional(r.notes),
  }));

  const me = profileById.get(user.id);
  const adminProfile: Profile = {
    id: user.id,
    fullName: me?.full_name ?? "",
    email: user.email,
    phone: optional(me?.phone),
    role: user.role,
    isActive: me?.is_active ?? true,
    createdAt: me ? fromDbTimestamp(me.created_at) : "1970-01-01T00:00:00",
    updatedAt: me ? fromDbTimestamp(me.updated_at) : "1970-01-01T00:00:00",
  };

  return {
    settings: {
      id: settingsRow?.id ?? "",
      academyName: settingsRow?.academy_name ?? "",
      email: optional(settingsRow?.email),
      phone: optional(settingsRow?.phone),
      address: optional(settingsRow?.address),
      defaultHourlyRate: defaultRate,
      currency: settingsRow?.currency_code ?? "EGP",
      createdAt: settingsRow ? fromDbTimestamp(settingsRow.created_at) : "1970-01-01T00:00:00",
      updatedAt: settingsRow ? fromDbTimestamp(settingsRow.updated_at) : "1970-01-01T00:00:00",
    },
    notificationSettings,
    adminProfile,
    swimmers,
    coaches,
    subscriptions,
    trainingSessions,
    enrollments,
    attendance,
    complaints,
    coachPayments,
    scheduleRequests,
  };
}

/* ------------------------------------------------------------------ */
/* Writing                                                             */
/* ------------------------------------------------------------------ */

type Err = { message: string } | null;
const fail = (error: Err): string | null => (error ? error.message : null);
const now = () => new Date().toISOString();

async function saveSwimmerNotes(swimmerId: string, notes?: string): Promise<string | null> {
  const { error } = await getSupabase()
    .from("swimmer_notes")
    .upsert({ swimmer_id: swimmerId, notes: notes ?? "", updated_at: now() });
  return fail(error);
}

async function saveSessionNotes(sessionId: string, notes?: string): Promise<string | null> {
  const { error } = await getSupabase()
    .from("training_session_notes")
    .upsert({ training_session_id: sessionId, notes: notes ?? "", updated_at: now() });
  return fail(error);
}

export interface SwimmerFields {
  fullName: string;
  phone?: string;
  dateOfBirth?: string;
  guardianName?: string;
  guardianPhone?: string;
  level?: string;
  coachId?: string;
  notes?: string;
}

const swimmerColumns = (f: SwimmerFields) => ({
  full_name: f.fullName,
  phone: orNull(f.phone),
  date_of_birth: orNull(f.dateOfBirth),
  guardian_name: orNull(f.guardianName),
  guardian_phone: orNull(f.guardianPhone),
  level: orNull(f.level),
  primary_coach_id: orNull(f.coachId),
});

export const remote = {
  /* ---------- swimmers ---------- */
  async addSwimmer(id: string, f: SwimmerFields): Promise<string | null> {
    const { error } = await getSupabase()
      .from("swimmers")
      .insert({ id, ...swimmerColumns(f), is_active: true });
    if (error) return error.message;
    return f.notes ? saveSwimmerNotes(id, f.notes) : null;
  },

  async updateSwimmer(id: string, f: SwimmerFields): Promise<string | null> {
    const { error } = await getSupabase()
      .from("swimmers")
      .update({ ...swimmerColumns(f), updated_at: now() })
      .eq("id", id);
    if (error) return error.message;
    return saveSwimmerNotes(id, f.notes);
  },

  async setSwimmerActive(id: string, isActive: boolean): Promise<string | null> {
    const { error } = await getSupabase()
      .from("swimmers")
      .update({ is_active: isActive, updated_at: now() })
      .eq("id", id);
    return fail(error);
  },

  /* ---------- coaches (creation goes through /api/admin/create-coach) ---------- */
  async updateCoach(
    id: string,
    f: { fullName: string; phone: string; dateOfBirth?: string }
  ): Promise<string | null> {
    const { error } = await getSupabase()
      .from("coaches")
      .update({
        full_name: f.fullName,
        phone: f.phone,
        date_of_birth: orNull(f.dateOfBirth),
        updated_at: now(),
      })
      .eq("id", id);
    return fail(error);
  },

  async setCoachActive(id: string, isActive: boolean): Promise<string | null> {
    const { error } = await getSupabase()
      .from("coaches")
      .update({ is_active: isActive, updated_at: now() })
      .eq("id", id);
    return fail(error);
  },

  /* ---------- subscriptions ---------- */
  async createSubscription(sub: Subscription): Promise<string | null> {
    const sb = getSupabase();
    let price = sub.price;
    if (price === undefined) {
      const { data } = await sb
        .from("academy_settings")
        .select("price_8_sessions")
        .limit(1)
        .maybeSingle();
      price = Number(data?.price_8_sessions ?? 0);
    }
    const { error } = await sb.from("subscriptions").insert({
      id: sub.id,
      swimmer_id: sub.swimmerId,
      subscription_number: sub.subscriptionNumber,
      start_date: sub.startDate,
      end_date: sub.endDate,
      total_sessions: sub.totalSessions,
      price,
      status: "active",
      activated_at: now(),
    });
    return fail(error);
  },

  async cancelSubscription(id: string): Promise<string | null> {
    const { error } = await getSupabase().rpc("cancel_subscription", {
      p_subscription_id: id,
    });
    return fail(error);
  },

  /* ---------- sessions & bookings ---------- */
  async createSession(session: TrainingSession): Promise<string | null> {
    const { error } = await getSupabase().from("training_sessions").insert({
      id: session.id,
      coach_id: session.coachId,
      session_type: "group",
      title: session.title,
      starts_at: toDbTimestamp(session.startsAt),
      ends_at: toDbTimestamp(session.endsAt),
      capacity: session.capacity,
      status: "scheduled",
    });
    if (error) return error.message;
    return session.notes ? saveSessionNotes(session.id, session.notes) : null;
  },

  async cancelSession(id: string): Promise<string | null> {
    const { error } = await getSupabase().rpc("cancel_session", { p_session_id: id });
    return fail(error);
  },

  async enrollSwimmer(
    sessionId: string,
    swimmerId: string,
    subscriptionId: string
  ): Promise<string | null> {
    const { error } = await getSupabase().rpc("book_session", {
      p_session_id: sessionId,
      p_swimmer_id: swimmerId,
      p_subscription_id: subscriptionId,
    });
    return fail(error);
  },

  async removeEnrollment(id: string): Promise<string | null> {
    const { error } = await getSupabase()
      .from("session_enrollments")
      .update({ status: "cancelled", cancelled_at: now(), updated_at: now() })
      .eq("id", id);
    return fail(error);
  },

  /** The admin books a makeup: create the request, then approve it. */
  async bookMakeup(originalEnrollmentId: string, sessionId: string): Promise<string | null> {
    const sb = getSupabase();
    const { data, error } = await sb.rpc("request_makeup", {
      p_original_enrollment_id: originalEnrollmentId,
      p_requested_session_id: sessionId,
    });
    if (error) return error.message;
    const { error: reviewError } = await sb.rpc("review_makeup", {
      p_request_id: data as string,
      p_approve: true,
    });
    return fail(reviewError);
  },

  /* ---------- attendance ---------- */
  async recordAttendance(
    enrollmentId: string,
    status: AttendanceStatus,
    alreadyRecorded: boolean
  ): Promise<string | null> {
    // The database only knows present / absent ("excused" is stored as absent).
    const dbStatus = status === "present" ? "present" : "absent";
    const { error } = await getSupabase().rpc(
      alreadyRecorded ? "correct_attendance" : "mark_attendance",
      { p_enrollment_id: enrollmentId, p_status: dbStatus }
    );
    return fail(error);
  },

  /* ---------- complaints ---------- */
  async updateComplaint(
    id: string,
    status: ComplaintStatus,
    adminResponse?: string
  ): Promise<string | null> {
    const { error } = await getSupabase()
      .from("complaints")
      .update({
        status: complaintStatusToDb[status],
        admin_response: orNull(adminResponse),
        updated_at: now(),
      })
      .eq("id", id);
    return fail(error);
  },

  /* ---------- coach payments ---------- */
  /** Marks every open per-session payment of the coach in `month` as paid. */
  async payCoachMonth(coachId: string, month: string): Promise<string | null> {
    const sb = getSupabase();
    const { start, end } = monthRange(month);

    const { data: sessions, error: sessionsError } = await sb
      .from("training_sessions")
      .select("id")
      .eq("coach_id", coachId)
      .gte("starts_at", toDbTimestamp(`${start}T00:00:00`))
      .lte("starts_at", toDbTimestamp(`${end}T23:59:59`));
    if (sessionsError) return sessionsError.message;

    const sessionIds = (sessions ?? []).map((s: { id: string }) => s.id);
    if (sessionIds.length === 0) return "No sessions found for this month";

    const { data: payments, error: paymentsError } = await sb
      .from("coach_payments")
      .select("id, status")
      .eq("coach_id", coachId)
      .in("training_session_id", sessionIds)
      .in("status", ["pending", "approved"]);
    if (paymentsError) return paymentsError.message;

    const open = (payments ?? []) as { id: string; status: string }[];
    if (open.length === 0) {
      return "No pending coach payments for this month in the database";
    }

    for (const payment of open) {
      if (payment.status === "pending") {
        const { error } = await sb.rpc("set_coach_payment_status", {
          p_payment_id: payment.id,
          p_status: "approved",
        });
        if (error) return error.message;
      }
      const { error } = await sb.rpc("set_coach_payment_status", {
        p_payment_id: payment.id,
        p_status: "paid",
      });
      if (error) return error.message;
    }
    return null;
  },

  /* ---------- schedule requests ---------- */
  async reviewScheduleRequest(
    id: string,
    status: "approved" | "rejected"
  ): Promise<string | null> {
    const { error } = await getSupabase()
      .from("schedule_requests")
      .update({ status, updated_at: now() })
      .eq("id", id);
    return fail(error);
  },

  /* ---------- settings & profile ---------- */
  async updateSettings(
    id: string,
    f: {
      academyName: string;
      email?: string;
      phone?: string;
      address?: string;
      defaultHourlyRate: number;
    }
  ): Promise<string | null> {
    const { error } = await getSupabase()
      .from("academy_settings")
      .update({
        academy_name: f.academyName,
        email: orNull(f.email),
        phone: orNull(f.phone),
        address: orNull(f.address),
        default_session_rate: f.defaultHourlyRate,
        updated_at: now(),
      })
      .eq("id", id);
    return fail(error);
  },

  async updateAdminProfile(
    id: string,
    f: { fullName: string; phone?: string }
  ): Promise<string | null> {
    const { error } = await getSupabase()
      .from("profiles")
      .update({ full_name: f.fullName, phone: orNull(f.phone), updated_at: now() })
      .eq("id", id);
    return fail(error);
  },
};
