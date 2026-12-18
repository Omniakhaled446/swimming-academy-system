create function public.confirm_subscription_payment(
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
    (p_subscription_id, p_amount, p_method, 'paid', now(), auth.uid(), p_reference);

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

revoke execute on function public.confirm_subscription_payment(uuid, numeric, public.payment_method, text) from public, anon;
grant execute on function public.confirm_subscription_payment(uuid, numeric, public.payment_method, text) to authenticated;