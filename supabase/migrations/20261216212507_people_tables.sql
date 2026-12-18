create type user_role as enum ('admin', 'coach', 'swimmer', 'guardian');
create type subscription_status as enum ('pending_payment', 'scheduled', 'active', 'completed', 'expired', 'cancelled');
create type payment_status as enum ('pending', 'paid', 'cancelled');
create type payment_method as enum ('cash', 'bank_transfer', 'card', 'other');
create type session_type as enum ('group', 'private');
create type training_session_status as enum ('scheduled', 'completed', 'cancelled');
create type enrollment_status as enum ('booked', 'cancelled', 'attended', 'absent');
create type attendance_status as enum ('present', 'absent');
create type makeup_request_status as enum ('pending', 'approved', 'rejected', 'cancelled');
create type complaint_status as enum ('open', 'in_progress', 'resolved', 'closed');
create type follow_up_status as enum ('pending', 'completed', 'cancelled');
create type coach_payment_status as enum ('pending', 'approved', 'paid', 'void');

create table profiles (
  id uuid primary key references auth.users (id) on delete restrict,
  full_name text not null,
  phone text,
  role user_role not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table profiles enable row level security;

create table coaches (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references profiles (id) on delete restrict,
  full_name text not null,
  date_of_birth date,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table coaches enable row level security;

create table swimmers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references profiles (id) on delete restrict,
  full_name text not null,
  date_of_birth date,
  phone text,
  level text,
  primary_coach_id uuid references coaches (id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index swimmers_primary_coach_idx on swimmers (primary_coach_id);

alter table swimmers enable row level security;

create table swimmer_guardians (
  id uuid primary key default gen_random_uuid(),
  swimmer_id uuid not null references swimmers (id) on delete cascade,
  guardian_profile_id uuid not null references profiles (id) on delete restrict,
  relationship text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (swimmer_id, guardian_profile_id)
);

create unique index swimmer_guardians_one_primary_idx
  on swimmer_guardians (swimmer_id)
  where is_primary = true;

alter table swimmer_guardians enable row level security;