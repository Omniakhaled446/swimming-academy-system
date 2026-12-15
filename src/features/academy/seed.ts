import type {
  AcademyState,
  Attendance,
  AttendanceStatus,
  Complaint,
  Coach,
  CoachPayment,
  ScheduleRequest,
  SessionEnrollment,
  Subscription,
  Swimmer,
  TrainingSession,
  TrainingSessionStatus,
} from "@/types";

/**
 * Value used for "today" on the server and during hydration.
 * The client replaces it with the real date right after hydrating.
 */
export const SEED_TODAY = "2026-12-14";

const at = (date: string, time = "09:00") => `${date}T${time}:00`;

/* ------------------------------------------------------------------ */
/* Coaches & swimmers                                                  */
/* ------------------------------------------------------------------ */

const coach = (
  n: number,
  fullName: string,
  phone: string,
  isActive = true
): Coach => ({
  id: `coach-${n}`,
  fullName,
  phone,
  isActive,
  createdAt: at("2026-01-10"),
  updatedAt: at("2026-01-10"),
});

const coaches: Coach[] = [
  coach(1, "Karim Nabil", "+201001110001"),
  coach(2, "Mona Adel", "+201001110002"),
  coach(3, "Youssef Salah", "+201001110003"),
  coach(4, "Ali Mahmoud", "+201001110004", false),
];

const swimmer = (
  n: number,
  fullName: string,
  level: string,
  coachId: string,
  createdAt: string,
  extra: Partial<Swimmer> = {}
): Swimmer => ({
  id: `swimmer-${n}`,
  fullName,
  level,
  coachId,
  phone: `+2010022200${String(n).padStart(2, "0")}`,
  isActive: true,
  createdAt: at(createdAt),
  updatedAt: at(createdAt),
  ...extra,
});

const swimmers: Swimmer[] = [
  swimmer(1, "Ahmed Mohamed", "Beginner", "coach-1", "2026-12-10", {
    dateOfBirth: "2014-05-12",
    guardianName: "Mohamed Hassan",
    guardianPhone: "+201002223301",
  }),
  swimmer(2, "Sara Ali", "Intermediate", "coach-2", "2026-10-15", {
    dateOfBirth: "2012-03-02",
    guardianName: "Ali Fouad",
    guardianPhone: "+201002223302",
  }),
  swimmer(3, "Omar Hassan", "Advanced", "coach-1", "2026-12-08", {
    dateOfBirth: "2010-09-21",
  }),
  swimmer(4, "Mariam Ahmed", "Beginner", "coach-3", "2026-12-12", {
    dateOfBirth: "2015-01-30",
    guardianName: "Ahmed Said",
    guardianPhone: "+201002223304",
  }),
  swimmer(5, "Khaled Ibrahim", "Intermediate", "coach-2", "2026-10-01"),
  swimmer(6, "Laila Samir", "Beginner", "coach-3", "2026-11-10", {
    dateOfBirth: "2016-07-18",
    guardianName: "Samir Adel",
    guardianPhone: "+201002223306",
    notes: "Prefers afternoon sessions.",
  }),
  swimmer(7, "Youssef Tarek", "Advanced", "coach-1", "2026-09-15", {
    isActive: false,
  }),
  swimmer(8, "Hassan Mostafa", "Intermediate", "coach-2", "2026-12-13"),
];

/* ------------------------------------------------------------------ */
/* Subscriptions (35 days, 4 sessions)                                 */
/* ------------------------------------------------------------------ */

const subscription = (
  n: number,
  swimmerId: string,
  startDate: string,
  endDate: string
): Subscription => ({
  id: `sub-${n}`,
  swimmerId,
  subscriptionNumber: `SUB-${String(n).padStart(3, "0")}`,
  startDate,
  endDate,
  totalSessions: 4,
  status: "active",
  price: 600,
  createdAt: at(startDate),
  updatedAt: at(startDate),
});

const subscriptions: Subscription[] = [
  subscription(1, "swimmer-1", "2026-12-01", "2027-01-05"),
  subscription(2, "swimmer-2", "2026-10-20", "2026-11-24"),
  subscription(3, "swimmer-3", "2026-12-10", "2027-01-14"),
  subscription(4, "swimmer-4", "2026-12-14", "2027-01-18"),
  subscription(5, "swimmer-5", "2026-10-27", "2026-12-01"),
  subscription(6, "swimmer-6", "2026-11-16", "2026-12-21"),
  subscription(7, "swimmer-2", "2026-11-25", "2026-12-30"),
];

/* ------------------------------------------------------------------ */
/* Sessions, enrollments and attendance                                */
/* ------------------------------------------------------------------ */

interface SeedEnroll {
  swimmerId: string;
  subscriptionId: string;
  att?: AttendanceStatus;
  /** Id of the session whose missed enrollment this one makes up. */
  makeupOf?: string;
}

interface SeedSession {
  id: string;
  coachId: string;
  title: string;
  date: string;
  start: string;
  end: string;
  status: TrainingSessionStatus;
  enroll: SeedEnroll[];
}

