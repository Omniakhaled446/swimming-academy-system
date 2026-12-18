-- ============================================================
-- A coach signs in with the same Supabase account as everyone else, so the
-- coach portal now reads who they are from that session instead of from the
-- browser. Coaches can read their own row (own_read) but cannot update it,
-- so this function lets the signed-in coach edit only their own name, phone
-- and date of birth. The email is the login and is not changed here.
-- ============================================================
create function public.update_my_coach_profile(
  p_full_name text,
  p_phone text,
  p_date_of_birth date
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_profile public.profiles%rowtype;
  v_name text := nullif(trim(p_full_name), '');
  v_phone text := nullif(trim(p_phone), '');
begin
  select * into v_profile from public.profiles where id = auth.uid() and is_active;
  if not found then
    raise exception 'Not signed in';
  end if;
  if v_profile.role <> 'coach' then
    raise exception 'Only coach accounts can update a coach profile';
  end if;
  if v_name is null then
    raise exception 'Full name is required';
  end if;

  update public.coaches
     set full_name = v_name,
         phone = v_phone,
         date_of_birth = p_date_of_birth
   where profile_id = v_profile.id;
  if not found then
    raise exception 'No coach record is linked to this account';
  end if;

  update public.profiles
     set full_name = v_name,
         phone = v_phone
   where id = v_profile.id;
end;
$$;

revoke execute on function public.update_my_coach_profile(text, text, date) from public, anon;
grant execute on function public.update_my_coach_profile(text, text, date) to authenticated;
