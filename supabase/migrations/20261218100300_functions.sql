-- ============================================================
-- Auto-create a profile for every new auth user.
-- The role can never be admin/coach from sign-up metadata:
-- only 'guardian' or 'swimmer' (default). Admin/coach roles are
-- granted later by an admin.
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_role public.user_role;
begin
  v_role := case new.raw_user_meta_data ->> 'role'
              when 'guardian' then 'guardian'::public.user_role
              else 'swimmer'::public.user_role end;

  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
             nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
             'مستخدم'),
    coalesce(nullif(new.raw_user_meta_data ->> 'phone', ''), new.phone),
    v_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgrelid = 'auth.users'::regclass
      and tgname = 'on_auth_user_created'
      and not tgisinternal
  ) then
    execute 'create trigger on_auth_user_created
      after insert on auth.users
      for each row execute function public.handle_new_user()';
  end if;
end;
$$;

-- ============================================================
-- Request a subscription (swimmer/guardian picks 4 or 8 sessions)
-- ============================================================
create function public.request_subscription(
  p_swimmer_id uuid,
  p_total_sessions integer,
  p_price numeric default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_swimmer public.swimmers;
  v_price numeric;
  v_id uuid;
begin
  if not (public.is_admin() or p_swimmer_id in (select public.my_swimmer_ids())) then
    raise exception 'Not allowed to subscribe for this swimmer';
  end if;

  if p_total_sessions not in (4, 8) then
    raise exception 'A subscription must be 4 or 8 sessions';
  end if;

  select * into v_swimmer from public.swimmers where id = p_swimmer_id;
  if not found or not v_swimmer.is_active then
    raise exception 'Swimmer is not active';
  end if;

  if exists (select 1 from public.subscriptions
             where swimmer_id = p_swimmer_id and status = 'pending_payment') then
    raise exception 'This swimmer already has a subscription awaiting payment';
  end if;

  if p_price is not null then
    if not public.is_admin() then
      raise exception 'Only admins can set a custom price';
    end if;
    v_price := p_price;
  else
    select case when p_total_sessions = 4 then price_4_sessions else price_8_sessions end
      into v_price from public.academy_settings limit 1;
  end if;

  if v_price is null then
    raise exception 'Subscription price is not set in academy settings';
  end if;

  insert into public.subscriptions (swimmer_id, subscription_number, total_sessions, price)
  values (p_swimmer_id,
          'SUB-' || lpad(nextval('public.subscription_number_seq')::text, 6, '0'),
          p_total_sessions, v_price)
  returning id into v_id;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select id, 'subscription', 'طلب اشتراك جديد', v_id
  from public.profiles
  where role = 'admin' and is_active and id <> auth.uid();

  return v_id;
end;
$$;

-- ============================================================
-- Confirm payment (now also works if a pending payment row exists)
-- ============================================================
create or replace function public.confirm_subscription_payment(
  p_subscription_id uuid,
  p_amount numeric,
  p_method public.payment_method,
  p_reference text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_sub public.subscriptions;
  v_today date;
begin
  if not public.is_admin() then
    raise exception 'Only admins can confirm payments';
  end if;

  select * into v_sub from public.subscriptions
  where id = p_subscription_id for update;

  if not found or v_sub.status <> 'pending_payment' then
    raise exception 'Subscription is not awaiting payment';
  end if;

  if p_amount is distinct from v_sub.price then
    raise exception 'Amount must equal the subscription price';
  end if;

  v_today := (now() at time zone coalesce(
    (select timezone from public.academy_settings limit 1), 'Africa/Cairo'))::date;

  insert into public.subscription_payments
    (subscription_id, amount, payment_method, status, paid_at, received_by, reference_number)
  values
    (p_subscription_id, p_amount, p_method, 'paid', now(), auth.uid(), p_reference)
  on conflict (subscription_id) do update
  set amount = excluded.amount,
      payment_method = excluded.payment_method,
      status = 'paid',
      paid_at = excluded.paid_at,
      received_by = excluded.received_by,
      reference_number = excluded.reference_number
  where public.subscription_payments.status <> 'paid';

  if not found then
    raise exception 'This subscription already has a confirmed payment';
  end if;

  update public.subscriptions
  set status = 'active', activated_at = now(),
      start_date = v_today, end_date = v_today + 34, updated_at = now()
  where id = p_subscription_id;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select s.profile_id, 'subscription', 'تم تفعيل الاشتراك', p_subscription_id
  from public.swimmers s
  where s.id = v_sub.swimmer_id and s.profile_id is not null
  union
  select g.guardian_profile_id, 'subscription', 'تم تفعيل الاشتراك', p_subscription_id
  from public.swimmer_guardians g
  where g.swimmer_id = v_sub.swimmer_id;
end;
$$;

-- ============================================================
-- Cancel a subscription (admin). Frees future bookings.
-- ============================================================
create function public.cancel_subscription(p_subscription_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_sub public.subscriptions;
begin
  if not public.is_admin() then
    raise exception 'Only admins can cancel subscriptions';
  end if;

  select * into v_sub from public.subscriptions
  where id = p_subscription_id for update;
  if not found or v_sub.status not in ('pending_payment', 'active') then
    raise exception 'Only pending or active subscriptions can be cancelled';
  end if;

  update public.session_enrollments e
  set status = 'cancelled', cancelled_at = now(), updated_at = now()
  from public.training_sessions t
  where e.subscription_id = p_subscription_id
    and e.status = 'booked'
    and t.id = e.training_session_id
    and t.starts_at > now();

  update public.makeup_requests
  set status = 'cancelled', updated_at = now()
  where status in ('pending', 'approved')
    and original_enrollment_id in (
      select id from public.session_enrollments where subscription_id = p_subscription_id);

  update public.subscription_payments
  set status = 'cancelled'
  where subscription_id = p_subscription_id and status = 'pending';

  update public.subscriptions
  set status = 'cancelled', updated_at = now()
  where id = p_subscription_id;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select s.profile_id, 'subscription', 'تم إلغاء الاشتراك', p_subscription_id
  from public.swimmers s
  where s.id = v_sub.swimmer_id and s.profile_id is not null
  union
  select g.guardian_profile_id, 'subscription', 'تم إلغاء الاشتراك', p_subscription_id
  from public.swimmer_guardians g
  where g.swimmer_id = v_sub.swimmer_id;
end;
$$;

-- ============================================================
-- Booking: adds swimmer-active check and a clear duplicate message
-- ============================================================
create or replace function public.book_session(
  p_session_id uuid,
  p_swimmer_id uuid,
  p_subscription_id uuid
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_session public.training_sessions;
  v_sub public.subscriptions;
  v_tz text;
  v_session_day date;
  v_used integer;
  v_taken integer;
  v_id uuid;
begin
  if not (public.is_admin() or p_swimmer_id in (select public.my_swimmer_ids())) then
    raise exception 'Not allowed to book for this swimmer';
  end if;

  if not exists (select 1 from public.swimmers where id = p_swimmer_id and is_active) then
    raise exception 'Swimmer is not active';
  end if;

  select * into v_session from public.training_sessions
  where id = p_session_id for update;
  if not found or v_session.status <> 'scheduled' or v_session.starts_at <= now() then
    raise exception 'Session is not open for booking';
  end if;

  select * into v_sub from public.subscriptions
  where id = p_subscription_id for update;
  if not found or v_sub.swimmer_id <> p_swimmer_id or v_sub.status <> 'active' then
    raise exception 'No active subscription for this swimmer';
  end if;

  v_tz := coalesce((select timezone from public.academy_settings limit 1), 'Africa/Cairo');
  v_session_day := (v_session.starts_at at time zone v_tz)::date;
  if v_session_day < v_sub.start_date or v_session_day > v_sub.end_date then
    raise exception 'Session is outside the subscription period';
  end if;

  if exists (select 1 from public.session_enrollments
             where training_session_id = p_session_id
               and swimmer_id = p_swimmer_id and status <> 'cancelled') then
    raise exception 'Swimmer is already booked in this session';
  end if;

  select count(*) into v_used from public.session_enrollments
  where subscription_id = p_subscription_id
    and status <> 'cancelled' and makeup_of_enrollment_id is null;
  if v_used >= v_sub.total_sessions then
    raise exception 'No sessions left in this subscription';
  end if;

  select count(*) into v_taken from public.session_enrollments
  where training_session_id = p_session_id and status <> 'cancelled';
  if v_taken >= v_session.capacity then
    raise exception 'Session is full';
  end if;

  insert into public.session_enrollments (training_session_id, swimmer_id, subscription_id)
  values (p_session_id, p_swimmer_id, p_subscription_id)
  returning id into v_id;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select s.profile_id, 'booking', 'تم حجز الحصة', v_id
  from public.swimmers s where s.id = p_swimmer_id and s.profile_id is not null
  union
  select g.guardian_profile_id, 'booking', 'تم حجز الحصة', v_id
  from public.swimmer_guardians g where g.swimmer_id = p_swimmer_id;

  return v_id;
end;
$$;

-- ============================================================
-- Swimmer response: cancelling a makeup booking now cancels its request
-- ============================================================
create or replace function public.respond_to_session(
  p_enrollment_id uuid,
  p_response text
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_enr public.session_enrollments;
  v_start timestamptz;
  v_cutoff integer;
begin
  if p_response not in ('confirmed', 'declined') then
    raise exception 'Invalid response';
  end if;

  select * into v_enr from public.session_enrollments
  where id = p_enrollment_id for update;
  if not found then
    raise exception 'Booking not found';
  end if;

  if not (public.is_admin() or v_enr.swimmer_id in (select public.my_swimmer_ids())) then
    raise exception 'Not allowed';
  end if;

  select starts_at into v_start from public.training_sessions
  where id = v_enr.training_session_id;
  if v_enr.status <> 'booked' or v_start <= now() then
    raise exception 'This booking can no longer be changed';
  end if;

  v_cutoff := coalesce(
    (select cancellation_cutoff_hours from public.academy_settings limit 1), 24);

  if p_response = 'declined' and v_start - now() >= make_interval(hours => v_cutoff) then
    update public.session_enrollments
    set status = 'cancelled', cancelled_at = now(),
        swimmer_response = 'declined', responded_at = now(), updated_at = now()
    where id = p_enrollment_id;

    if v_enr.makeup_of_enrollment_id is not null then
      update public.makeup_requests
      set status = 'cancelled', updated_at = now()
      where original_enrollment_id = v_enr.makeup_of_enrollment_id
        and requested_session_id = v_enr.training_session_id
        and status = 'approved';
    end if;
  else
    update public.session_enrollments
    set swimmer_response = p_response, responded_at = now(), updated_at = now()
    where id = p_enrollment_id;
  end if;
end;
$$;

-- ============================================================
-- Subscription completion (internal helper, works in both directions).
-- completed = every slot is fulfilled: all originals are attended,
-- or absent with a finished makeup, and nothing is still booked.
-- An absence without a finished makeup keeps the subscription active
-- (the swimmer may still request a makeup) until it expires.
-- ============================================================
create function public.refresh_subscription_status(p_subscription_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_sub public.subscriptions;
  v_done boolean;
  v_today date;
begin
  select * into v_sub from public.subscriptions
  where id = p_subscription_id for update;
  if not found or v_sub.status not in ('active', 'completed') then
    return;
  end if;

  select (
    (select count(*) from public.session_enrollments
      where subscription_id = p_subscription_id
        and status <> 'cancelled' and makeup_of_enrollment_id is null) = v_sub.total_sessions
    and not exists (
      select 1 from public.session_enrollments
      where subscription_id = p_subscription_id and status = 'booked')
    and not exists (
      select 1 from public.session_enrollments o
      where o.subscription_id = p_subscription_id
        and o.makeup_of_enrollment_id is null and o.status = 'absent'
        and not exists (
          select 1 from public.session_enrollments m
          where m.makeup_of_enrollment_id = o.id and m.status in ('attended', 'absent')))
  ) into v_done;

  if v_done and v_sub.status = 'active' then
    update public.subscriptions set status = 'completed', updated_at = now()
    where id = p_subscription_id;
  elsif not v_done and v_sub.status = 'completed' then
    v_today := (now() at time zone coalesce(
      (select timezone from public.academy_settings limit 1), 'Africa/Cairo'))::date;
    update public.subscriptions
    set status = case when end_date < v_today then 'expired'::public.subscription_status
                      else 'active'::public.subscription_status end,
        updated_at = now()
    where id = p_subscription_id;
  end if;
end;
$$;

revoke execute on function public.refresh_subscription_status(uuid)
  from public, anon, authenticated;

-- ============================================================
-- Mark attendance: only for scheduled sessions; refreshes subscription
-- ============================================================
create or replace function public.mark_attendance(
  p_enrollment_id uuid,
  p_status public.attendance_status,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_enr public.session_enrollments;
  v_session public.training_sessions;
begin
  select * into v_enr from public.session_enrollments
  where id = p_enrollment_id for update;
  if not found then
    raise exception 'Booking not found';
  end if;

  select * into v_session from public.training_sessions
  where id = v_enr.training_session_id;

  if not (public.is_admin() or v_session.coach_id = public.my_coach_id()) then
    raise exception 'Not allowed';
  end if;

  if v_session.status <> 'scheduled' then
    raise exception 'Attendance can only be marked for scheduled sessions; use correction for completed ones';
  end if;

  if v_enr.status <> 'booked' then
    raise exception 'Attendance can only be marked for booked sessions';
  end if;

  if v_session.starts_at > now() then
    raise exception 'The session has not started yet';
  end if;

  insert into public.attendance (enrollment_id, status, marked_by, notes)
  values (p_enrollment_id, p_status, auth.uid(), p_notes);

  update public.session_enrollments
  set status = case when p_status = 'present'
                    then 'attended'::public.enrollment_status
                    else 'absent'::public.enrollment_status end,
      updated_at = now()
  where id = p_enrollment_id;

  perform public.refresh_subscription_status(v_enr.subscription_id);
end;
$$;

-- ============================================================
-- Correct attendance (admin only, audited by trigger)
-- ============================================================
create function public.correct_attendance(
  p_enrollment_id uuid,
  p_status public.attendance_status,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_enr public.session_enrollments;
  v_att public.attendance;
  v_session public.training_sessions;
begin
  if not public.is_admin() then
    raise exception 'Only admins can correct attendance';
  end if;

  select * into v_enr from public.session_enrollments
  where id = p_enrollment_id for update;
  if not found then
    raise exception 'Booking not found';
  end if;

  select * into v_att from public.attendance
  where enrollment_id = p_enrollment_id for update;
  if not found then
    raise exception 'No attendance recorded for this booking yet';
  end if;

  if v_att.status = p_status then
    return;
  end if;

  select * into v_session from public.training_sessions
  where id = v_enr.training_session_id for update;

  if p_status = 'present' then
    if exists (select 1 from public.session_enrollments
               where makeup_of_enrollment_id = p_enrollment_id and status <> 'cancelled') then
      raise exception 'Cancel the makeup booking first';
    end if;
    update public.makeup_requests
    set status = 'cancelled', updated_at = now()
    where original_enrollment_id = p_enrollment_id and status = 'pending';
  end if;

  update public.attendance
  set status = p_status, marked_by = auth.uid(), marked_at = now(),
      notes = coalesce(p_notes, notes)
  where id = v_att.id;

  update public.session_enrollments
  set status = case when p_status = 'present'
                    then 'attended'::public.enrollment_status
                    else 'absent'::public.enrollment_status end,
      updated_at = now()
  where id = p_enrollment_id;

  -- a completed session with nobody attending must not keep coach pay
  if v_session.status = 'completed' and not exists (
       select 1 from public.session_enrollments
       where training_session_id = v_session.id and status = 'attended') then
    if exists (select 1 from public.coach_payments
               where training_session_id = v_session.id and status = 'paid') then
      raise exception 'Coach already paid for this session; adjust payroll manually first';
    end if;
    update public.coach_payments
    set status = 'void',
        notes = trim(both E'\n' from coalesce(notes, '') || E'\nVoided: attendance corrected')
    where training_session_id = v_session.id and status in ('pending', 'approved');
  end if;

  perform public.refresh_subscription_status(v_enr.subscription_id);
end;
$$;

-- ============================================================
-- Coach payment status changes (valid transitions only)
-- ============================================================
create function public.set_coach_payment_status(
  p_payment_id uuid,
  p_status public.coach_payment_status,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_pay public.coach_payments;
begin
  if not public.is_admin() then
    raise exception 'Only admins can change coach payments';
  end if;

  select * into v_pay from public.coach_payments
  where id = p_payment_id for update;
  if not found then
    raise exception 'Coach payment not found';
  end if;

  if not (
       (v_pay.status = 'pending'  and p_status in ('approved', 'void'))
    or (v_pay.status = 'approved' and p_status in ('paid', 'void', 'pending'))
  ) then
    raise exception 'Invalid status change from % to %', v_pay.status, p_status;
  end if;

  update public.coach_payments
  set status = p_status,
      paid_at = case when p_status = 'paid' then now() end,
      paid_by = case when p_status = 'paid' then auth.uid() end,
      notes = coalesce(p_notes, notes)
  where id = p_payment_id;
end;
$$;

-- ============================================================
-- Submit a complaint (swimmer / guardian / admin)
-- ============================================================
create function public.submit_complaint(
  p_swimmer_id uuid,
  p_subject text,
  p_description text
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and is_active) then
    raise exception 'Not allowed';
  end if;

  if coalesce(trim(p_subject), '') = '' or coalesce(trim(p_description), '') = '' then
    raise exception 'Subject and description are required';
  end if;

  if p_swimmer_id is not null
     and not (public.is_admin() or p_swimmer_id in (select public.my_swimmer_ids())) then
    raise exception 'Not allowed to submit a complaint for this swimmer';
  end if;

  insert into public.complaints (submitted_by, swimmer_id, subject, description)
  values (auth.uid(), p_swimmer_id, trim(p_subject), trim(p_description))
  returning id into v_id;

  insert into public.notifications (recipient_profile_id, type, title, related_id)
  select id, 'complaint', 'شكوى جديدة', v_id
  from public.profiles
  where role = 'admin' and is_active and id <> auth.uid();

  return v_id;
end;
$$;

-- ============================================================
-- Grants for the new public functions
-- ============================================================
revoke execute on function
  public.request_subscription(uuid, integer, numeric),
  public.cancel_subscription(uuid),
  public.correct_attendance(uuid, public.attendance_status, text),
  public.set_coach_payment_status(uuid, public.coach_payment_status, text),
  public.submit_complaint(uuid, text, text)
from public, anon;

grant execute on function
  public.request_subscription(uuid, integer, numeric),
  public.cancel_subscription(uuid),
  public.correct_attendance(uuid, public.attendance_status, text),
  public.set_coach_payment_status(uuid, public.coach_payment_status, text),
  public.submit_complaint(uuid, text, text)
to authenticated;