const e = (
  swimmerNo: number,
  subNo: number,
  att?: AttendanceStatus
): SeedEnroll => ({
  swimmerId: `swimmer-${swimmerNo}`,
  subscriptionId: `sub-${subNo}`,
  att,
});

const seedSessions: SeedSession[] = [
  // Karim Nabil
  { id: "s-01", coachId: "coach-1", title: "Beginner Group", date: "2026-12-01", start: "16:00", end: "17:00", status: "completed", enroll: [e(1, 1, "present")] },
  { id: "s-02", coachId: "coach-1", title: "Beginner Group", date: "2026-12-08", start: "16:00", end: "17:00", status: "completed", enroll: [e(1, 1, "present")] },
  { id: "s-03", coachId: "coach-1", title: "Advanced Group", date: "2026-12-10", start: "17:00", end: "18:00", status: "completed", enroll: [e(3, 3, "present")] },
  { id: "s-25", coachId: "coach-1", title: "Advanced Group", date: "2026-12-14", start: "16:00", end: "17:00", status: "scheduled", enroll: [e(3, 3)] },
  { id: "s-04", coachId: "coach-1", title: "Beginner Group", date: "2026-12-15", start: "16:00", end: "17:00", status: "scheduled", enroll: [e(1, 1)] },
  { id: "s-05", coachId: "coach-1", title: "Advanced Group", date: "2026-12-17", start: "17:00", end: "18:00", status: "scheduled", enroll: [e(3, 3)] },
  // Mona Adel
  { id: "s-10", coachId: "coach-2", title: "Intermediate Group", date: "2026-10-20", start: "15:00", end: "16:00", status: "completed", enroll: [e(2, 2, "present")] },
  { id: "s-11", coachId: "coach-2", title: "Intermediate Group", date: "2026-10-27", start: "15:00", end: "16:00", status: "completed", enroll: [e(2, 2, "present"), e(5, 5, "present")] },
  { id: "s-12", coachId: "coach-2", title: "Intermediate Group", date: "2026-11-03", start: "15:00", end: "16:00", status: "completed", enroll: [e(2, 2, "present")] },
  { id: "s-13", coachId: "coach-2", title: "Intermediate Group", date: "2026-11-10", start: "15:00", end: "16:00", status: "completed", enroll: [e(2, 2, "present"), e(5, 5, "absent")] },
  { id: "s-14", coachId: "coach-2", title: "Intermediate Group", date: "2026-11-17", start: "15:00", end: "16:00", status: "completed", enroll: [e(5, 5, "present")] },
  { id: "s-15", coachId: "coach-2", title: "Intermediate Group", date: "2026-11-24", start: "15:00", end: "16:00", status: "completed", enroll: [e(5, 5, "present")] },
  { id: "s-16", coachId: "coach-2", title: "Intermediate Group", date: "2026-12-02", start: "15:00", end: "16:00", status: "completed", enroll: [e(2, 7, "present")] },
  { id: "s-17", coachId: "coach-2", title: "Intermediate Group", date: "2026-12-16", start: "15:00", end: "16:00", status: "scheduled", enroll: [e(2, 7)] },
  // Youssef Salah
  { id: "s-20", coachId: "coach-3", title: "Beginner Group", date: "2026-11-17", start: "14:00", end: "15:00", status: "completed", enroll: [e(6, 6, "present")] },
  { id: "s-21", coachId: "coach-3", title: "Beginner Group", date: "2026-11-24", start: "14:00", end: "15:00", status: "completed", enroll: [e(6, 6, "present")] },
  { id: "s-22", coachId: "coach-3", title: "Beginner Group", date: "2026-12-01", start: "14:00", end: "15:00", status: "completed", enroll: [e(6, 6, "excused")] },
  { id: "s-23", coachId: "coach-3", title: "Beginner Group", date: "2026-12-14", start: "17:00", end: "18:00", status: "scheduled", enroll: [e(4, 4)] },
  { id: "s-24", coachId: "coach-3", title: "Beginner Group", date: "2026-12-15", start: "14:00", end: "15:00", status: "scheduled", enroll: [e(6, 6)] },
];

const trainingSessions: TrainingSession[] = [];
const enrollments: SessionEnrollment[] = [];
const attendance: Attendance[] = [];

for (const s of seedSessions) {
  trainingSessions.push({
    id: s.id,
    coachId: s.coachId,
    title: s.title,
    startsAt: at(s.date, s.start),
    endsAt: at(s.date, s.end),
    capacity: 6,
    status: s.status,
    createdAt: at("2026-11-01"),
  });

  for (const item of s.enroll) {
    const enrollmentId = `enr-${s.id}-${item.swimmerId}`;
    const isMakeup = Boolean(item.makeupOf);

    let status: SessionEnrollment["status"];
    if (!item.att) status = isMakeup ? "makeup_booked" : "booked";
    else if (item.att === "present") status = isMakeup ? "makeup_completed" : "attended";
    else status = "absent";

    enrollments.push({
      id: enrollmentId,
      trainingSessionId: s.id,
      swimmerId: item.swimmerId,
      subscriptionId: item.subscriptionId,
      originalEnrollmentId: item.makeupOf
        ? `enr-${item.makeupOf}-${item.swimmerId}`
        : undefined,
      isMakeup,
      status,
      createdAt: at("2026-11-01"),
    });

    if (item.att) {
      attendance.push({
        id: `att-${enrollmentId}`,
        enrollmentId,
        status: item.att,
        recordedBy: "user-admin",
        recordedAt: at(s.date, s.end),
      });
    }
  }
}

