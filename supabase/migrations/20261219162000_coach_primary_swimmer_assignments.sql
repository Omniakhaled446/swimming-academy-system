create or replace function public.my_coach_swimmer_ids()
returns setof uuid language sql stable security definer set search_path = '' as $$
  select s.id
  from public.swimmers s
  where s.primary_coach_id = public.my_coach_id()
  union
  select e.swimmer_id
  from public.session_enrollments e
  join public.training_sessions t on t.id = e.training_session_id
  where t.coach_id = public.my_coach_id()
    and e.status <> 'cancelled';
$$;
