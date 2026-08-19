/*
  # Módulo de Motoboys (parceiros de entrega)

  1. Nova tabela `couriers` — cadastro de motoboys
  2. Nova tabela `order_deliveries` — vínculo pedido <-> motoboy,
     status da corrida e comissão
  3. RLS: acesso total apenas para ADM
*/

create table if not exists couriers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  cpf text,
  vehicle_plate text,
  commission_type text not null default 'per_delivery' check (commission_type in ('per_delivery', 'percentage')),
  commission_value numeric(10,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table couriers enable row level security;

create policy "admin_all_couriers" on couriers
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists order_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  courier_id uuid references couriers(id) on delete set null,
  status text not null default 'assigned' check (status in ('assigned', 'picked_up', 'delivered', 'cancelled')),
  commission_amount numeric(10,2),
  assigned_at timestamptz not null default now(),
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  unique (order_id)
);

alter table order_deliveries enable row level security;

create policy "admin_all_order_deliveries" on order_deliveries
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_order_deliveries_courier on order_deliveries(courier_id);
