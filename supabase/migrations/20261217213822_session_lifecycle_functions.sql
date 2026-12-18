create function public.cancel_session(p_session_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_session public.training_sessions;
begin
  select * into v_session from public.training_sessions
  where id = p_session_id for update;
  if not found then
    raise exception 'Session not found';
  end if;

  if not (public.is_admin() or v_session.coach_id = public.my_coach_id()) then
    raise exception 'Not allowed';
  end if;

  if v_session.status <> 'scheduled' then
    raise exception 'Only scheduled sessions can be cancelled';
  end if;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select s.profile_id, 'booking', 'تم إلغاء الحصة', p_session_id
  from public.session_enrollments e
  join public.swimmers s on s.id = e.swimmer_id
  where e.training_session_id = p_session_id and e.status = 'booked'
    and s.profile_id is not null
  union
  select g.guardian_profile_id, 'booking', 'تم إلغاء الحصة', p_session_id
  from public.session_enrollments e
  join public.swimmer_guardians g on g.swimmer_id = e.swimmer_id
  where e.training_session_id = p_session_id and e.status = 'booked';

  update public.session_enrollments
  set status = 'cancelled', cancelled_at = now(), updated_at = now()
  where training_session_id = p_session_id and status = 'booked';

  update public.makeup_requests
  set status = 'cancelled', updated_at = now()
  where requested_session_id = p_session_id and status in ('pending', 'approved');

  update public.training_sessions
  set status = 'cancelled', updated_at = now()
  where id = p_session_id;
end;
$$;

create function public.complete_session(p_session_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_session public.training_sessions;
  v_rate numeric;
begin
  select * into v_session from public.training_sessions
  where id = p_session_id for update;
  if not found then
    raise exception 'Session not found';
  end if;

  if not (public.is_admin() or v_session.coach_id = public.my_coach_id()) then
    raise exception 'Not allowed';
  end if;

  if v_session.status <> 'scheduled' or v_session.ends_at > now() then
    raise exception 'Session cannot be completed yet';
  end if;

  if exists (select 1 from public.session_enrollments
             where training_session_id = p_session_id and status = 'booked') then
    raise exception 'Mark attendance for all bookings first';
  end if;

  if not exists (select 1 from public.session_enrollments
                 where training_session_id = p_session_id and status = 'attended') then
    raise exception 'No swimmer attended; cancel the session instead';
  end if;

  select default_session_rate into v_rate from public.academy_settings limit 1;
  if v_rate is null then
    raise exception 'Set the session rate in academy settings first';
  end if;

  insert into public.coach_payments (coach_id, training_session_id, session_rate, amount)
  values (v_session.coach_id, p_session_id, v_rate, v_rate);

  update public.training_sessions
  set status = 'completed', updated_at = now()
  where id = p_session_id;
end;
$$;

revoke execute on function public.cancel_session(uuid),
  public.complete_session(uuid) from public, anon;
grant execute on function public.cancel_session(uuid),
  public.complete_session(uuid) to authenticated;