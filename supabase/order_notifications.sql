-- Шинэ захиалгын мэдэгдэл (Supabase дээр аль хэдийн ажиллуулсан, энд хадгалалтын зорилгоор)
-- 1) Админ хуудсанд шууд мэдэгдэх
alter publication supabase_realtime add table public.orders;

-- 2) Telegram: orders INSERT -> order-notify Edge Function (pg_net), алдаа гарвал минут тутам дахин оролдоно (pg_cron)
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;
alter table public.orders add column if not exists notified_at timestamptz;
grant select, update on public.orders to service_role;

create or replace function public.notify_new_order() returns trigger
language plpgsql security definer set search_path = public, extensions as $$
begin
  perform net.http_post(
    url := 'https://gjrvpolcjgpwexulvvtp.supabase.co/functions/v1/order-notify',
    body := jsonb_build_object('code', new.code),
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 15000);
  return new;
exception when others then
  return new;
end $$;
revoke execute on function public.notify_new_order() from public, anon, authenticated;
drop trigger if exists orders_notify on public.orders;
create trigger orders_notify after insert on public.orders for each row execute function public.notify_new_order();

create or replace function public.retry_order_notifications() returns void
language plpgsql security definer set search_path = public, extensions as $$
declare r record;
begin
  for r in select code from orders
           where notified_at is null
             and created_at between now() - interval '9 minutes' and now() - interval '40 seconds'
           limit 10 loop
    perform net.http_post(
      url := 'https://gjrvpolcjgpwexulvvtp.supabase.co/functions/v1/order-notify',
      body := jsonb_build_object('code', r.code),
      headers := '{"Content-Type":"application/json"}'::jsonb,
      timeout_milliseconds := 15000);
  end loop;
end $$;
revoke execute on function public.retry_order_notifications() from public, anon, authenticated;
select cron.schedule('retry-order-notifications', '* * * * *', 'select public.retry_order_notifications()');

-- Edge Function secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (Supabase -> Edge Functions -> Secrets)
