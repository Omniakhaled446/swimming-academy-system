create function public.respond_to_session(
  p_enrollment_id uuid,
  p_response text
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_enr public.session_enrollments;
  v_start timestamptz;
  v_cutoff integer;
begin
  if p_response not in ('confirmed', 'declined') then
    raise exception 'Invalid response';
  end if;

  select * into v_enr from public.session_enrollments
  where id = p_enrollment_id for update;
  if not found then
    raise exception 'Booking not found';
  end if;

  if not (public.is_admin() or v_enr.swimmer_id in (select public.my_swimmer_ids())) then
    raise exception 'Not allowed';
  end if;

  select starts_at into v_start from public.training_sessions
  where id = v_enr.training_session_id;
  if v_enr.status <> 'booked' or v_start <= now() then
    raise exception 'This booking can no longer be changed';
  end if;

  v_cutoff := coalesce(
    (select cancellation_cutoff_hours from public.academy_settings limit 1), 24);

  if p_response = 'declined' and v_start - now() >= make_interval(hours => v_cutoff) then
    update public.session_enrollments
    set status = 'cancelled', cancelled_at = now(),
        swimmer_response = 'declined', responded_at = now(), updated_at = now()
    where id = p_enrollment_id;
  else
    update public.session_enrollments
    set swimmer_response = p_response, responded_at = now(), updated_at = now()
    where id = p_enrollment_id;
  end if;
end;
$$;

create function public.mark_attendance(
  p_enrollment_id uuid,
  p_status public.attendance_status,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_enr public.session_enrollments;
  v_session public.training_sessions;
begin
  select * into v_enr from public.session_enrollments
  where id = p_enrollment_id for update;
  if not found then
    raise exception 'Booking not found';
  end if;

  select * into v_session from public.training_sessions
  where id = v_enr.training_session_id;

  if not (public.is_admin() or v_session.coach_id = public.my_coach_id()) then
    raise exception 'Not allowed';
  end if;

  if v_enr.status <> 'booked' then
    raise exception 'Attendance can only be marked for booked sessions';
  end if;

  if v_session.starts_at > now() then
    raise exception 'The session has not started yet';
  end if;

  insert into public.attendance (enrollment_id, status, marked_by, notes)
  values (p_enrollment_id, p_status, auth.uid(), p_notes);

  update public.session_enrollments
  set status = case when p_status = 'present'
                    then 'attended'::public.enrollment_status
                    else 'absent'::public.enrollment_status end,
      updated_at = now()
  where id = p_enrollment_id;
end;
$$;

revoke execute on function public.respond_to_session(uuid, text),
  public.mark_attendance(uuid, public.attendance_status, text) from public, anon;
grant execute on function public.respond_to_session(uuid, text),
  public.mark_attendance(uuid, public.attendance_status, text) to authenticated;