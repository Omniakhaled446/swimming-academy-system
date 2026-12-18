create function public.book_session(
  p_session_id uuid,
  p_swimmer_id uuid,
  p_subscription_id uuid
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_session public.training_sessions;
  v_sub public.subscriptions;
  v_tz text;
  v_session_day date;
  v_used integer;
  v_taken integer;
  v_id uuid;
begin
  if not (public.is_admin() or p_swimmer_id in (select public.my_swimmer_ids())) then
    raise exception 'Not allowed to book for this swimmer';
  end if;

  select * into v_session from public.training_sessions
  where id = p_session_id for update;
  if not found or v_session.status <> 'scheduled' or v_session.starts_at <= now() then
    raise exception 'Session is not open for booking';
  end if;

  select * into v_sub from public.subscriptions
  where id = p_subscription_id for update;
  if not found or v_sub.swimmer_id <> p_swimmer_id or v_sub.status <> 'active' then
    raise exception 'No active subscription for this swimmer';
  end if;

  v_tz := coalesce((select timezone from public.academy_settings limit 1), 'Africa/Cairo');
  v_session_day := (v_session.starts_at at time zone v_tz)::date;
  if v_session_day < v_sub.start_date or v_session_day > v_sub.end_date then
    raise exception 'Session is outside the subscription period';
  end if;

  select count(*) into v_used from public.session_enrollments
  where subscription_id = p_subscription_id
    and status <> 'cancelled' and makeup_of_enrollment_id is null;
  if v_used >= v_sub.total_sessions then
    raise exception 'No sessions left in this subscription';
  end if;

  select count(*) into v_taken from public.session_enrollments
  where training_session_id = p_session_id and status <> 'cancelled';
  if v_taken >= v_session.capacity then
    raise exception 'Session is full';
  end if;

  insert into public.session_enrollments (training_session_id, swimmer_id, subscription_id)
  values (p_session_id, p_swimmer_id, p_subscription_id)
  returning id into v_id;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select s.profile_id, 'booking', 'تم حجز الحصة', v_id
  from public.swimmers s where s.id = p_swimmer_id and s.profile_id is not null
  union
  select g.guardian_profile_id, 'booking', 'تم حجز الحصة', v_id
  from public.swimmer_guardians g where g.swimmer_id = p_swimmer_id;

  return v_id;
end;
$$;

revoke execute on function public.book_session(uuid, uuid, uuid) from public, anon;
grant execute on function public.book_session(uuid, uuid, uuid) to authenticated;