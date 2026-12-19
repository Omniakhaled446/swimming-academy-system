# Swimming Academy Management System
## DATA_MODEL.md
**Version:** 1.0 — Team Review Draft  
**Stack:** Next.js + TypeScript + Supabase + PostgreSQL  
**Product model:** One shared codebase, separate deployment and database per academy.

> This document defines the shared data contract for the Admin, Swimmer, and Coach portals. Review it as a team before implementation. Do not independently rename fields or change relationships.

---

## 1. General conventions

- Database table and column names use `snake_case`.
- TypeScript properties use `camelCase`.
- Primary IDs are UUIDs.
- Store timestamps as `timestamptz` in PostgreSQL; use ISO 8601 strings in frontend types.
- Store dates without a time as PostgreSQL `date`; use `YYYY-MM-DD` in TypeScript.
- Store money as integer minor units where practical (for EGP, piastres), or use PostgreSQL `numeric(12,2)`. Do not use floating-point types for money.
- Every academy deployment has its own Supabase project/database. Therefore, business tables do not need an `academy_id` column in this version.
- Supabase Auth manages credentials. Never store plaintext passwords.
- Frontend types are not a replacement for database constraints, validation, authorization, or Row Level Security.

## 2. Enums / shared unions

```ts
export type UserRole = "admin" | "coach" | "swimmer";

export type SubscriptionStatus =
  | "pending_payment"
  | "active"
  | "expired"
  | "completed"
  | "cancelled";

export type TrainingSessionStatus =
  | "scheduled"
  | "completed"
  | "cancelled";

export type EnrollmentStatus =
  | "booked"
  | "attended"
  | "absent"
  | "cancelled"
  | "makeup_booked"
  | "makeup_completed";

export type AttendanceStatus =
  | "present"
  | "absent"
  | "excused";

export type ComplaintStatus =
  | "pending"
  | "in_progress"
  | "resolved"
  | "rejected";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "partially_paid"
  | "refunded"
  | "cancelled";

export type FollowUpStatus = "pending" | "completed" | "cancelled";
```

## 3. Tables and fields

### 3.1 `profiles`

Application profile linked to a Supabase Auth user.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Same value as `auth.users.id`; primary key |
| `full_name` | `text` | Yes | Display name |
| `phone` | `text` | No | Phone number |
| `role` | `user_role` | Yes | Admin, coach, or swimmer |
| `is_active` | `boolean` | Yes | Defaults to true |
| `created_at` | `timestamptz` | Yes | Defaults to now |
| `updated_at` | `timestamptz` | Yes | Updated on changes |

A profile does not contain a password. A coach or swimmer profile is linked to its domain record in the corresponding table.

### 3.2 `academy_settings`

One row per academy database.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `academy_name` | `text` | Yes | Academy display name |
| `phone` | `text` | No | Contact number |
| `email` | `text` | No | Contact email |
| `address` | `text` | No | Academy address |
| `logo_url` | `text` | No | Stored logo URL |
| `default_hourly_rate` | `numeric(12,2)` | Yes | Shared coach hourly rate |
| `currency` | `text` | Yes | Defaults to `EGP` |
| `created_at` | `timestamptz` | Yes | Defaults to now |
| `updated_at` | `timestamptz` | Yes | Updated on changes |

### 3.3 `swimmers`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `profile_id` | `uuid` | No | FK to `profiles.id`; nullable until account is created |
| `full_name` | `text` | Yes | Swimmer's name |
| `date_of_birth` | `date` | No | Prefer DOB to storing a changing age |
| `phone` | `text` | No | Swimmer/guardian contact, clarify in UI |
| `guardian_name` | `text` | No | Parent/guardian name when relevant |
| `guardian_phone` | `text` | No | Parent/guardian phone when relevant |
| `level` | `text` | No | Current swimming level |
| `primary_coach_id` | `uuid` | No | FK to `coaches.id`; drives the assigned-swimmer roster in the Coach portal |
| `notes` | `text` | No | Admin-only notes; protect access |
| `is_active` | `boolean` | Yes | Defaults to true |
| `created_at` | `timestamptz` | Yes | Defaults to now |
| `updated_at` | `timestamptz` | Yes | Updated on changes |

### 3.4 `coaches`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `profile_id` | `uuid` | No | FK to `profiles.id` |
| `full_name` | `text` | Yes | Coach's name |
| `date_of_birth` | `date` | No | Optional |
| `phone` | `text` | Yes | Contact number |
| `is_active` | `boolean` | Yes | Defaults to true |
| `created_at` | `timestamptz` | Yes | Defaults to now |
| `updated_at` | `timestamptz` | Yes | Updated on changes |

Hourly rate is stored centrally in `academy_settings` because the current business rule says all coaches have the same rate. If individual rates are introduced later, add an explicit coach compensation policy rather than silently duplicating the setting.

### 3.5 `subscriptions`

