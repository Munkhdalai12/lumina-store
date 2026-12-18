-- ==========================================================
-- Lumina Store — Supabase схем
-- Supabase → SQL Editor → New query → энэ файлыг бүтнээр нь хуулж Run дарна.
-- Дараа нь Authentication → Users хэсэгт админ хэрэглэгч (и-мэйл, нууц үг) үүсгээд:
--   insert into public.admins(user_id) select id from auth.users where email = 'таны@имэйл';
-- ==========================================================

create table if not exists public.products (
  id            text primary key,
  name          text not null,
  category      text not null check (category in ('bracelet','necklace','ring','earring','apparel')),
  price         integer not null check (price > 0),
  stock         integer not null default 0 check (stock >= 0),
  availability  text not null default 'ready' check (availability in ('ready','preorder')),
  preorder_days integer not null default 14,
  featured      boolean not null default false,
  active        boolean not null default true,
  material      text default '',
  sizes         jsonb not null default '[]',
  images        jsonb not null default '[]',   -- зургийн URL-ууд (Supabase Storage-д байршуулахыг зөвлөнө)
  description   text default '',
  created_at    timestamptz not null default now()
);

create table if not exists public.orders (
  code            text primary key,
  created_at      timestamptz not null default now(),
  status          text not null default 'new'
                  check (status in ('new','paid','preparing','shipping','delivered','cancelled')),
  customer        jsonb not null,               -- {name, phone, district, address, note}
  delivery_method text not null check (delivery_method in ('delivery','pickup')),
  payment_method  text not null default 'bank',
  items           jsonb not null,               -- [{productId, name, size, qty, price, fromStock}]
  subtotal        integer not null,
  delivery_fee    integer not null,
  total           integer not null,
  history         jsonb not null default '[]',
  restocked       boolean not null default false
);

-- ---------- Админ хэрэглэгчид ----------
-- Зөвхөн энэ хүснэгтэд бүртгэлтэй хэрэглэгч админ эрхтэй.
-- (Supabase Auth-д бүртгүүлсэн бүх хүн автоматаар админ болохгүй.)
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  -- Админ жагсаалтад байх ба 2 шаттай баталгаажуулалтаар (aal2) нэвтэрсэн байх шаардлагатай
  select exists (select 1 from admins where user_id = auth.uid())
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

drop policy if exists "admin reads admins" on public.admins;
create policy "admin reads admins" on public.admins for select to authenticated using (public.is_admin());

-- ---------- Row Level Security ----------
alter table public.products enable row level security;
alter table public.orders   enable row level security;

-- Хэн ч идэвхтэй барааг харна
drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products
  for select using (active = true);

-- Нэвтэрсэн админ бүх зүйлийг удирдана
drop policy if exists "admin all products" on public.products;
create policy "admin all products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin all orders" on public.orders;
create policy "admin all orders" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- Анхаар: зочин (anon) orders хүснэгтийг шууд унших/бичих эрхгүй.
-- Захиалга зөвхөн доорх функцуудаар дамжина.

-- ---------- Захиалга үүсгэх (үнэ, үлдэгдлийг сервер дээр шалгана) ----------
create or replace function public.place_order(
  p_customer jsonb, p_delivery_method text, p_payment_method text, p_lines jsonb
) returns text
language plpgsql security definer set search_path = public as $$
declare
  l jsonb; p products%rowtype; v_items jsonb := '[]'; v_sub int := 0; v_fee int := 0;
  v_code text; v_chars text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; i int; v_qty int;
