-- DEV ONLY - run in Supabase Dashboard -> SQL Editor. Not a migration.
--
-- Step 1: Dashboard -> Authentication -> Users -> Add user -> Create new user
--         (tick "Auto Confirm User") for:
--           coach@test.com     (choose a password)
--           swimmer@test.com   (choose a password)
--         The sign-up trigger gives both a profile with role 'swimmer'.
--
-- Step 2: run this script.

-- Coach: switch the role first, then add the coach record.
update public.profiles
   set role = 'coach', full_name = 'Karim Nabil'
 where id = (select id from auth.users where email = 'coach@test.com');

insert into public.coaches (profile_id, full_name)
select id, full_name from public.profiles
 where id = (select id from auth.users where email = 'coach@test.com')
on conflict (profile_id) do nothing;

-- Swimmer: keep the role, add the swimmer record.
update public.profiles
   set full_name = 'Ahmed Mohamed'
 where id = (select id from auth.users where email = 'swimmer@test.com');

insert into public.swimmers (profile_id, full_name)
select id, full_name from public.profiles
 where id = (select id from auth.users where email = 'swimmer@test.com')
on conflict (profile_id) do nothing;

-- Check: should list admin / coach / swimmer with their linked records.
select p.role, p.full_name, u.email, c.id as coach_id, s.id as swimmer_id
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.coaches c on c.profile_id = p.id
  left join public.swimmers s on s.profile_id = p.id
 order by p.role;