One swimmer can have multiple subscriptions over time.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `swimmer_id` | `uuid` | Yes | FK to `swimmers.id` |
| `subscription_number` | `text` | Yes | Unique human-readable number |
| `start_date` | `date` | Yes | First day of subscription |
| `end_date` | `date` | Yes | 35-day validity window; confirm inclusive date convention |
| `total_sessions` | `integer` | Yes | Defaults to 8 |
| `status` | `subscription_status` | Yes | Pending payment, active, or lifecycle status |
| `price` | `numeric(12,2)` | No | Subscription price |
| `created_at` | `timestamptz` | Yes | Defaults to now |
| `updated_at` | `timestamptz` | Yes | Updated on changes |

Do not store `remaining_sessions` as an independently editable source of truth. Derive it from valid session entitlements and attendance/booking records.

### 3.6 `training_sessions`

A scheduled class/session led by a coach. A session may contain multiple swimmers if group training is supported.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `coach_id` | `uuid` | Yes | FK to `coaches.id` |
| `title` | `text` | Yes | Session label |
| `starts_at` | `timestamptz` | Yes | Start date/time |
| `ends_at` | `timestamptz` | Yes | End date/time |
| `capacity` | `integer` | Yes | Maximum swimmers |
| `status` | `training_session_status` | Yes | Scheduled/completed/cancelled |
| `notes` | `text` | No | Optional notes |
| `created_at` | `timestamptz` | Yes | Defaults to now |

### 3.7 `session_enrollments`

Connects a swimmer and subscription to a scheduled training session. Also records makeup bookings.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `training_session_id` | `uuid` | Yes | FK to `training_sessions.id` |
| `swimmer_id` | `uuid` | Yes | FK to `swimmers.id` |
| `subscription_id` | `uuid` | Yes | FK to `subscriptions.id` |
| `original_enrollment_id` | `uuid` | No | Self-FK for makeup linked to missed original enrollment |
| `is_makeup` | `boolean` | Yes | Defaults to false |
| `status` | `enrollment_status` | Yes | Booking/attendance lifecycle |
| `created_at` | `timestamptz` | Yes | Defaults to now |

A makeup must reference the original enrollment and reuse its session entitlement. Database/application logic must prevent one original entitlement from being consumed more than once.

The current swimmer portal still uses generated weekly group slots rather than database `training_sessions`. Its `portal_makeup_requests` table temporarily stores those requests (missed/requested dates and group IDs) so they can be reviewed by Admin. It does not create an enrollment; migrate this flow to `makeup_requests` and `session_enrollments` when the portal uses database-backed sessions.

### 3.8 `attendance`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `enrollment_id` | `uuid` | Yes | FK to `session_enrollments.id`; unique |
| `status` | `attendance_status` | Yes | Present/absent/excused |
| `recorded_by` | `uuid` | No | FK to `profiles.id` |
| `notes` | `text` | No | Optional |
| `recorded_at` | `timestamptz` | Yes | Defaults to now |

### 3.9 `complaints`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `submitted_by` | `uuid` | Yes | FK to `profiles.id` |
| `subject` | `text` | Yes | Complaint title |
| `message` | `text` | Yes | Complaint details |
| `status` | `complaint_status` | Yes | Defaults to pending |
| `admin_response` | `text` | No | Response from admin |
| `created_at` | `timestamptz` | Yes | Defaults to now |
| `resolved_at` | `timestamptz` | No | Resolution time |

### 3.10 `coach_payments`

Monthly coach compensation summary.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `coach_id` | `uuid` | Yes | FK to `coaches.id` |
| `period_start` | `date` | Yes | Start of payroll period |
| `period_end` | `date` | Yes | End of payroll period |
| `eligible_hours` | `numeric(8,2)` | Yes | Hours eligible for payment |
| `hourly_rate` | `numeric(12,2)` | Yes | Snapshot of rate used |
| `total_amount` | `numeric(12,2)` | Yes | eligible_hours × hourly_rate |
| `status` | `payment_status` | Yes | Pending/paid/etc. |
| `paid_at` | `timestamptz` | No | Payment timestamp |
| `created_at` | `timestamptz` | Yes | Defaults to now |

Keep the hourly rate snapshot so historical payments do not change if the academy later updates its default rate. The exact rule for cancelled sessions and makeup hours must be agreed before payroll logic is finalized.

### 3.11 `follow_ups`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `swimmer_id` | `uuid` | Yes | FK to `swimmers.id` |
| `subscription_id` | `uuid` | No | Related subscription, if applicable |
| `title` | `text` | Yes | Follow-up title |
| `notes` | `text` | No | Details |
| `due_at` | `timestamptz` | No | Optional reminder time |
| `status` | `follow_up_status` | Yes | Defaults to pending |
| `created_by` | `uuid` | No | FK to `profiles.id` |
| `created_at` | `timestamptz` | Yes | Defaults to now |

### 3.12 `swimmer_registration_requests`

Public swimmer sign-ups create a pending request and an inactive profile. Admin approval activates the profile and creates the linked `swimmers` row; rejection leaves the account inactive.

