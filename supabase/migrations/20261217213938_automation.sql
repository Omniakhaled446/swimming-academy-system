create function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','coaches','swimmers','subscriptions','training_sessions',
    'session_enrollments','makeup_requests','session_feedback','complaints',
    'follow_ups','academy_settings','swimmer_notes','training_session_notes',
    'subscription_payment_notes'
  ]
  loop
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

create function public.expire_subscriptions()
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_today date;
  v_count integer;
begin
  v_today := (now() at time zone coalesce(
    (select timezone from public.academy_settings limit 1), 'Africa/Cairo'))::date;

  update public.subscriptions
  set status = 'expired'
  where status = 'active' and end_date < v_today;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function public.expire_subscriptions() from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'expire-subscriptions',
  '5 0 * * *',
  $$ select public.expire_subscriptions(); $$
);