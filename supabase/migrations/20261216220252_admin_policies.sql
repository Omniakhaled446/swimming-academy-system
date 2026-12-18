create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','coaches','swimmers','swimmer_guardians',
    'subscriptions','subscription_payments','training_sessions',
    'session_enrollments','attendance','makeup_requests','session_feedback',
    'academy_settings','coach_payments','complaints','follow_ups',
    'notifications','swimmer_notes','training_session_notes',
    'subscription_payment_notes'
  ]
  loop
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy admin_select on public.%I for select to authenticated using (public.is_admin())', t);
    execute format('create policy admin_insert on public.%I for insert to authenticated with check (public.is_admin())', t);
    execute format('create policy admin_update on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

grant delete on public.swimmer_guardians to authenticated;
create policy admin_delete on public.swimmer_guardians
  for delete to authenticated using (public.is_admin());