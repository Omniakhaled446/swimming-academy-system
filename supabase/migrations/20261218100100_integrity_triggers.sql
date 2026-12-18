-- ============================================================
-- Role consistency (a plain FK cannot check a role value)
-- ============================================================
create function public.check_swimmer_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.profile_id is not null and not exists (
    select 1 from public.profiles where id = new.profile_id and role = 'swimmer') then
    raise exception 'Linked profile must have role swimmer';
  end if;
  return new;
end;
$$;

create function public.check_coach_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.profile_id is not null and not exists (
    select 1 from public.profiles where id = new.profile_id and role = 'coach') then
    raise exception 'Linked profile must have role coach';
  end if;
  return new;
end;
$$;

create function public.check_guardian_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.profiles where id = new.guardian_profile_id and role = 'guardian') then
    raise exception 'Linked profile must have role guardian';
  end if;
  return new;
end;
$$;

create trigger check_profile_role before insert or update of profile_id on public.swimmers
  for each row execute function public.check_swimmer_profile_role();
create trigger check_profile_role before insert or update of profile_id on public.coaches
  for each row execute function public.check_coach_profile_role();
create trigger check_profile_role before insert or update of guardian_profile_id on public.swimmer_guardians
  for each row execute function public.check_guardian_profile_role();

-- changing a profile's role must not break existing links
create function public.guard_profile_role_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.role is distinct from old.role then
    if new.role <> 'swimmer' and exists (select 1 from public.swimmers where profile_id = new.id) then
      raise exception 'This profile is linked to a swimmer record';
    end if;
    if new.role <> 'coach' and exists (select 1 from public.coaches where profile_id = new.id) then
      raise exception 'This profile is linked to a coach record';
    end if;
    if new.role <> 'guardian' and exists (select 1 from public.swimmer_guardians where guardian_profile_id = new.id) then
      raise exception 'This profile is linked to swimmers as a guardian';
    end if;
  end if;
  return new;
end;
$$;

create trigger guard_role_change before update of role on public.profiles
  for each row execute function public.guard_profile_role_change();

-- only active coaches get new sessions
create function public.check_session_coach_active()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.coach_id is distinct from old.coach_id then
    if not exists (select 1 from public.coaches where id = new.coach_id and is_active) then
      raise exception 'Coach is not active';
    end if;
  end if;
  return new;
end;
$$;

create trigger check_coach_active before insert or update of coach_id on public.training_sessions
  for each row execute function public.check_session_coach_active();

-- ============================================================
-- Automatic resolved_at / completed_at / completed_by
-- ============================================================
create function public.complaint_resolution_stamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status in ('resolved', 'closed') then
    new.resolved_at := coalesce(new.resolved_at, now());
  else
    new.resolved_at := null;
  end if;
  return new;
end;
$$;

create trigger resolution_stamp before update on public.complaints
  for each row execute function public.complaint_resolution_stamp();

create function public.follow_up_completion_stamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'completed' and old.status <> 'completed' then
    new.completed_at := now();
    new.completed_by := auth.uid();
  elsif new.status <> 'completed' then
    new.completed_at := null;
    new.completed_by := null;
  end if;
  return new;
end;
$$;

create trigger completion_stamp before update on public.follow_ups
  for each row execute function public.follow_up_completion_stamp();

-- ============================================================
-- Audit trail for sensitive tables
-- ============================================================
create function public.audit_row_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs (actor_id, action, table_name, record_id, old_data, new_data)
  values (
    auth.uid(), tg_op, tg_table_name,
    coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id'),
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','subscriptions','subscription_payments',
    'attendance','makeup_requests','coach_payments'
  ]
  loop
    execute format(
      'create trigger audit_ins_del after insert or delete on public.%I
       for each row execute function public.audit_row_change()', t);
    execute format(
      'create trigger audit_upd after update on public.%I
       for each row when (old.* is distinct from new.*)
       execute function public.audit_row_change()', t);
  end loop;
end $$;
