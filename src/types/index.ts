// Shared types for the Admin, Swimmer and Coach portals.
// They mirror docs/Data-model.md (v1.0): snake_case columns become camelCase
// properties, uuid -> string, timestamptz -> ISO 8601 string, date -> "YYYY-MM-DD".
// Do not rename fields here without updating the document and agreeing with the team.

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

export type PaymentStatus = "pending" | "paid" | "partially_paid" | "refunded" | "cancelled";

export type FollowUpStatus = "pending" | "completed" | "cancelled";

export interface Profile {
  id: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AcademySettings {
  id: string;
  academyName: string;
  phone?: string;
  email?: string;
  address?: string;
  logoUrl?: string;
  defaultHourlyRate: number;
  currency: string; // defaults to "EGP"
  createdAt: string;
  updatedAt: string;
}

export interface Swimmer {
  id: string;
  profileId?: string;
  fullName: string;
  dateOfBirth?: string; // YYYY-MM-DD. Age is always calculated from it, never stored.
  phone?: string;
  guardianName?: string;
  guardianPhone?: string;
  level?: string;
  coachId?: string;
  notes?: string; // admin-only
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Coach {
  id: string;
  profileId?: string;
  fullName: string;
  dateOfBirth?: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  swimmerId: string;
  subscriptionNumber: string;
  startDate: string;
  endDate: string;
  totalSessions: number;
  status: SubscriptionStatus;
  price?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TrainingSession {
  id: string;
  coachId: string;
  title: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  status: TrainingSessionStatus;
  notes?: string;
  createdAt: string;
}

export interface SessionEnrollment {
  id: string;
  trainingSessionId: string;
  swimmerId: string;
  subscriptionId: string;
  originalEnrollmentId?: string; // set when this is a makeup for a missed enrollment
  isMakeup: boolean;
  status: EnrollmentStatus;
  createdAt: string;
}

export interface Attendance {
  id: string;
  enrollmentId: string;
  status: AttendanceStatus;
  recordedBy?: string;
  notes?: string;
  recordedAt: string;
}

export interface Complaint {
  id: string;
  submittedBy: string;
  subject: string;
  message: string;
  status: ComplaintStatus;
  adminResponse?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface CoachPayment {
  id: string;
  coachId: string;
  periodStart: string;
  periodEnd: string;
  eligibleHours: number;
  hourlyRate: number;
  totalAmount: number;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
}

export interface FollowUp {
  id: string;
  swimmerId: string;
  subscriptionId?: string;
  title: string;
  notes?: string;
  dueAt?: string;
  status: FollowUpStatus;
  createdBy?: string;
  createdAt: string;
}