create index if not exists chat_messages_sender_id_idx on public.chat_messages (sender_id);

alter table public.products
  add column if not exists cost_price integer not null default 0 check (cost_price >= 0),
  add column if not exists low_stock_threshold integer not null default 10 check (low_stock_threshold >= 0);

do $$
declare
  v_con text;
begin
  for v_con in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'orders'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) like '%status%'
  loop
    execute format('alter table public.orders drop constraint %I', v_con);
  end loop;
end $$;

alter table public.orders
  add constraint orders_status_check
  check (status in ('pending', 'review', 'paid', 'preparing', 'packed', 'shipping', 'delivered', 'cancel_requested', 'cancelled'));

alter table public.orders
  add column if not exists cancel_reason text not null default '',
  add column if not exists prev_status text,
  add column if not exists tracking_note text not null default '',
  add column if not exists updated_at timestamptz not null default now();

grant update (status, admin_note, tracking_note, cancel_reason, prev_status, slip_path, slip_amount, slip_at, updated_at)
  on public.orders to authenticated;

create or replace function private.touch_orders_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at before update on public.orders
  for each row execute function private.touch_orders_updated_at();

create table if not exists public.inventory_logs (
  id bigint generated always as identity primary key,
  product_id text references public.products (id) on delete set null,
  product_name text not null,
  change_qty integer not null,
  stock_after integer not null,
  reason text not null default 'manual_adjust',
  note text not null default '',
  order_id text references public.orders (id) on delete set null,
  actor_email text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists inventory_logs_created_at_idx on public.inventory_logs (created_at desc);
create index if not exists inventory_logs_product_id_idx on public.inventory_logs (product_id);
create index if not exists inventory_logs_order_id_idx on public.inventory_logs (order_id) where order_id is not null;

alter table public.inventory_logs enable row level security;

drop policy if exists "inventory_logs_select_admin" on public.inventory_logs;
create policy "inventory_logs_select_admin" on public.inventory_logs for select to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "inventory_logs_insert_admin" on public.inventory_logs;
create policy "inventory_logs_insert_admin" on public.inventory_logs for insert to authenticated
  with check (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

revoke all on public.inventory_logs from anon, authenticated;
grant select, insert on public.inventory_logs to authenticated;

create table if not exists public.admin_logs (
  id bigint generated always as identity primary key,
  admin_id uuid references auth.users (id) on delete set null,
  admin_email text not null,
  action text not null,
  target_type text not null default '',
  target_id text not null default '',
  details text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists admin_logs_created_at_idx on public.admin_logs (created_at desc);
create index if not exists admin_logs_admin_id_idx on public.admin_logs (admin_id);

alter table public.admin_logs enable row level security;

drop policy if exists "admin_logs_select_admin" on public.admin_logs;
create policy "admin_logs_select_admin" on public.admin_logs for select to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "admin_logs_insert_admin" on public.admin_logs;
create policy "admin_logs_insert_admin" on public.admin_logs for insert to authenticated
  with check (
    (select auth.uid()) = admin_id
    and lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

revoke all on public.admin_logs from anon, authenticated;
grant select, insert on public.admin_logs to authenticated;

create table if not exists public.admin_permissions (
  email text primary key check (lower(email) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')),
  display_name text not null default '',
  role_label text not null default 'ผู้ดูแลหลัก',
  can_approve_slip boolean not null default true,
  can_manage_orders boolean not null default true,
  can_manage_products boolean not null default true,
  can_manage_stock boolean not null default true,
  can_chat boolean not null default true,
  can_manage_settings boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.admin_permissions (email, display_name, role_label)
values
  ('wasitphum.k@gmail.com', 'เจ้าของร้าน 1', 'ผู้ดูแลหลัก (Owner)'),
  ('pornphum.k@gmail.com',  'เจ้าของร้าน 2', 'ผู้ดูแลหลัก (Owner)')
on conflict (email) do nothing;

alter table public.admin_permissions enable row level security;

drop policy if exists "admin_perms_select_admin" on public.admin_permissions;
create policy "admin_perms_select_admin" on public.admin_permissions for select to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "admin_perms_update_admin" on public.admin_permissions;
create policy "admin_perms_update_admin" on public.admin_permissions for update to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

revoke all on public.admin_permissions from anon, authenticated;
grant select, update on public.admin_permissions to authenticated;

create or replace function private.on_order_status_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_item record;
  v_after integer;
  v_actor text := coalesce((select auth.jwt()) ->> 'email', 'system');
begin
  if old.status = 'cancelled' then
    raise exception 'order_already_cancelled';
  end if;
  insert into public.order_events (order_id, status) values (new.id, new.status);
  if new.status = 'cancelled' then
    for v_item in
      select oi.product_id, oi.name, oi.qty
      from public.order_items oi
      where oi.order_id = new.id and oi.product_id is not null
    loop
      update public.products
         set stock = stock + v_item.qty
       where id = v_item.product_id
      returning stock into v_after;
      if found then
        insert into public.inventory_logs (product_id, product_name, change_qty, stock_after, reason, note, order_id, actor_email)
        values (v_item.product_id, v_item.name, v_item.qty, v_after, 'order_cancelled', 'คืนสต็อกอัตโนมัติจากการยกเลิกออเดอร์', new.id, v_actor);
      end if;
    end loop;
  end if;
  return new;
end $$;

create or replace function public.place_order(
  p_address jsonb, p_pickup_date date, p_pickup_time text, p_note text, p_coupon text, p_items jsonb
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_prof public.profiles;
  v_set public.shop_settings;
  v_row record;
  v_prod public.products;
  v_after integer;
  v_sub integer := 0;
  v_pieces integer := 0;
  v_disc integer := 0;
  v_used integer;
  v_id text;
  v_coupon text := nullif(upper(trim(coalesce(p_coupon, ''))), '');
  v_time text := trim(coalesce(p_pickup_time, ''));
  v_phone text;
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
  if v_time = '' or not (
    v_time = any (v_set.times)
    or v_time = 'สะดวกทุกเวลา'
    or v_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  ) then
    raise exception 'invalid_time';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'empty_cart'; end if;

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

  perform pg_advisory_xact_lock(hashtext('day:' || p_pickup_date::text));
  select coalesce(sum(oi.qty * oi.pieces), 0) into v_used
    from public.orders o join public.order_items oi on oi.order_id = o.id
    where o.pickup_date = p_pickup_date and o.status <> 'cancelled';
  if v_used + v_pieces > v_set.capacity then raise exception 'day_full'; end if;

  if v_coupon = 'COOKIE10' then v_disc := round(v_sub * 0.10)::integer;
  elsif v_coupon = 'WELCOME20' then v_disc := least(20, v_sub);
  elsif v_coupon is not null then raise exception 'invalid_coupon';
  end if;

  v_phone := coalesce(nullif(v_prof.phone, ''), trim(p_address ->> 'phone'), '');
  v_id := 'CH' || to_char(now() at time zone 'Asia/Bangkok', 'YYMM') || lpad(nextval('public.order_seq')::text, 4, '0');
  insert into public.orders (id, user_id, customer_name, phone, subtotal, discount, coupon, shipping, total,
                             address, pickup_date, pickup_time, note)
  values (v_id, v_uid, v_prof.first_name || ' ' || v_prof.last_name, v_phone, v_sub, v_disc, v_coupon, 0,
          greatest(0, v_sub - v_disc), p_address, p_pickup_date, v_time, left(coalesce(p_note, ''), 500));

  for v_row in
    select e ->> 'id' as id, sum((e ->> 'qty')::integer) as qty
    from jsonb_array_elements(p_items) e group by 1 order by 1
  loop
    select * into v_prod from public.products where id = v_row.id;
    insert into public.order_items (order_id, product_id, name, flavor, cat, price, qty, pieces)
    values (v_id, v_prod.id, v_prod.name, v_prod.flavor, v_prod.cat, v_prod.price, v_row.qty, v_prod.pieces);
    update public.products set stock = stock - v_row.qty where id = v_prod.id returning stock into v_after;
    insert into public.inventory_logs (product_id, product_name, change_qty, stock_after, reason, note, order_id, actor_email)
    values (v_prod.id, v_prod.name, -v_row.qty, v_after, 'order_placed', 'ตัดสต็อกอัตโนมัติจากคำสั่งซื้อ', v_id, coalesce(v_prof.email, v_phone, 'customer'));
  end loop;

  insert into public.order_events (order_id, status) values (v_id, 'pending');
  return v_id;
end $$;

create or replace function public.request_cancel_order(p_id text, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_o public.orders;
  v_reason text := left(trim(coalesce(p_reason, '')), 500);
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if v_reason = '' then raise exception 'reason_required'; end if;
  select * into v_o from public.orders where id = p_id and user_id = v_uid for update;
  if not found or v_o.status not in ('pending', 'review', 'paid', 'preparing') then
    raise exception 'cannot_cancel';
  end if;
  update public.orders
     set prev_status = v_o.status,
         cancel_reason = v_reason,
         status = 'cancel_requested'
   where id = p_id;
end $$;

revoke execute on function public.request_cancel_order(text, text) from public, anon;
grant execute on function public.request_cancel_order(text, text) to authenticated;
