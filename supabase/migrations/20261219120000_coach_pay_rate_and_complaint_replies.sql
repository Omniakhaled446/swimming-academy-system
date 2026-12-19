create function public.get_my_coach_hourly_rate()
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select s.default_session_rate
  from public.academy_settings s
  where public.my_coach_id() is not null
  order by s.created_at
  limit 1;
$$;

revoke execute on function public.get_my_coach_hourly_rate() from public, anon;
grant execute on function public.get_my_coach_hourly_rate() to authenticated;

create function public.admin_respond_to_complaint(
  p_complaint_id uuid,
  p_status public.complaint_status,
  p_admin_response text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submitter_id uuid;
  v_previous_response text;
  v_response text := nullif(trim(p_admin_response), '');
begin
  if not public.is_admin() then
    raise exception 'Only admins can respond to complaints';
  end if;
  if length(v_response) > 1000 then
    raise exception 'Admin response must be at most 1000 characters';
  end if;

  select c.submitted_by, c.admin_response
    into v_submitter_id, v_previous_response
  from public.complaints c
  where c.id = p_complaint_id
  for update;
  if not found then
    raise exception 'Complaint not found';
  end if;

  update public.complaints
  set status = p_status,
      admin_response = v_response,
      updated_at = now()
  where id = p_complaint_id;

  if v_response is not null and v_response is distinct from v_previous_response then
    insert into public.notifications (
      recipient_profile_id,
      type,
      title,
      body,
      related_id
    )
    values (
      v_submitter_id,
      'complaint_response',
      'Complaint response',
      v_response,
      p_complaint_id
    );
  end if;
end;
$$;

revoke execute on function
  public.admin_respond_to_complaint(uuid, public.complaint_status, text)
  from public, anon;
grant execute on function
  public.admin_respond_to_complaint(uuid, public.complaint_status, text)
  to authenticated;