/* ------------------------------------------------------------------ */
/* Complaints, payments, schedule requests                             */
/* ------------------------------------------------------------------ */

const complaints: Complaint[] = [
  {
    id: "cmp-1",
    submittedBy: "swimmer-1",
    submitterName: "Ahmed Mohamed",
    submitterRole: "swimmer",
    subject: "Training Schedule Issue",
    message: "My training session was changed without prior notice.",
    status: "pending",
    createdAt: at("2026-12-12", "10:30"),
  },
  {
    id: "cmp-2",
    submittedBy: "swimmer-2",
    submitterName: "Sara Ali",
    submitterRole: "swimmer",
    subject: "Subscription Problem",
    message: "My remaining sessions are not displayed correctly.",
    status: "in_progress",
    adminResponse: "We are reviewing your attendance records and will update you.",
    createdAt: at("2026-12-11", "12:15"),
  },
  {
    id: "cmp-3",
    submittedBy: "coach-1",
    submitterName: "Karim Nabil",
    submitterRole: "coach",
    subject: "Working Hours",
    message: "I need clarification regarding my assigned working hours.",
    status: "resolved",
    adminResponse: "Your hours were confirmed with the schedule on 10 December.",
    createdAt: at("2026-12-10", "09:00"),
    resolvedAt: at("2026-12-11", "11:00"),
  },
  {
    id: "cmp-4",
    submittedBy: "swimmer-4",
    submitterName: "Mariam Ahmed",
    submitterRole: "swimmer",
    subject: "Coach Feedback",
    message: "I would like to report an issue during a training session.",
    status: "pending",
    createdAt: at("2026-12-09", "16:45"),
  },
  {
    id: "cmp-5",
    submittedBy: "coach-4",
    submitterName: "Ali Mahmoud",
    submitterRole: "coach",
    subject: "Payment Inquiry",
    message: "I have a question about my monthly payment.",
    status: "rejected",
    adminResponse: "This inquiry belongs to a previous payroll period that is already closed.",
    createdAt: at("2026-12-08", "13:20"),
    resolvedAt: at("2026-12-09", "10:00"),
  },
];

const coachPayments: CoachPayment[] = [
  {
    id: "pay-1",
    coachId: "coach-2",
    periodStart: "2026-10-01",
    periodEnd: "2026-10-31",
    eligibleHours: 2,
    hourlyRate: 100,
    totalAmount: 200,
    status: "paid",
    paidAt: at("2026-11-05", "12:00"),
    createdAt: at("2026-11-05", "12:00"),
  },
  {
    id: "pay-2",
    coachId: "coach-2",
    periodStart: "2026-11-01",
    periodEnd: "2026-11-30",
    eligibleHours: 4,
    hourlyRate: 100,
    totalAmount: 400,
    status: "paid",
    paidAt: at("2026-12-05", "12:00"),
    createdAt: at("2026-12-05", "12:00"),
  },
];

const scheduleRequests: ScheduleRequest[] = [
  {
    id: "req-1",
    coachId: "coach-1",
    requestType: "new",
    submissionDate: "2026-12-12",
    requestedDays: [0, 2, 4],
    startTime: "10:00",
    endTime: "14:00",
    status: "pending",
    notes: "Request for a new weekly schedule.",
  },
  {
    id: "req-2",
    coachId: "coach-2",
    requestType: "edit",
    submissionDate: "2026-12-13",
    requestedDays: [6, 1, 3],
    startTime: "15:00",
    endTime: "19:00",
    status: "pending",
    notes: "Requested to change working hours.",
  },
  {
    id: "req-3",
    coachId: "coach-3",
    requestType: "edit",
    submissionDate: "2026-12-10",
    requestedDays: [0, 3],
    startTime: "09:00",
    endTime: "13:00",
    status: "approved",
  },
];

/* ------------------------------------------------------------------ */

export const seedState: AcademyState = {
  settings: {
    id: "settings-1",
    academyName: "Ocean Swimming Academy",
    email: "info@oceanacademy.com",
    phone: "+201000000000",
    address: "Alexandria, Egypt",
    defaultHourlyRate: 100,
    currency: "EGP",
    createdAt: at("2026-01-01"),
    updatedAt: at("2026-01-01"),
  },
  notificationSettings: {
    expiryReminders: true,
    newComplaintsAlerts: true,
    scheduleRequestsAlerts: true,
    expiryReminderDays: 7,
  },
  adminProfile: {
    id: "user-admin",
    fullName: "Admin User",
    email: "admin@test.com",
    phone: "+201000000001",
    role: "admin",
    isActive: true,
    createdAt: at("2026-01-01"),
    updatedAt: at("2026-01-01"),
  },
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
