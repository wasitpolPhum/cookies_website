update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) - 'role'
where lower(coalesce(email, '')) not in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
  and raw_app_meta_data ? 'role';

delete from auth.sessions
where user_id in (
  select id from auth.users where lower(coalesce(email, '')) = 'admin@cookiehouse.shop'
);

update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where lower(coalesce(email, '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com');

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
  if lower(coalesce(new.email, '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com') then
    update auth.users
       set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
     where id = new.id;
  end if;
  return new;
end $$;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated
  using (
    (select auth.uid()) = id
    or (
      lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
      and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
  );

drop policy if exists "addr_select_own_or_admin" on public.addresses;
create policy "addr_select_own_or_admin" on public.addresses for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
      and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
  );

drop policy if exists "products_select" on public.products;
create policy "products_select" on public.products for select to anon, authenticated
  using (
    active
    or (
      lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
      and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
  );
drop policy if exists "products_insert_admin" on public.products;
create policy "products_insert_admin" on public.products for insert to authenticated
  with check (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "products_update_admin" on public.products;
create policy "products_update_admin" on public.products for update to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "products_delete_admin" on public.products;
create policy "products_delete_admin" on public.products for delete to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "settings_update_admin" on public.shop_settings;
create policy "settings_update_admin" on public.shop_settings for update to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin" on public.orders for select to authenticated
  using (
    (select auth.uid()) = user_id
    or (
      lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
      and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
  );
drop policy if exists "orders_update_admin" on public.orders;
create policy "orders_update_admin" on public.orders for update to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "messages_select_admin" on public.messages;
create policy "messages_select_admin" on public.messages for select to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "messages_update_admin" on public.messages;
create policy "messages_update_admin" on public.messages for update to authenticated
  using (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "chat_select" on public.chat_messages;
create policy "chat_select" on public.chat_messages for select to authenticated
  using (
    (select auth.uid()) = customer_id
    or (
      lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
      and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
  );
drop policy if exists "chat_insert" on public.chat_messages;
create policy "chat_insert" on public.chat_messages for insert to authenticated
  with check (
    (select auth.uid()) = sender_id and (
      (sender_role = 'customer' and (select auth.uid()) = customer_id)
      or (
        sender_role = 'admin'
        and lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
        and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
      )
    )
  );
drop policy if exists "chat_update_read" on public.chat_messages;
create policy "chat_update_read" on public.chat_messages for update to authenticated
  using (
    (select auth.uid()) = customer_id
    or (
      lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
      and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
  )
  with check (
    (select auth.uid()) = customer_id
    or (
      lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
      and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
  );

drop policy if exists "slips_select_own_or_admin" on storage.objects;
create policy "slips_select_own_or_admin" on storage.objects for select to authenticated
  using (
    bucket_id = 'slips' and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (
        lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
        and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
      )
    )
  );

drop policy if exists "products_img_insert_admin" on storage.objects;
create policy "products_img_insert_admin" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'products'
    and lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "products_img_update_admin" on storage.objects;
create policy "products_img_update_admin" on storage.objects for update to authenticated
  using (
    bucket_id = 'products'
    and lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'products'
    and lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );
drop policy if exists "products_img_delete_admin" on storage.objects;
create policy "products_img_delete_admin" on storage.objects for delete to authenticated
  using (
    bucket_id = 'products'
    and lower(coalesce((select auth.jwt()) ->> 'email', '')) in ('wasitphum.k@gmail.com', 'pornphum.k@gmail.com')
    and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );
