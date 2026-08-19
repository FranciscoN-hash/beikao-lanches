/*
# Beikão Lanches — Delivery Schema

Creates the complete database structure for a food delivery app.
*/

create extension if not exists "pgcrypto";

-- Friendly order number sequence
do $$ begin
  if not exists (select 1 from pg_sequences where sequencename = 'order_number_seq') then
    create sequence order_number_seq start 1000;
  end if;
end $$;

-- STORE SETTINGS
create table if not exists store_settings (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Beikão Lanches',
  tagline text not null default 'O melhor hambúrguer artesanal de Sorocaba',
  phone text not null default '(15) 99733-5779',
  whatsapp text not null default '5515997335779',
  address text not null default 'Av. Três de Março, 951 - Sorocaba/SP',
  opening_time time not null default '18:00',
  closing_time time not null default '23:00',
  open_days int[] not null default array[1,2,3,4,5,6],
  is_open boolean not null default true,
  delivery_enabled boolean not null default true,
  pickup_enabled boolean not null default true,
  min_order numeric(10,2) not null default 0,
  logo_url text,
  hero_image_url text,
  primary_color text not null default '#E63946',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table store_settings enable row level security;
drop policy if exists "anon_read_store_settings" on store_settings;
create policy "anon_read_store_settings" on store_settings
  for select to anon, authenticated using (true);

-- CATEGORIES
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  icon text,
  created_at timestamptz not null default now()
);
alter table categories enable row level security;
drop policy if exists "anon_read_categories" on categories;
create policy "anon_read_categories" on categories
  for select to anon, authenticated using (true);

-- ADDONS
create table if not exists addons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table addons enable row level security;
drop policy if exists "anon_read_addons" on addons;
create policy "anon_read_addons" on addons
  for select to anon, authenticated using (true);

-- PRODUCTS
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete set null,
  name text not null,
  description text,
  long_description text,
  price numeric(10,2) not null,
  old_price numeric(10,2),
  image_url text,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_promotion boolean not null default false,
  sort_order int not null default 0,
  calories int,
  prep_time int default 20,
  created_at timestamptz not null default now()
);
alter table products enable row level security;
drop policy if exists "anon_read_products" on products;
create policy "anon_read_products" on products
  for select to anon, authenticated using (true);
create index if not exists idx_products_category on products(category_id);
create index if not exists idx_products_available on products(is_available);
create index if not exists idx_products_promotion on products(is_promotion);

-- PRODUCT ADDONS
create table if not exists product_addons (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  addon_id uuid not null references addons(id) on delete cascade,
  is_required boolean not null default false,
  max_quantity int not null default 1,
  sort_order int not null default 0
);
alter table product_addons enable row level security;
drop policy if exists "anon_read_product_addons" on product_addons;
create policy "anon_read_product_addons" on product_addons
  for select to anon, authenticated using (true);
create index if not exists idx_product_addons_product on product_addons(product_id);

