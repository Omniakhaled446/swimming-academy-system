-- ============================================================
-- A swimmer who signs up gets a profile (handle_new_user) but no row in
-- `swimmers`, so they could not subscribe or book. The app calls this right
-- after sign-up to create the signed-in swimmer's own record.
-- Safe to call twice: it returns the existing record.
-- ============================================================
create function public.register_my_swimmer(
  p_full_name text default null,
  p_date_of_birth date default null,
  p_phone text default null,
  p_level text default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_profile public.profiles%rowtype;
  v_id uuid;
begin
  select * into v_profile from public.profiles where id = auth.uid() and is_active;
  if not found then
    raise exception 'Not signed in';
  end if;
  if v_profile.role <> 'swimmer' then
    raise exception 'Only swimmer accounts can create a swimmer record';
  end if;

  select id into v_id from public.swimmers where profile_id = v_profile.id;
  if v_id is not null then
    return v_id;
  end if;

  insert into public.swimmers (profile_id, full_name, date_of_birth, phone, level)
  values (
    v_profile.id,
    coalesce(nullif(trim(p_full_name), ''), v_profile.full_name),
    p_date_of_birth,
    coalesce(nullif(trim(p_phone), ''), v_profile.phone),
    nullif(trim(p_level), '')
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke execute on function public.register_my_swimmer(text, date, text, text) from public, anon;
grant execute on function public.register_my_swimmer(text, date, text, text) to authenticated;
