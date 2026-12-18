-- ============================================================
-- 1) Subscription packages: swimmer chooses 4 or 8 sessions
--    (validity stays 35 days inclusive for both packages)
-- ============================================================
alter table subscriptions drop constraint if exists subscriptions_total_sessions_check;
alter table subscriptions alter column total_sessions drop default;
alter table subscriptions
  add constraint subscriptions_total_sessions_check check (total_sessions in (4, 8));

-- package prices live in settings; the subscription keeps its own price snapshot
alter table academy_settings
  add column if not exists price_4_sessions numeric(12,2) check (price_4_sessions >= 0),
  add column if not exists price_8_sessions numeric(12,2) check (price_8_sessions >= 0);

create sequence if not exists subscription_number_seq;

-- one settings row so functions and views always find it
-- (set default_session_rate and the two prices from the admin screen)
insert into academy_settings (academy_name)
select 'Swimming Academy'
where not exists (select 1 from academy_settings);

-- ============================================================
-- 2) Missing indexes from the data model
-- ============================================================
create index if not exists subscriptions_status_dates_idx
  on subscriptions (status, start_date, end_date);
create index if not exists makeup_requests_status_idx
  on makeup_requests (status, created_at);
create index if not exists swimmer_guardians_guardian_idx
  on swimmer_guardians (guardian_profile_id);

-- ============================================================
-- 3) A coach cannot teach two overlapping (non-cancelled) sessions
-- ============================================================
create extension if not exists btree_gist with schema extensions;

alter table training_sessions
  add constraint training_sessions_no_coach_overlap
  exclude using gist (
    coach_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelled');

-- ============================================================
-- 4) follow_ups: who completed it
-- ============================================================
alter table follow_ups
  add column if not exists completed_by uuid references profiles (id) on delete set null;

-- ============================================================
-- 5) Audit log (written only by triggers, readable by admins)
-- ============================================================
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_record_idx on audit_logs (table_name, record_id);
create index audit_logs_created_idx on audit_logs (created_at);

alter table audit_logs enable row level security;
grant select on public.audit_logs to authenticated;
grant all on public.audit_logs to service_role;
create policy admin_select on audit_logs for select to authenticated
  using (public.is_admin());
