-- ============ The Cookie House : schema ============
create schema if not exists private;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  phone text not null unique,
  last_login_at timestamptz,
  last_seen timestamptz,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, first_name, last_name, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data ->> 'first_name', ''),
          coalesce(new.raw_user_meta_data ->> 'last_name', ''),
          coalesce(new.raw_user_meta_data ->> 'phone', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create policy "profiles_select_own" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);
create policy "profiles_select_admin" on public.profiles for select to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "profiles_update_own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (first_name, last_name, last_login_at, last_seen) on public.profiles to authenticated;

-- ---------- addresses ----------
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null,
  first_name text not null,
  last_name text not null,
  phone text not null,
  line text not null,
  sub_district text not null,
  district text not null,
  province text not null,
  zip text not null check (zip ~ '^[0-9]{5}$'),
  created_at timestamptz not null default now()
);
create index addresses_user_id_idx on public.addresses (user_id);
alter table public.addresses enable row level security;
create policy "addr_select_own" on public.addresses for select to authenticated using ((select auth.uid()) = user_id);
create policy "addr_insert_own" on public.addresses for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "addr_update_own" on public.addresses for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "addr_delete_own" on public.addresses for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.addresses from anon, authenticated;
grant select, insert, update, delete on public.addresses to authenticated;

-- ---------- products ----------
create table public.products (
  id text primary key,
  cat text not null check (cat in ('single', 'small', 'large')),
  name text not null,
  flavor text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  pieces integer not null default 1 check (pieces > 0),
  stock integer not null default 0 check (stock >= 0),
  allergens text[] not null default '{}',
  ingredients text not null default '',
  dough text not null default '#DDA864',
  chip text not null default '#4A2A1A',
  best boolean not null default false,
  active boolean not null default true,
  sort integer not null default 0
);
alter table public.products enable row level security;
create policy "products_select" on public.products for select to anon, authenticated
  using (active or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "products_insert_admin" on public.products for insert to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "products_update_admin" on public.products for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "products_delete_admin" on public.products for delete to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

-- ---------- shop settings (single row) ----------
create table public.shop_settings (
  id integer primary key default 1 check (id = 1),
  capacity integer not null default 80 check (capacity >= 0),
  lead_days integer not null default 1 check (lead_days between 0 and 14),
  closed_days integer[] not null default '{1}',
  times text[] not null default array['10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00'],
  auto_confirm_slip boolean not null default true
);
insert into public.shop_settings (id) values (1);
alter table public.shop_settings enable row level security;
create policy "settings_select" on public.shop_settings for select to anon, authenticated using (true);
create policy "settings_update_admin" on public.shop_settings for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
revoke all on public.shop_settings from anon, authenticated;
grant select on public.shop_settings to anon, authenticated;
grant update on public.shop_settings to authenticated;

-- ---------- orders ----------
create sequence public.order_seq;
create table public.orders (
  id text primary key,
  user_id uuid references auth.users (id) on delete set null,
  customer_name text not null,
  phone text not null,
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  coupon text,
  shipping integer not null default 0 check (shipping = 0),   -- จัดส่งฟรีทุกออเดอร์
  total integer not null check (total >= 0),
  address jsonb not null,
  pickup_date date not null,
  pickup_time text not null,
  note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'review', 'paid', 'delivered', 'cancelled')),
  slip_path text,
  slip_amount numeric(10, 2),
  slip_at timestamptz,
  created_at timestamptz not null default now()
);
create index orders_user_id_idx on public.orders (user_id);
create index orders_pickup_date_idx on public.orders (pickup_date);
create index orders_created_at_idx on public.orders (created_at desc);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders (id) on delete cascade,
  product_id text references public.products (id) on delete set null,
  name text not null,
  flavor text not null,
  cat text not null,
  price integer not null,
  qty integer not null check (qty > 0),
  pieces integer not null
);
create index order_items_order_id_idx on public.order_items (order_id);
create index order_items_product_id_idx on public.order_items (product_id);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders (id) on delete cascade,
  status text not null,
  at timestamptz not null default now()
);
create index order_events_order_id_idx on public.order_events (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;

create policy "orders_select_own" on public.orders for select to authenticated using ((select auth.uid()) = user_id);
create policy "orders_select_admin" on public.orders for select to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "orders_update_admin" on public.orders for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
-- items / events: มองเห็นได้เมื่อมองเห็นออเดอร์แม่ (ผ่าน RLS ของ orders)
create policy "items_select" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy "events_select" on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));

revoke all on public.orders, public.order_items, public.order_events from anon, authenticated;
grant select on public.orders, public.order_items, public.order_events to authenticated;
grant update (status) on public.orders to authenticated;