-- DELIVERY ZONES
create table if not exists delivery_zones (
  id uuid primary key default gen_random_uuid(),
  neighborhood text not null,
  city text not null default 'Sorocaba',
  fee numeric(10,2) not null default 0,
  estimated_time_min int not null default 40,
  estimated_time_max int not null default 50,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table delivery_zones enable row level security;
drop policy if exists "anon_read_delivery_zones" on delivery_zones;
create policy "anon_read_delivery_zones" on delivery_zones
  for select to anon, authenticated using (true);

-- COUPONS
create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null default 'percentage' check (discount_type in ('percentage','fixed')),
  discount_value numeric(10,2) not null default 0,
  min_order numeric(10,2) not null default 0,
  max_uses int,
  uses_count int not null default 0,
  valid_from timestamptz default now(),
  valid_until timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table coupons enable row level security;
drop policy if exists "anon_read_coupons" on coupons;
create policy "anon_read_coupons" on coupons
  for select to anon, authenticated using (true);

-- PROMOTIONS
create table if not exists promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_url text,
  product_id uuid references products(id) on delete set null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table promotions enable row level security;
drop policy if exists "anon_read_promotions" on promotions;
create policy "anon_read_promotions" on promotions
  for select to anon, authenticated using (true);

-- PROFILES
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table profiles enable row level security;
drop policy if exists "select_own_profile" on profiles;
create policy "select_own_profile" on profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "insert_own_profile" on profiles;
create policy "insert_own_profile" on profiles
  for insert to authenticated with check (auth.uid() = id);
drop policy if exists "update_own_profile" on profiles;
create policy "update_own_profile" on profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- ADDRESSES
create table if not exists addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null default 'Casa',
  zip_code text,
  street text not null,
  number text not null,
  complement text,
  neighborhood text not null,
  city text not null default 'Sorocaba',
  state text not null default 'SP',
  reference text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
alter table addresses enable row level security;
drop policy if exists "select_own_addresses" on addresses;
create policy "select_own_addresses" on addresses
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "insert_own_addresses" on addresses;
create policy "insert_own_addresses" on addresses
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "update_own_addresses" on addresses;
create policy "update_own_addresses" on addresses
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "delete_own_addresses" on addresses;
create policy "delete_own_addresses" on addresses
  for delete to authenticated using (auth.uid() = user_id);

-- ORDERS
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number int not null unique default nextval('order_number_seq'),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','preparing','ready','delivering','delivered','cancelled')),
  fulfillment_type text not null default 'delivery' check (fulfillment_type in ('delivery','pickup')),
  payment_method text not null check (payment_method in ('pix','credit','debit','cash')),
  payment_status text not null default 'pending' check (payment_status in ('pending','processing','paid','failed','cancelled','refunded')),
  subtotal numeric(10,2) not null default 0,
  delivery_fee numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  coupon_code text,
  address_id uuid references addresses(id) on delete set null,
  address_snapshot jsonb,
  estimated_time text,
  troco_for numeric(10,2),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table orders enable row level security;
drop policy if exists "select_own_orders" on orders;
create policy "select_own_orders" on orders
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "insert_own_orders" on orders;
create policy "insert_own_orders" on orders
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "update_own_orders" on orders;
create policy "update_own_orders" on orders
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists idx_orders_user on orders(user_id);
create index if not exists idx_orders_status on orders(status);

-- ORDER ITEMS
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  product_image text,
  unit_price numeric(10,2) not null,
  quantity int not null default 1,
  notes text,
  removed_ingredients text[],
  created_at timestamptz not null default now()
);
alter table order_items enable row level security;
drop policy if exists "select_own_order_items" on order_items;
create policy "select_own_order_items" on order_items
  for select to authenticated using (
    exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
  );
drop policy if exists "insert_own_order_items" on order_items;
create policy "insert_own_order_items" on order_items
  for insert to authenticated with check (
    exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
  );
create index if not exists idx_order_items_order on order_items(order_id);

-- ORDER ITEM ADDONS
create table if not exists order_item_addons (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references order_items(id) on delete cascade,
  addon_name text not null,
  addon_price numeric(10,2) not null default 0,
  quantity int not null default 1
);
alter table order_item_addons enable row level security;
drop policy if exists "select_own_order_item_addons" on order_item_addons;
create policy "select_own_order_item_addons" on order_item_addons
  for select to authenticated using (
    exists (
      select 1 from order_items
      join orders on orders.id = order_items.order_id
      where order_items.id = order_item_addons.order_item_id
        and orders.user_id = auth.uid()
    )
  );
drop policy if exists "insert_own_order_item_addons" on order_item_addons;
create policy "insert_own_order_item_addons" on order_item_addons
  for insert to authenticated with check (
    exists (
      select 1 from order_items
      join orders on orders.id = order_items.order_id
      where order_items.id = order_item_addons.order_item_id
        and orders.user_id = auth.uid()
    )
  );
create index if not exists idx_oia_order_item on order_item_addons(order_item_id);

-- ORDER STATUS HISTORY
create table if not exists order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);
alter table order_status_history enable row level security;
drop policy if exists "select_own_order_status_history" on order_status_history;
create policy "select_own_order_status_history" on order_status_history
  for select to authenticated using (
    exists (select 1 from orders where orders.id = order_status_history.order_id and orders.user_id = auth.uid())
  );
drop policy if exists "insert_own_order_status_history" on order_status_history;
create policy "insert_own_order_status_history" on order_status_history
  for insert to authenticated with check (
    exists (select 1 from orders where orders.id = order_status_history.order_id and orders.user_id = auth.uid())
  );
create index if not exists idx_osh_order on order_status_history(order_id);

-- NOTIFICATIONS
create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  order_id uuid references orders(id) on delete cascade,
  title text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table notifications enable row level security;
drop policy if exists "select_own_notifications" on notifications;
create policy "select_own_notifications" on notifications
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "update_own_notifications" on notifications;
create policy "update_own_notifications" on notifications
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "insert_own_notifications" on notifications;
create policy "insert_own_notifications" on notifications
  for insert to authenticated with check (auth.uid() = user_id);

-- PROFILE AUTO-CREATION
-- Ensures a profile exists even when email confirmation is enabled and
-- the client does not yet have an authenticated session.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    phone = excluded.phone;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Realtime (idempotent)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table orders;
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'order_status_history'
  ) then
    alter publication supabase_realtime add table order_status_history;
  end if;
end $$;
