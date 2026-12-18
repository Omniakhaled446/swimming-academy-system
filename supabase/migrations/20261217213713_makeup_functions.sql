create function public.request_makeup(
  p_original_enrollment_id uuid,
  p_requested_session_id uuid
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_enr public.session_enrollments;
  v_id uuid;
begin
  select * into v_enr from public.session_enrollments
  where id = p_original_enrollment_id;
  if not found then
    raise exception 'Booking not found';
  end if;

  if not (public.is_admin() or v_enr.swimmer_id in (select public.my_swimmer_ids())) then
    raise exception 'Not allowed';
  end if;

  if v_enr.status <> 'absent' or v_enr.makeup_of_enrollment_id is not null then
    raise exception 'Makeup is only available for an absence';
  end if;

  if not exists (select 1 from public.training_sessions
                 where id = p_requested_session_id
                   and status = 'scheduled' and starts_at > now()) then
    raise exception 'Requested session is not open for booking';
  end if;

  insert into public.makeup_requests
    (original_enrollment_id, requested_session_id, requested_by)
  values (p_original_enrollment_id, p_requested_session_id, auth.uid())
  returning id into v_id;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select id, 'makeup', 'طلب تعويض جديد', v_id
  from public.profiles where role = 'admin' and is_active;

  return v_id;
end;
$$;

create function public.review_makeup(
  p_request_id uuid,
  p_approve boolean,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_req public.makeup_requests;
  v_enr public.session_enrollments;
  v_session public.training_sessions;
  v_sub public.subscriptions;
  v_tz text;
  v_day date;
  v_taken integer;
  v_title text;
begin
  if not public.is_admin() then
    raise exception 'Only admins can review makeup requests';
  end if;

  select * into v_req from public.makeup_requests
  where id = p_request_id for update;
  if not found or v_req.status <> 'pending' then
    raise exception 'Request is not pending';
  end if;

  select * into v_enr from public.session_enrollments
  where id = v_req.original_enrollment_id;

  if p_approve then
    select * into v_session from public.training_sessions
    where id = v_req.requested_session_id for update;
    if v_session.status <> 'scheduled' or v_session.starts_at <= now() then
      raise exception 'Requested session is not open for booking';
    end if;

    select * into v_sub from public.subscriptions
    where id = v_enr.subscription_id for update;
    v_tz := coalesce((select timezone from public.academy_settings limit 1), 'Africa/Cairo');
    v_day := (v_session.starts_at at time zone v_tz)::date;
    if v_sub.status <> 'active' or v_day < v_sub.start_date or v_day > v_sub.end_date then
      raise exception 'Session is outside the subscription period';
    end if;

    select count(*) into v_taken from public.session_enrollments
    where training_session_id = v_session.id and status <> 'cancelled';
    if v_taken >= v_session.capacity then
      raise exception 'Session is full';
    end if;

    insert into public.session_enrollments
      (training_session_id, swimmer_id, subscription_id, makeup_of_enrollment_id)
    values
      (v_session.id, v_enr.swimmer_id, v_enr.subscription_id, v_enr.id);

    update public.makeup_requests
    set status = 'approved', reviewed_by = auth.uid(), reviewed_at = now(),
        review_notes = p_notes, updated_at = now()
    where id = p_request_id;
    v_title := 'تمت الموافقة على طلب التعويض';
  else
    update public.makeup_requests
    set status = 'rejected', reviewed_by = auth.uid(), reviewed_at = now(),
        review_notes = p_notes, updated_at = now()
    where id = p_request_id;
    v_title := 'تم رفض طلب التعويض';
  end if;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select s.profile_id, 'makeup', v_title, p_request_id
  from public.swimmers s where s.id = v_enr.swimmer_id and s.profile_id is not null
  union
  select g.guardian_profile_id, 'makeup', v_title, p_request_id
  from public.swimmer_guardians g where g.swimmer_id = v_enr.swimmer_id;
end;
$$;

revoke execute on function public.request_makeup(uuid, uuid),
  public.review_makeup(uuid, boolean, text) from public, anon;
grant execute on function public.request_makeup(uuid, uuid),
  public.review_makeup(uuid, boolean, text) to authenticated;