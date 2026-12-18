create function public.my_swimmer_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select s.id from public.swimmers s
  join public.profiles p on p.id = auth.uid() and p.is_active
  where s.profile_id = p.id
     or exists (select 1 from public.swimmer_guardians g
                where g.swimmer_id = s.id and g.guardian_profile_id = p.id);
$$;

create function public.my_coach_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select c.id from public.coaches c
  join public.profiles p on p.id = c.profile_id
  where p.id = auth.uid() and p.is_active and c.is_active;
$$;

create function public.my_coach_session_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select id from public.training_sessions where coach_id = public.my_coach_id();
$$;

create function public.my_coach_swimmer_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select e.swimmer_id from public.session_enrollments e
  join public.training_sessions t on t.id = e.training_session_id
  where t.coach_id = public.my_coach_id() and e.status <> 'cancelled';
$$;

create function public.my_booked_session_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select training_session_id from public.session_enrollments
  where swimmer_id in (select public.my_swimmer_ids());
$$;

revoke execute on function public.my_swimmer_ids(), public.my_coach_id(),
  public.my_coach_session_ids(), public.my_coach_swimmer_ids(),
  public.my_booked_session_ids() from public, anon;
grant execute on function public.my_swimmer_ids(), public.my_coach_id(),
  public.my_coach_session_ids(), public.my_coach_swimmer_ids(),
  public.my_booked_session_ids() to authenticated;

create policy own_read on profiles for select to authenticated
  using (id = auth.uid());
create policy own_read on coaches for select to authenticated
  using (profile_id = auth.uid());
create policy own_read on swimmers for select to authenticated
  using (id in (select public.my_swimmer_ids())
      or id in (select public.my_coach_swimmer_ids()));
create policy own_read on swimmer_guardians for select to authenticated
  using (swimmer_id in (select public.my_swimmer_ids()));
create policy own_read on subscriptions for select to authenticated
  using (swimmer_id in (select public.my_swimmer_ids()));
create policy own_read on subscription_payments for select to authenticated
  using (exists (select 1 from subscriptions s where s.id = subscription_id));
create policy own_read on training_sessions for select to authenticated
  using (coach_id = public.my_coach_id()
      or id in (select public.my_booked_session_ids())
      or (status = 'scheduled' and starts_at > now()
          and exists (select public.my_swimmer_ids())));
create policy own_read on session_enrollments for select to authenticated
  using (swimmer_id in (select public.my_swimmer_ids())
      or training_session_id in (select public.my_coach_session_ids()));
create policy own_read on attendance for select to authenticated
  using (exists (select 1 from session_enrollments e where e.id = enrollment_id));
create policy own_read on session_feedback for select to authenticated
  using (exists (select 1 from session_enrollments e where e.id = enrollment_id));
create policy own_read on makeup_requests for select to authenticated
  using (exists (select 1 from session_enrollments e
                 where e.id = original_enrollment_id
                   and e.swimmer_id in (select public.my_swimmer_ids())));
create policy own_read on coach_payments for select to authenticated
  using (coach_id = public.my_coach_id());
create policy own_read on complaints for select to authenticated
  using (submitted_by = auth.uid() or assigned_to = auth.uid());
create policy own_read on notifications for select to authenticated
  using (recipient_profile_id = auth.uid());
create policy coach_read on training_session_notes for select to authenticated
  using (training_session_id in (select public.my_coach_session_ids()));