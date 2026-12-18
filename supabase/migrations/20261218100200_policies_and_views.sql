-- coach can write internal notes only for their own sessions
create policy coach_insert on training_session_notes for insert to authenticated
  with check (training_session_id in (select public.my_coach_session_ids()));
create policy coach_update on training_session_notes for update to authenticated
  using (training_session_id in (select public.my_coach_session_ids()))
  with check (training_session_id in (select public.my_coach_session_ids()));

-- Coach names for swimmers/guardians (names only; phone and birth date stay private)
create view public.coach_directory as
select c.id, c.full_name
from public.coaches c
where public.is_admin()
   or public.my_coach_id() is not null
   or exists (select 1 from public.my_swimmer_ids());

-- Public academy settings (the coach pay rate is NOT exposed)
create view public.academy_public as
select academy_name, timezone, currency_code, cancellation_cutoff_hours,
       price_4_sessions, price_8_sessions
from public.academy_settings;

revoke all on public.coach_directory, public.academy_public from public, anon;
grant select on public.coach_directory, public.academy_public to authenticated;
grant all on public.coach_directory, public.academy_public to service_role;
