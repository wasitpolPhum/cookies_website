alter table public.profiles alter column phone drop not null;
alter table public.profiles drop constraint if exists profiles_phone_key;
create unique index if not exists profiles_phone_unique_idx
  on public.profiles (phone)
  where phone is not null and phone <> '';

update auth.users
set email = 'admin@cookiehouse.shop',
    raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"email":"admin@cookiehouse.shop"}'::jsonb
where email = '0899999999@phone.cookiehouse.shop';

update auth.identities
set identity_data = identity_data || '{"email":"admin@cookiehouse.shop"}'::jsonb
where user_id = (select id from auth.users where email = 'admin@cookiehouse.shop');

update public.profiles
set email = 'admin@cookiehouse.shop'
where phone = '0899999999';

create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, first_name, last_name, phone, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'phone', '')), ''),
    case when new.email like '%@phone.cookiehouse.shop' then null else new.email end
  );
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
    update public.products set stock = stock - v_row.qty where id = v_prod.id;
  end loop;

  insert into public.order_events (order_id, status) values (v_id, 'pending');
  return v_id;
end $$;