-- เปลี่ยนสถานะ: บันทึกประวัติ + คืนสต็อกเมื่อยกเลิก
create function private.on_order_status_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.status = 'cancelled' then
    raise exception 'order_already_cancelled';
  end if;
  insert into public.order_events (order_id, status) values (new.id, new.status);
  if new.status = 'cancelled' then
    update public.products p set stock = p.stock + oi.qty
      from public.order_items oi
      where oi.order_id = new.id and p.id = oi.product_id;
  end if;
  return new;
end $$;
create trigger orders_status_change after update of status on public.orders
  for each row when (old.status is distinct from new.status)
  execute function private.on_order_status_change();

-- ---------- reviews ----------
create table public.reviews (
  id bigint generated always as identity primary key,
  product_id text not null references public.products (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default '',
  rating integer not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index reviews_product_id_idx on public.reviews (product_id);
create index reviews_user_id_idx on public.reviews (user_id);
alter table public.reviews enable row level security;
create policy "reviews_select" on public.reviews for select to anon, authenticated using (true);
create policy "reviews_insert_own" on public.reviews for insert to authenticated with check ((select auth.uid()) = user_id);
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert (product_id, user_id, rating, body) on public.reviews to authenticated;

create function private.set_review_name() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  select first_name || ' ' || left(last_name, 1) || '.' into new.name from public.profiles where id = new.user_id;
  return new;
end $$;
create trigger reviews_set_name before insert on public.reviews
  for each row execute function private.set_review_name();

-- ---------- contact messages ----------
create table public.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 8 and 15),
  body text not null check (char_length(body) between 1 and 1000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "messages_insert" on public.messages for insert to anon, authenticated with check (true);
create policy "messages_select_admin" on public.messages for select to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "messages_update_admin" on public.messages for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
revoke all on public.messages from anon, authenticated;
grant insert (name, phone, body) on public.messages to anon, authenticated;
grant select on public.messages to authenticated;
grant update (handled) on public.messages to authenticated;

-- ---------- RPC: สั่งซื้อ (คิดราคา/สต็อก/คิวผลิต/ส่วนลด ที่ฝั่งเซิร์ฟเวอร์ทั้งหมด) ----------
create function public.place_order(
  p_address jsonb, p_pickup_date date, p_pickup_time text, p_note text, p_coupon text, p_items jsonb
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_prof public.profiles;
  v_set public.shop_settings;
  v_row record;
  v_prod public.products;
  v_sub integer := 0;
  v_pieces integer := 0;
  v_disc integer := 0;
  v_used integer;
  v_id text;
  v_coupon text := nullif(upper(trim(coalesce(p_coupon, ''))), '');
  v_key text;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select * into v_prof from public.profiles where id = v_uid;
  if not found then raise exception 'no_profile'; end if;
  select * into v_set from public.shop_settings where id = 1;

  foreach v_key in array array['first', 'last', 'phone', 'line', 'sub', 'dist', 'prov', 'zip'] loop
    if coalesce(trim(p_address ->> v_key), '') = '' then raise exception 'address_incomplete'; end if;
  end loop;
  if (p_address ->> 'zip') !~ '^[0-9]{5}$' then raise exception 'address_incomplete'; end if;

  if p_pickup_date is null or p_pickup_date < (now() at time zone 'Asia/Bangkok')::date + v_set.lead_days
     or p_pickup_date > (now() at time zone 'Asia/Bangkok')::date + 30 then
    raise exception 'invalid_date';
  end if;
  if extract(dow from p_pickup_date)::integer = any (v_set.closed_days) then raise exception 'shop_closed'; end if;
  if p_pickup_time is null or not (p_pickup_time = any (v_set.times)) then raise exception 'invalid_time'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'empty_cart'; end if;

  -- รอบที่ 1: ตรวจสต็อกและรวมยอด (ล็อกแถวสินค้า)
  for v_row in
    select e ->> 'id' as id, sum((e ->> 'qty')::integer) as qty
    from jsonb_array_elements(p_items) e group by 1 order by 1
  loop
    if v_row.qty <= 0 or v_row.qty > 99 then raise exception 'invalid_qty'; end if;
    select * into v_prod from public.products where id = v_row.id and active for update;
    if not found then raise exception 'product_unavailable'; end if;
    if v_prod.stock < v_row.qty then raise exception 'out_of_stock:%', v_prod.name; end if;
    v_sub := v_sub + v_prod.price * v_row.qty;
    v_pieces := v_pieces + v_prod.pieces * v_row.qty;
  end loop;

  -- กำลังผลิตต่อวัน
  perform pg_advisory_xact_lock(hashtext('day:' || p_pickup_date::text));
  select coalesce(sum(oi.qty * oi.pieces), 0) into v_used
    from public.orders o join public.order_items oi on oi.order_id = o.id
    where o.pickup_date = p_pickup_date and o.status <> 'cancelled';
  if v_used + v_pieces > v_set.capacity then raise exception 'day_full'; end if;

  -- ส่วนลด
  if v_coupon = 'COOKIE10' then v_disc := round(v_sub * 0.10)::integer;
  elsif v_coupon = 'WELCOME20' then v_disc := least(20, v_sub);
  elsif v_coupon is not null then raise exception 'invalid_coupon';
  end if;

  v_id := 'CH' || to_char(now() at time zone 'Asia/Bangkok', 'YYMM') || lpad(nextval('public.order_seq')::text, 4, '0');
  insert into public.orders (id, user_id, customer_name, phone, subtotal, discount, coupon, shipping, total,
                             address, pickup_date, pickup_time, note)
  values (v_id, v_uid, v_prof.first_name || ' ' || v_prof.last_name, v_prof.phone, v_sub, v_disc, v_coupon, 0,
          greatest(0, v_sub - v_disc), p_address, p_pickup_date, p_pickup_time, left(coalesce(p_note, ''), 500));

  for v_row in
    select e ->> 'id' as id, sum((e ->> 'qty')::integer) as qty
    from jsonb_array_elements(p_items) e group by 1 order by 1
  loop
    select * into v_prod from public.products where id = v_row.id;
    insert into public.order_items (order_id, product_id, name, flavor, cat, price, qty, pieces)
    values (v_id, v_prod.id, v_prod.name, v_prod.flavor, v_prod.cat, v_prod.price, v_row.qty, v_prod.pieces);
    update public.products set stock = stock - v_row.qty where id = v_prod.id;
  end loop;

  insert into public.order_events (order_id, status) values (v_id, 'pending');
  return v_id;
end $$;

-- ---------- RPC: ลูกค้ายกเลิกออเดอร์ที่ยังไม่ชำระ ----------
create function public.cancel_order(p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  update public.orders set status = 'cancelled'
   where id = p_id and user_id = v_uid and status = 'pending';
  if not found then raise exception 'cannot_cancel'; end if;
end $$;

-- ---------- RPC: แจ้งสลิป (ตรวจยอดที่แจ้งกับยอดออเดอร์) ----------
create function public.submit_slip(p_id text, p_path text, p_amount numeric) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_o public.orders;
  v_auto boolean;
  v_new text;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select * into v_o from public.orders where id = p_id and user_id = v_uid for update;
  if not found or v_o.status <> 'pending' then raise exception 'cannot_submit'; end if;
  if p_path is null or p_path not like v_uid::text || '/%' then raise exception 'invalid_slip'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'invalid_amount'; end if;
  select auto_confirm_slip into v_auto from public.shop_settings where id = 1;
  v_new := case when v_auto and abs(p_amount - v_o.total) < 0.01 then 'paid' else 'review' end;
  update public.orders set slip_path = p_path, slip_amount = p_amount, slip_at = now(), status = v_new where id = p_id;
  return v_new;
end $$;

-- ---------- RPC: ปริมาณที่จองแล้วต่อวัน (เฉพาะตัวเลขรวม ไม่เปิดเผยข้อมูลลูกค้า) ----------
create function public.day_usage(p_from date, p_to date) returns table (day date, pieces integer)
language sql stable security definer set search_path = '' as $$
  select o.pickup_date, coalesce(sum(oi.qty * oi.pieces), 0)::integer
  from public.orders o join public.order_items oi on oi.order_id = o.id
  where o.status <> 'cancelled' and o.pickup_date between p_from and p_to
    and (select auth.uid()) is not null
  group by o.pickup_date
$$;

revoke execute on function public.place_order(jsonb, date, text, text, text, jsonb) from public, anon;
revoke execute on function public.cancel_order(text) from public, anon;
revoke execute on function public.submit_slip(text, text, numeric) from public, anon;
revoke execute on function public.day_usage(date, date) from public, anon;
grant execute on function public.place_order(jsonb, date, text, text, text, jsonb) to authenticated;
grant execute on function public.cancel_order(text) to authenticated;
grant execute on function public.submit_slip(text, text, numeric) to authenticated;
grant execute on function public.day_usage(date, date) to authenticated;

-- ---------- Storage: สลิปโอนเงิน (private) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('slips', 'slips', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "slips_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'slips' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "slips_select_own_or_admin" on storage.objects for select to authenticated
  using (bucket_id = 'slips' and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'));

-- ---------- Realtime ----------
alter publication supabase_realtime add table public.orders;
