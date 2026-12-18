/**
 * Shared domain types.
 * Mirrors docs/Data-model.md (camelCase version of the snake_case tables).
 * Do not rename fields without updating the data-model document.
 */

export type UserRole = "admin" | "coach" | "swimmer";

export type SubscriptionStatus = "active" | "expired" | "completed" | "cancelled";

export type TrainingSessionStatus = "scheduled" | "completed" | "cancelled";

export type EnrollmentStatus =
  | "booked"
  | "attended"
  | "absent"
  | "cancelled"
  | "makeup_booked"
  | "makeup_completed";

export type AttendanceStatus = "present" | "absent" | "excused";

export type ComplaintStatus = "pending" | "in_progress" | "resolved" | "rejected";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "partially_paid"
  | "refunded"
  | "cancelled";

/** `YYYY-MM-DD` */
export type ISODate = string;
/** Local timestamp `YYYY-MM-DDTHH:mm:ss` (mock data is timezone-less). */
export type ISOTimestamp = string;

export interface Profile {
  id: string;
  fullName: string;
  /** Comes from Supabase Auth in production; kept here for the demo UI. */
  email: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: ISOTimestamp;
  updatedAt: ISOTimestamp;
}

export interface AcademySettings {
  id: string;
  academyName: string;
  phone?: string;
  email?: string;
  address?: string;
  logoUrl?: string;
  defaultHourlyRate: number;
  currency: string;
  createdAt: ISOTimestamp;
  updatedAt: ISOTimestamp;
}

/** UI-only preferences (not part of the shared contract). */
export interface NotificationSettings {
  expiryReminders: boolean;
  newComplaintsAlerts: boolean;
  scheduleRequestsAlerts: boolean;
  /** Days before expiry that a subscription counts as "expiring soon". */
  expiryReminderDays: number;
}

export interface Swimmer {
  id: string;
  profileId?: string;
  fullName: string;
  dateOfBirth?: ISODate;
  phone?: string;
  guardianName?: string;
  guardianPhone?: string;
  level?: string;
  coachId?: string;
  notes?: string;
  isActive: boolean;
  createdAt: ISOTimestamp;
  updatedAt: ISOTimestamp;
}

export interface Coach {
  id: string;
  profileId?: string;
  fullName: string;
  dateOfBirth?: ISODate;
  phone: string;
  isActive: boolean;
  createdAt: ISOTimestamp;
  updatedAt: ISOTimestamp;
}

export interface Subscription {
  id: string;
  swimmerId: string;
  subscriptionNumber: string;
  startDate: ISODate;
  endDate: ISODate;
  totalSessions: number;
  /** Stored lifecycle value. Use getEffectiveStatus() for what the UI shows. */
  status: SubscriptionStatus;
  price?: number;
  createdAt: ISOTimestamp;
  updatedAt: ISOTimestamp;
}

export interface TrainingSession {
  id: string;
  coachId: string;
  title: string;
  startsAt: ISOTimestamp;
  endsAt: ISOTimestamp;
  capacity: number;
  status: TrainingSessionStatus;
  notes?: string;
  createdAt: ISOTimestamp;
}

export interface SessionEnrollment {
  id: string;
  trainingSessionId: string;
  swimmerId: string;
  subscriptionId: string;
  originalEnrollmentId?: string;
  isMakeup: boolean;
  status: EnrollmentStatus;
  createdAt: ISOTimestamp;
}

export interface Attendance {
  id: string;
  enrollmentId: string;
  status: AttendanceStatus;
  recordedBy?: string;
  notes?: string;
  recordedAt: ISOTimestamp;
}

export interface Complaint {
  id: string;
  /** Profile id of the submitter. */
  submittedBy: string;
  /** Joined for display (profiles.full_name / role). */
  submitterName: string;
  submitterRole: Exclude<UserRole, "admin">;
  subject: string;
  message: string;
  status: ComplaintStatus;
  adminResponse?: string;
  createdAt: ISOTimestamp;
  resolvedAt?: ISOTimestamp;
}

export interface CoachPayment {
  id: string;
  coachId: string;
  periodStart: ISODate;
  periodEnd: ISODate;
  eligibleHours: number;
  /** Snapshot of the rate used when the payment was recorded. */
  hourlyRate: number;
  totalAmount: number;
  status: PaymentStatus;
  paidAt?: ISOTimestamp;
  createdAt: ISOTimestamp;
}

export type ScheduleRequestStatus = "pending" | "approved" | "rejected";

/** Coach working-schedule change request (UI feature, not in the shared contract). */
export interface ScheduleRequest {
  id: string;
  coachId: string;
  requestType: "new" | "edit";
  submissionDate: ISODate;
  /** Weekday indexes, 0 = Sunday … 6 = Saturday. */
  requestedDays: number[];
  startTime: string;
  endTime: string;
  status: ScheduleRequestStatus;
  notes?: string;
}

export interface AcademyState {
  settings: AcademySettings;
  notificationSettings: NotificationSettings;
  adminProfile: Profile;
  swimmers: Swimmer[];
  coaches: Coach[];
  subscriptions: Subscription[];
  trainingSessions: TrainingSession[];
  enrollments: SessionEnrollment[];
  attendance: Attendance[];
  complaints: Complaint[];
  coachPayments: CoachPayment[];
  scheduleRequests: ScheduleRequest[];
}