| Field | Type | Required | Notes |
|---|---|---:|---|
| `id` | `uuid` | Yes | Primary key |
| `profile_id` | `uuid` | Yes | Unique FK to `profiles.id`; cascades when an account is removed |
| `full_name` | `text` | Yes | Name submitted at registration |
| `email` | `text` | Yes | Sign-in email from Supabase Auth |
| `phone` | `text` | No | Optional phone from sign-up metadata |
| `status` | `text` | Yes | Pending/approved/rejected |
| `reviewed_by` | `uuid` | No | Admin profile that reviewed the request |
| `reviewed_at` | `timestamptz` | No | Review time |
| `review_notes` | `text` | No | Optional Admin notes |
| `created_at` | `timestamptz` | Yes | Defaults to now |

---

## 4. Relationships

- `profiles` 1 — 0..1 `swimmers`
- `profiles` 1 — 0..1 `coaches`
- `swimmers` 1 — many `subscriptions`
- `coaches` 1 — many `training_sessions`
- `coaches` 1 — many `swimmers` (via `swimmers.primary_coach_id`, if one primary coach is assigned)
- `training_sessions` 1 — many `session_enrollments`
- `swimmers` 1 — many `session_enrollments`
- `subscriptions` 1 — many `session_enrollments`
- `session_enrollments` 1 — 0..1 `attendance`
- `session_enrollments` 1 — 0..many makeup enrollments through `original_enrollment_id`
- `profiles` 1 — many `complaints`
- `profiles` 1 — 0..1 `swimmer_registration_requests`
- `coaches` 1 — many `coach_payments`
- `swimmers` 1 — many `follow_ups`

---

## 5. Business rules (must be enforced)

### Subscription validity
- A subscription lasts 5 weeks (35 days) from its start date.
- It includes 8 session entitlements total for the entire subscription (about 2 a week), not 8 per calendar month.
- Expiry and remaining session entitlements are separate concepts.
- The exact end-date convention (whether the start date counts as day 1 and whether the end date is inclusive) must be agreed and implemented consistently.

### Absence and makeup
- A missed session can be made up only while the subscription is still active.
- No makeup can be booked after the subscription expires.
- A makeup reuses the original missed session entitlement; it does not create an extra entitlement.
- Unused entitlements expire at subscription expiry.
- The team must decide whether Admin approval is required for makeup booking.

### Coach compensation
- All coaches currently share the academy's default hourly rate.
- Monthly pay is based on eligible scheduled hours × the rate snapshot for that payroll period.
- Treatment of cancelled sessions must be decided before calculating final payroll.

### Access and security
- Admin can manage academy records.
- Coaches can access only their permitted schedule, assigned swimmers, attendance, and own earnings.
- Swimmers can access only their own subscription, schedule, and complaints.
- Use Supabase Auth and database Row Level Security. Hiding a page in the frontend is not sufficient security.

---

## 6. Decisions still required

1. Are swimmer accounts owned by adult swimmers, parents/guardians, or both?
2. Can one swimmer have multiple coaches, or only one primary coach?
3. Are training sessions group sessions, private sessions, or both?
4. Does a makeup booking require Admin approval?
5. Are cancelled coach sessions paid?
6. What is the exact subscription end-date convention?
7. Are subscription payments tracked in the system, and do we need partial payments/refunds?
8. Is WhatsApp sending manual (prepared message) or automated through an approved provider?

### 6.1 Notes raised after reviewing the team UI mockups (Swimmattix-all-pages.pdf)

These are observations to help close the questions above, not decisions.

- **Makeup (Q4):** the mockups show makeup requests "reviewed by Admin" with an Accepted status, so a request needs its own status (pending / accepted / rejected) before an enrollment is booked. The mockup rule is "same month as the missed session"; section 5 says "while the subscription is still active". Pick one.
- **Package size:** decided as 8 sessions per subscription. The Subscription mockup also shows a 4-session option (1 per week); confirm whether it stays available.
- **Valid until (Q6):** Dashboard and My Sessions show the last session date (9 Jan 2027); the Subscription summary shows first session + 35 days (18 Jan 2027).
- **Coach pay (Q5):** the mockups pay on attended hours; section 5 says eligible scheduled hours. Coaches also confirm their own attendance ("Attending / Not attending"), which has no table.
- **UI features without tables:** coach feedback (breathing / kick / arm stroke ratings + note + progress), swimmer session confirmation ("I'm coming" / "I can't come"), notifications and group messages, level progress.
- **Coach login:** the mockup uses coach name + password; Supabase Auth needs an email or phone.

---

## 7. Implementation notes

- Add foreign keys, indexes, unique constraints, and check constraints in SQL migrations.
- Validate `ends_at > starts_at`, `capacity > 0`, `total_sessions = 8` for the current business rule, and valid subscription date ranges.
- Use transactions/RPC or secure server-side operations for booking, makeup, and attendance updates where multiple records must change together.
- Never trust a client-provided role or user ID for authorization.
- Keep secrets and Supabase service-role keys on the server only.
- Use mock data matching these types while the UI is being built.
- Any change to this contract must be agreed by the team and reflected in this document and shared TypeScript types.

**Status:** Draft for team review. Not yet a production database migration.
