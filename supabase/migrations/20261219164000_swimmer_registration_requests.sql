create table public.swimmer_registration_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now()
);

create index swimmer_registration_requests_status_created_idx
  on public.swimmer_registration_requests (status, created_at desc);

alter table public.swimmer_registration_requests enable row level security;
grant select on public.swimmer_registration_requests to authenticated;
grant all on public.swimmer_registration_requests to service_role;

create policy admin_select on public.swimmer_registration_requests
  for select to authenticated using (public.is_admin());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_role public.user_role;
  v_name text;
  v_phone text;
begin
  v_role := case new.raw_user_meta_data ->> 'role'
              when 'guardian' then 'guardian'::public.user_role
              else 'swimmer'::public.user_role end;
  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'مستخدم'
  );
  v_phone := coalesce(nullif(new.raw_user_meta_data ->> 'phone', ''), new.phone);

  insert into public.profiles (id, full_name, phone, role, is_active)
  values (new.id, v_name, v_phone, v_role, v_role <> 'swimmer')
  on conflict (id) do nothing;

  if v_role = 'swimmer' then
    insert into public.swimmer_registration_requests (
      profile_id, full_name, email, phone
    )
    values (new.id, v_name, coalesce(new.email, ''), v_phone)
    on conflict (profile_id) do nothing;
  end if;

  return new;
end;
$$;

create function public.review_swimmer_registration_request(
  p_request_id uuid,
  p_status text,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_request public.swimmer_registration_requests;
begin
  if not public.is_admin() then
    raise exception 'Only admins can review swimmer registrations';
  end if;
  if p_status is null or p_status not in ('approved', 'rejected') then
    raise exception 'Invalid status';
  end if;

  select * into v_request
  from public.swimmer_registration_requests
  where id = p_request_id
  for update;
  if not found or v_request.status <> 'pending' then
    raise exception 'Registration request is not pending';
  end if;

  if p_status = 'approved' then
    update public.profiles
    set is_active = true, updated_at = now()
    where id = v_request.profile_id and role = 'swimmer';
    if not found then
      raise exception 'Swimmer profile was not found';
    end if;

    insert into public.swimmers (profile_id, full_name, phone, is_active)
    values (v_request.profile_id, v_request.full_name, v_request.phone, true)
    on conflict (profile_id) do update
      set full_name = excluded.full_name,
          phone = coalesce(excluded.phone, public.swimmers.phone),
          is_active = true,
          updated_at = now();
  end if;

  update public.swimmer_registration_requests
  set status = p_status,
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      review_notes = nullif(trim(p_notes), '')
  where id = p_request_id;
end;
$$;

revoke execute on function public.review_swimmer_registration_request(uuid, text, text)
  from public, anon;
grant execute on function public.review_swimmer_registration_request(uuid, text, text)
  to authenticated;
