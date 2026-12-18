create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  swimmer_id uuid not null references swimmers (id) on delete restrict,
  subscription_number text not null unique,
  start_date date,
  end_date date,
  total_sessions integer not null default 8 check (total_sessions = 8),
  price numeric(12,2) not null check (price >= 0),
  status subscription_status not null default 'pending_payment',
  activated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date = start_date + 34),
  check (status <> 'active' or (start_date is not null and end_date is not null)),
  unique (id, swimmer_id)
);

create index subscriptions_swimmer_idx on subscriptions (swimmer_id);

alter table subscriptions enable row level security;

create table subscription_payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null unique references subscriptions (id) on delete restrict,
  amount numeric(12,2) not null check (amount > 0),
  payment_method payment_method not null,
  status payment_status not null default 'pending',
  paid_at timestamptz,
  received_by uuid references profiles (id) on delete restrict,
  reference_number text,
  created_at timestamptz not null default now()
);

alter table subscription_payments enable row level security;

