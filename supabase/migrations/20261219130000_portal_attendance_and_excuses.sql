-- Coach and swimmer attendance coming from the portals, so the Admin can see it.
--
-- The coach and swimmer portals work on weekly slots (GROUPS), not on rows of
-- training_sessions, so these tables are keyed by the portal's session key
-- ("2026-12-19-3" = date + group id), the same id the portals already use.
--
-- Coach rule (kept exactly as in the coach portal):
--   an absence is free only when an excuse was sent at least 24 hours before the
--   session AND the Admin approved it. Anything else costs 2 hours.
-- The deduction is NOT stored: it is derived from these columns, so it can never
-- disagree with them.

create table coach_session_attendance (
  id uuid primary key default gen_random_uuid(),
  coach_profile_id uuid not null references profiles (id) on delete restrict,
  session_key text not null,
  session_date date not null,
  group_id integer not null,
  starts_at timestamptz not null,
  answer text not null check (answer in ('yes', 'no')),
  excuse_reason text,
  excuse_submitted_at timestamptz,
  excuse_status text check (excuse_status in ('pending', 'approved', 'rejected')),
  excuse_decided_by uuid references profiles (id) on delete set null,
  excuse_decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (coach_profile_id, session_key),
  check ((excuse_status is null) = (excuse_reason is null))
);
create index coach_session_attendance_date_idx on coach_session_attendance (session_date);

create table swimmer_session_responses (
  id uuid primary key default gen_random_uuid(),
  swimmer_profile_id uuid not null references profiles (id) on delete restrict,
  session_key text not null,
  session_date date not null,
  group_id integer not null,
  starts_at timestamptz not null,
  response text not null check (response in ('confirmed', 'declined')),
  responded_at timestamptz not null default now(),
  unique (swimmer_profile_id, session_key)
);
create index swimmer_session_responses_date_idx on swimmer_session_responses (session_date);

alter table coach_session_attendance enable row level security;
alter table swimmer_session_responses enable row level security;

create trigger set_updated_at before update on coach_session_attendance
  for each row execute function public.set_updated_at();

-- Read only. Every write goes through the functions below.
grant select on coach_session_attendance, swimmer_session_responses to authenticated;
grant all on coach_session_attendance, swimmer_session_responses to service_role;

create policy admin_select on coach_session_attendance for select to authenticated
  using (public.is_admin());
create policy own_read on coach_session_attendance for select to authenticated
  using (coach_profile_id = auth.uid());
create policy admin_select on swimmer_session_responses for select to authenticated
  using (public.is_admin());
create policy own_read on swimmer_session_responses for select to authenticated
  using (swimmer_profile_id = auth.uid());

-- ------------------------------------------------------------
-- Coach: "attending" / "not attending"
-- ------------------------------------------------------------
create function public.coach_set_attendance(
  p_session_key text,
  p_session_date date,
  p_group_id integer,
  p_starts_at timestamptz,
  p_answer text
)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.my_coach_id() is null then
    raise exception 'Not allowed';
  end if;
  if p_answer not in ('yes', 'no') then
    raise exception 'Invalid answer';
  end if;

  insert into public.coach_session_attendance
    (coach_profile_id, session_key, session_date, group_id, starts_at, answer)
  values
    (auth.uid(), p_session_key, p_session_date, p_group_id, p_starts_at, p_answer)
  on conflict (coach_profile_id, session_key)
  do update set answer = excluded.answer;
end;
$$;

-- ------------------------------------------------------------
-- Coach: send an excuse for a session he will not attend
-- (the submission time is the server's clock, so it cannot be faked)
-- ------------------------------------------------------------
create function public.coach_submit_excuse(
  p_session_key text,
  p_session_date date,
  p_group_id integer,
  p_starts_at timestamptz,
  p_reason text
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_reason text := nullif(trim(p_reason), '');
  v_row public.coach_session_attendance;
begin
  if public.my_coach_id() is null then
    raise exception 'Not allowed';
  end if;
  if v_reason is null then
    raise exception 'The reason is required';
  end if;
  if length(v_reason) > 1000 then
    raise exception 'The reason must be at most 1000 characters';
  end if;

  insert into public.coach_session_attendance
    (coach_profile_id, session_key, session_date, group_id, starts_at, answer)
  values
    (auth.uid(), p_session_key, p_session_date, p_group_id, p_starts_at, 'no')
  on conflict (coach_profile_id, session_key) do nothing;

  select * into v_row from public.coach_session_attendance
  where coach_profile_id = auth.uid() and session_key = p_session_key
  for update;

  if v_row.answer <> 'no' then
    raise exception 'An excuse can only be sent for a session you will not attend';
  end if;
  if v_row.excuse_status is not null then
    raise exception 'An excuse was already sent for this session';
  end if;

  update public.coach_session_attendance
  set excuse_reason = v_reason,
      excuse_submitted_at = now(),
      excuse_status = 'pending'
  where id = v_row.id;

  insert into public.notifications (recipient_profile_id, type, title, body, related_id)
  select id, 'coach_excuse', 'عذر غياب جديد من مدرب', v_reason, v_row.id
  from public.profiles
  where role = 'admin' and is_active;
end;
$$;

-- ------------------------------------------------------------
-- Admin: accept or reject an excuse
-- ------------------------------------------------------------
create function public.admin_decide_excuse(p_id uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can decide on excuses';
  end if;
  if p_status not in ('approved', 'rejected') then
    raise exception 'Invalid status';
  end if;

  update public.coach_session_attendance
  set excuse_status = p_status,
      excuse_decided_by = auth.uid(),
      excuse_decided_at = now()
  where id = p_id and excuse_status is not null;

  if not found then
    raise exception 'Excuse not found';
  end if;
end;
$$;

-- ------------------------------------------------------------
-- Swimmer: "I'm coming" / "I can't come" (and undo)
-- ------------------------------------------------------------
create function public.swimmer_set_response(
  p_session_key text,
  p_session_date date,
  p_group_id integer,
  p_starts_at timestamptz,
  p_response text
)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.my_swimmer_ids()) then
    raise exception 'Not allowed';
  end if;
  if p_response not in ('confirmed', 'declined') then
    raise exception 'Invalid response';
  end if;

  insert into public.swimmer_session_responses
    (swimmer_profile_id, session_key, session_date, group_id, starts_at, response)
  values
    (auth.uid(), p_session_key, p_session_date, p_group_id, p_starts_at, p_response)
  on conflict (swimmer_profile_id, session_key)
  do update set response = excluded.response, responded_at = now();
end;
$$;

create function public.swimmer_clear_response(p_session_key text)
returns void language sql security definer set search_path = '' as $$
  delete from public.swimmer_session_responses
  where swimmer_profile_id = auth.uid() and session_key = p_session_key;
$$;

revoke execute on function
  public.coach_set_attendance(text, date, integer, timestamptz, text),
  public.coach_submit_excuse(text, date, integer, timestamptz, text),
  public.admin_decide_excuse(uuid, text),
  public.swimmer_set_response(text, date, integer, timestamptz, text),
  public.swimmer_clear_response(text)
from public, anon;
grant execute on function
  public.coach_set_attendance(text, date, integer, timestamptz, text),
  public.coach_submit_excuse(text, date, integer, timestamptz, text),
  public.admin_decide_excuse(uuid, text),
  public.swimmer_set_response(text, date, integer, timestamptz, text),
  public.swimmer_clear_response(text)
to authenticated;