begin
  if jsonb_array_length(coalesce(p_lines,'[]')) = 0 then raise exception 'Сагс хоосон байна'; end if;
  if coalesce(p_customer->>'phone','') !~ '^[6-9][0-9]{7}$' then raise exception 'Утасны дугаар буруу'; end if;

  for l in select * from jsonb_array_elements(p_lines) loop
    v_qty := (l->>'qty')::int;
    if v_qty is null or v_qty < 1 or v_qty > 20 then raise exception 'Тоо ширхэг буруу'; end if;
    select * into p from products where id = l->>'productId' and active for update;
    if not found then raise exception 'Бараа олдсонгүй'; end if;
    if p.availability = 'ready' then
      if p.stock < v_qty then raise exception '"%" барааны үлдэгдэл % ширхэг байна', p.name, p.stock; end if;
      update products set stock = stock - v_qty where id = p.id;
    end if;
    v_sub := v_sub + p.price * v_qty;
    v_items := v_items || jsonb_build_object('productId', p.id, 'name', p.name, 'size', coalesce(l->>'size',''),
      'qty', v_qty, 'price', p.price, 'fromStock', p.availability = 'ready');
  end loop;

  -- Хүргэлтийн төлбөр (config.js-тэй ижил байлгана)
  if p_delivery_method = 'pickup' or v_sub >= 300000 then v_fee := 0;
  elsif p_customer->>'district' = 'Орон нутаг' then v_fee := 10000;
  else v_fee := 5000; end if;

  loop
    v_code := 'LM-';
    for i in 1..6 loop v_code := v_code || substr(v_chars, 1 + floor(random()*length(v_chars))::int, 1); end loop;
    exit when not exists (select 1 from orders where code = v_code);
  end loop;

  insert into orders(code, status, customer, delivery_method, payment_method, items, subtotal, delivery_fee, total, history)
  values (v_code, 'new', p_customer, p_delivery_method, coalesce(p_payment_method,'bank'), v_items, v_sub, v_fee, v_sub + v_fee,
          jsonb_build_array(jsonb_build_object('status','new','at', now())));
  return v_code;
end $$;

-- ---------- Захиалга шалгах (код + утас таарвал л харуулна) ----------
create or replace function public.track_order(p_code text, p_phone text)
returns table(code text, status text, history jsonb, total int, subtotal int, delivery_fee int, items jsonb, created_at timestamptz)
language sql security definer set search_path = public as $$
  select o.code, o.status, o.history, o.total, o.subtotal, o.delivery_fee, o.items, o.created_at
  from orders o where o.code = upper(p_code) and o.customer->>'phone' = p_phone limit 1;
$$;

-- ---------- Төлөв солих (зөвхөн админ, цуцлахад үлдэгдэл буцаана) ----------
create or replace function public.set_order_status(p_code text, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare o orders%rowtype; it jsonb;
begin
  if not public.is_admin() then raise exception 'Эрх хүрэхгүй'; end if;
  select * into o from orders where code = p_code for update;
  if not found then raise exception 'Захиалга олдсонгүй'; end if;
  if o.status = p_status then return; end if;
  if p_status = 'cancelled' and not o.restocked then
    for it in select * from jsonb_array_elements(o.items) loop
      if (it->>'fromStock')::boolean then
        update products set stock = stock + (it->>'qty')::int where id = it->>'productId';
      end if;
    end loop;
    update orders set restocked = true where code = p_code;
  end if;
  update orders set status = p_status,
    history = history || jsonb_build_array(jsonb_build_object('status', p_status, 'at', now()))
  where code = p_code;
end $$;

-- Postgres анхдагчаар функцийг PUBLIC-д нээдэг тул эхлээд хаагаад, зөвхөн хэрэгтэйд нь олгоно
revoke execute on function public.place_order(jsonb, text, text, jsonb) from public;
revoke execute on function public.track_order(text, text) from public;
revoke execute on function public.set_order_status(text, text) from public, anon;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.place_order(jsonb, text, text, jsonb) to anon, authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
grant execute on function public.set_order_status(text, text) to authenticated;
grant execute on function public.is_admin() to authenticated;

-- ---------- Data API хандах эрх ----------
-- (Шинэ project-д "Grant API access to new tables automatically" унтраалттай байж болох тул тодорхой зааж өгнө)
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select on public.admins to authenticated;
