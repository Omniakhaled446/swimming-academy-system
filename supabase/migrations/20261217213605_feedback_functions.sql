create function public.submit_feedback(
  p_enrollment_id uuid,
  p_progress_status text,
  p_note text default null,
  p_breathing smallint default null,
  p_kick smallint default null,
  p_arms smallint default null,
  p_level_progress smallint default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_enr public.session_enrollments;
  v_coach_id uuid;
  v_existed boolean;
begin
  select * into v_enr from public.session_enrollments
  where id = p_enrollment_id;
  if not found then
    raise exception 'Booking not found';
  end if;

  select coach_id into v_coach_id from public.training_sessions
  where id = v_enr.training_session_id;

  if not (public.is_admin() or v_coach_id = public.my_coach_id()) then
    raise exception 'Not allowed';
  end if;

  if v_enr.status <> 'attended' then
    raise exception 'Feedback is only for attended sessions';
  end if;

  select exists (select 1 from public.session_feedback
                 where enrollment_id = p_enrollment_id) into v_existed;

  insert into public.session_feedback
    (enrollment_id, note, progress_status, breathing, kick, arms, level_progress, created_by)
  values
    (p_enrollment_id, p_note, p_progress_status, p_breathing, p_kick, p_arms,
     p_level_progress, auth.uid())
  on conflict (enrollment_id) do update
  set note = excluded.note,
      progress_status = excluded.progress_status,
      breathing = excluded.breathing,
      kick = excluded.kick,
      arms = excluded.arms,
      level_progress = excluded.level_progress,
      updated_at = now();

  if not v_existed then
    insert into public.notifications (recipient_profile_id, type, title, related_id)
    select s.profile_id, 'feedback', 'ملاحظات الكابتن على الحصة', p_enrollment_id
    from public.swimmers s
    where s.id = v_enr.swimmer_id and s.profile_id is not null
    union
    select g.guardian_profile_id, 'feedback', 'ملاحظات الكابتن على الحصة', p_enrollment_id
    from public.swimmer_guardians g
    where g.swimmer_id = v_enr.swimmer_id;
  end if;
end;
$$;

create function public.mark_notification_read(p_id uuid)
returns void language sql security definer set search_path = '' as $$
  update public.notifications
  set read_at = now()
  where id = p_id and recipient_profile_id = auth.uid() and read_at is null;
$$;

revoke execute on function
  public.submit_feedback(uuid, text, text, smallint, smallint, smallint, smallint),
  public.mark_notification_read(uuid) from public, anon;
grant execute on function
  public.submit_feedback(uuid, text, text, smallint, smallint, smallint, smallint),
  public.mark_notification_read(uuid) to authenticated;