create table training_sessions (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references coaches (id) on delete restrict,
  session_type session_type not null,
  title text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  status training_session_status not null default 'scheduled',
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check (session_type <> 'private' or capacity = 1)
);
create index training_sessions_coach_start_idx on training_sessions (coach_id, starts_at);
create index training_sessions_status_start_idx on training_sessions (status, starts_at);

create table session_enrollments (
  id uuid primary key default gen_random_uuid(),
  training_session_id uuid not null references training_sessions (id) on delete restrict,
  swimmer_id uuid not null references swimmers (id) on delete restrict,
  subscription_id uuid not null,
  makeup_of_enrollment_id uuid references session_enrollments (id) on delete restrict,
  status enrollment_status not null default 'booked',
  swimmer_response text check (swimmer_response in ('confirmed', 'declined')),
  responded_at timestamptz,
  booked_at timestamptz not null default now(),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (subscription_id, swimmer_id)
    references subscriptions (id, swimmer_id) on delete restrict
);
create unique index one_active_enrollment
  on session_enrollments (training_session_id, swimmer_id)
  where status <> 'cancelled';
create unique index one_active_makeup_booking
  on session_enrollments (makeup_of_enrollment_id)
  where status <> 'cancelled';
create index enrollments_session_idx on session_enrollments (training_session_id);
create index enrollments_swimmer_idx on session_enrollments (swimmer_id);
create index enrollments_subscription_idx on session_enrollments (subscription_id);

create table attendance (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null unique references session_enrollments (id) on delete restrict,
  status attendance_status not null,
  marked_by uuid not null references profiles (id) on delete restrict,
  marked_at timestamptz not null default now(),
  notes text
);

create table makeup_requests (
  id uuid primary key default gen_random_uuid(),
  original_enrollment_id uuid not null references session_enrollments (id) on delete restrict,
  requested_session_id uuid not null references training_sessions (id) on delete restrict,
  requested_by uuid not null references profiles (id) on delete restrict,
  status makeup_request_status not null default 'pending',
  reviewed_by uuid references profiles (id) on delete restrict,
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index one_open_makeup_request
  on makeup_requests (original_enrollment_id)
  where status in ('pending', 'approved');

create table session_feedback (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null unique references session_enrollments (id) on delete restrict,
  note text,
  progress_status text not null check (progress_status in ('on_track', 'needs_practice')),
  breathing smallint check (breathing between 1 and 5),
  kick smallint check (kick between 1 and 5),
  arms smallint check (arms between 1 and 5),
  level_progress smallint check (level_progress between 0 and 100),
  created_by uuid not null references profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table training_sessions enable row level security;
alter table session_enrollments enable row level security;
alter table attendance enable row level security;
alter table makeup_requests enable row level security;
alter table session_feedback enable row level security;