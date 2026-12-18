create table academy_settings (
  id uuid primary key default gen_random_uuid(),
  academy_name text not null,
  timezone text not null default 'Africa/Cairo',
  default_session_rate numeric(12,2),
  currency_code char(3) not null default 'EGP',
  cancellation_cutoff_hours integer not null default 24,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index academy_settings_singleton on academy_settings ((true));

create table coach_payments (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references coaches (id) on delete restrict,
  training_session_id uuid not null unique references training_sessions (id) on delete restrict,
  session_rate numeric(12,2) not null check (session_rate >= 0),
  amount numeric(12,2) not null check (amount >= 0),
  status coach_payment_status not null default 'pending',
  calculated_at timestamptz not null default now(),
  paid_at timestamptz,
  paid_by uuid references profiles (id) on delete restrict,
  notes text
);

create table complaints (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references profiles (id) on delete restrict,
  swimmer_id uuid references swimmers (id) on delete restrict,
  subject text not null,
  description text not null,
  status complaint_status not null default 'open',
  assigned_to uuid references profiles (id) on delete set null,
  admin_response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index complaints_status_idx on complaints (status, created_at);

create table follow_ups (
  id uuid primary key default gen_random_uuid(),
  swimmer_id uuid not null references swimmers (id) on delete restrict,
  assigned_to uuid references profiles (id) on delete set null,
  title text not null,
  description text,
  due_at timestamptz,
  status follow_up_status not null default 'pending',
  completed_at timestamptz,
  created_by uuid not null references profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index follow_ups_due_status_idx on follow_ups (status, due_at);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_profile_id uuid not null references profiles (id) on delete restrict,
  type text not null,
  title text not null,
  body text,
  related_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_recipient_idx on notifications (recipient_profile_id, created_at);

create table swimmer_notes (
  swimmer_id uuid primary key references swimmers (id) on delete cascade,
  notes text not null,
  updated_at timestamptz not null default now()
);

create table training_session_notes (
  training_session_id uuid primary key references training_sessions (id) on delete cascade,
  notes text not null,
  updated_at timestamptz not null default now()
);

create table subscription_payment_notes (
  payment_id uuid primary key references subscription_payments (id) on delete cascade,
  notes text not null,
  updated_at timestamptz not null default now()
);

alter table academy_settings enable row level security;
alter table coach_payments enable row level security;
alter table complaints enable row level security;
alter table follow_ups enable row level security;
alter table notifications enable row level security;
alter table swimmer_notes enable row level security;
alter table training_session_notes enable row level security;
alter table subscription_payment_notes enable row level security;