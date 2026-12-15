alter table public.products add column if not exists image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "products_img_select" on storage.objects;
create policy "products_img_select" on storage.objects for select to anon, authenticated
  using (bucket_id = 'products');

drop policy if exists "products_img_insert_admin" on storage.objects;
create policy "products_img_insert_admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'products' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "products_img_update_admin" on storage.objects;
create policy "products_img_update_admin" on storage.objects for update to authenticated
  using (bucket_id = 'products' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'products' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "products_img_delete_admin" on storage.objects;
create policy "products_img_delete_admin" on storage.objects for delete to authenticated
  using (bucket_id = 'products' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "addr_select_own" on public.addresses;
drop policy if exists "addr_select_own_or_admin" on public.addresses;
create policy "addr_select_own_or_admin" on public.addresses for select to authenticated
  using ((select auth.uid()) = user_id or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_select_admin" on public.profiles;
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated
  using ((select auth.uid()) = id or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "orders_select_own" on public.orders;
drop policy if exists "orders_select_admin" on public.orders;
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin" on public.orders for select to authenticated
  using ((select auth.uid()) = user_id or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

alter table public.orders add column if not exists admin_note text not null default '';
grant update (status, admin_note, slip_path, slip_amount, slip_at) on public.orders to authenticated;

update public.shop_settings set auto_confirm_slip = false where id = 1;

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  customer_id uuid not null references auth.users (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  sender_role text not null check (sender_role in ('customer', 'admin')),
  order_id text references public.orders (id) on delete set null,
  body text not null check (char_length(trim(body)) between 1 and 1500),
  read_by_admin boolean not null default false,
  read_by_customer boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_customer_created_idx on public.chat_messages (customer_id, created_at desc);
create index if not exists chat_messages_order_id_idx on public.chat_messages (order_id) where order_id is not null;

alter table public.chat_messages enable row level security;

drop policy if exists "chat_select" on public.chat_messages;
create policy "chat_select" on public.chat_messages for select to authenticated
  using ((select auth.uid()) = customer_id or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "chat_insert" on public.chat_messages;
create policy "chat_insert" on public.chat_messages for insert to authenticated
  with check (
    (select auth.uid()) = sender_id and (
      (sender_role = 'customer' and (select auth.uid()) = customer_id)
      or (sender_role = 'admin' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
    )
  );

drop policy if exists "chat_update_read" on public.chat_messages;
create policy "chat_update_read" on public.chat_messages for update to authenticated
  using ((select auth.uid()) = customer_id or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.uid()) = customer_id or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

revoke all on public.chat_messages from anon, authenticated;
grant select, insert on public.chat_messages to authenticated;
grant update (read_by_admin, read_by_customer) on public.chat_messages to authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'chat_messages') then
    alter publication supabase_realtime add table public.chat_messages;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'profiles') then
    alter publication supabase_realtime add table public.profiles;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;
