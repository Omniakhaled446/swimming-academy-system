create table public.portal_makeup_requests (
  id uuid primary key default gen_random_uuid(),
  swimmer_profile_id uuid not null references public.profiles (id) on delete restrict,
  missed_session_key text not null,
  missed_session_date date not null,
  missed_group_id integer not null check (missed_group_id between 1 and 12),
  requested_session_date date not null,
  requested_group_id integer not null check (requested_group_id between 1 and 12),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (date_trunc('month', requested_session_date::timestamp) =
         date_trunc('month', missed_session_date::timestamp))
);

create unique index portal_makeup_one_open_request
  on public.portal_makeup_requests (swimmer_profile_id, missed_session_key)
  where status in ('pending', 'approved');
create index portal_makeup_requests_status_created_idx
  on public.portal_makeup_requests (status, created_at desc);

alter table public.portal_makeup_requests enable row level security;
grant select on public.portal_makeup_requests to authenticated;
grant all on public.portal_makeup_requests to service_role;

create policy admin_select on public.portal_makeup_requests for select to authenticated
  using (public.is_admin());
create policy own_read on public.portal_makeup_requests for select to authenticated
  using (swimmer_profile_id = auth.uid());

create trigger set_updated_at before update on public.portal_makeup_requests
  for each row execute function public.set_updated_at();

create function public.submit_portal_makeup_request(
  p_missed_session_key text,
  p_missed_session_date date,
  p_missed_group_id integer,
  p_requested_session_date date,
  p_requested_group_id integer
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_name text;
  v_today date;
  v_timezone text;
begin
  if p_missed_session_key is null
     or p_missed_session_date is null
     or p_requested_session_date is null
     or p_missed_group_id is null
     or p_requested_group_id is null then
    raise exception 'All makeup session details are required';
  end if;

  select full_name into v_name from public.profiles
  where id = auth.uid() and role = 'swimmer' and is_active;
  if not found then
    raise exception 'Only active swimmer accounts can submit a makeup request';
  end if;

  if p_missed_group_id not between 1 and 12
     or p_requested_group_id not between 1 and 12 then
    raise exception 'Invalid group';
  end if;
  if p_missed_session_key <>
     (p_missed_session_date::text || '-' || p_missed_group_id::text) then
    raise exception 'Invalid missed session';
  end if;
  if date_trunc('month', p_requested_session_date::timestamp) <>
        date_trunc('month', p_missed_session_date::timestamp) then
    raise exception 'The requested session must be in the same month';
  end if;

  v_timezone := coalesce(
    (select timezone from public.academy_settings limit 1),
    'Africa/Cairo'
  );
  v_today := (now() at time zone v_timezone)::date;
  if p_requested_session_date < v_today then
    raise exception 'The requested session must be today or later';
  end if;

  begin
    insert into public.portal_makeup_requests (
      swimmer_profile_id,
      missed_session_key,
      missed_session_date,
      missed_group_id,
      requested_session_date,
      requested_group_id
    )
    values (
      auth.uid(),
      p_missed_session_key,
      p_missed_session_date,
      p_missed_group_id,
      p_requested_session_date,
      p_requested_group_id
    )
    returning id into v_id;
  exception when unique_violation then
    raise exception 'An open makeup request already exists for this session';
  end;

  insert into public.notifications (recipient_profile_id, type, title, body, related_id)
  select id, 'portal_makeup_request', 'طلب تعويض جديد',
         v_name || ' طلب تعويضًا لحصة بتاريخ ' || p_missed_session_date::text,
         v_id
  from public.profiles
  where role = 'admin' and is_active;

  return v_id;
end;
$$;

create function public.review_portal_makeup_request(
  p_request_id uuid,
  p_status text,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_request public.portal_makeup_requests;
  v_title text;
begin
  if not public.is_admin() then
    raise exception 'Only admins can review makeup requests';
  end if;
  if p_status is null or p_status not in ('approved', 'rejected') then
    raise exception 'Invalid status';
  end if;

  select * into v_request from public.portal_makeup_requests
  where id = p_request_id for update;
  if not found or v_request.status <> 'pending' then
    raise exception 'Request is not pending';
  end if;

  update public.portal_makeup_requests
  set status = p_status,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      review_notes = nullif(trim(p_notes), ''),
      updated_at = now()
  where id = p_request_id;

  v_title := case when p_status = 'approved'
    then 'تمت الموافقة على طلب التعويض'
    else 'تم رفض طلب التعويض'
  end;
  insert into public.notifications (recipient_profile_id, type, title, related_id)
  values (v_request.swimmer_profile_id, 'portal_makeup_decision', v_title, p_request_id);
end;
$$;

revoke execute on function
  public.submit_portal_makeup_request(text, date, integer, date, integer),
  public.review_portal_makeup_request(uuid, text, text)
from public, anon;
grant execute on function
  public.submit_portal_makeup_request(text, date, integer, date, integer),
  public.review_portal_makeup_request(uuid, text, text)
to authenticated;
