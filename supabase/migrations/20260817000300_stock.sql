/*
  # Módulo de Controle de Estoque

  1. Nova tabela `stock_items` (insumos/produtos de estoque)
  2. Nova tabela `stock_movements` (entradas, saídas e ajustes)
  3. Trigger que atualiza `stock_items.current_quantity` automaticamente
     a cada movimentação (operação atômica no banco).
  4. RLS: acesso total apenas para ADM
*/

create table if not exists stock_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  unit text not null default 'un' check (unit in ('un', 'kg', 'g', 'l', 'ml')),
  current_quantity numeric(12,3) not null default 0,
  min_quantity numeric(12,3) not null default 0,
  cost_per_unit numeric(10,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table stock_items enable row level security;

create policy "admin_all_stock_items" on stock_items
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists stock_movements (
  id uuid primary key default gen_random_uuid(),
  stock_item_id uuid not null references stock_items(id) on delete cascade,
  type text not null check (type in ('in', 'out', 'adjustment')),
  quantity numeric(12,3) not null,
  reason text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table stock_movements enable row level security;

create policy "admin_all_stock_movements" on stock_movements
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_stock_movements_item on stock_movements(stock_item_id);

-- Atualiza a quantidade atual do insumo de forma atômica a cada movimentação
create or replace function public.apply_stock_movement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.type = 'in' then
    update stock_items set current_quantity = current_quantity + new.quantity where id = new.stock_item_id;
  elsif new.type = 'out' then
    update stock_items set current_quantity = current_quantity - new.quantity where id = new.stock_item_id;
  elsif new.type = 'adjustment' then
    update stock_items set current_quantity = new.quantity where id = new.stock_item_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_apply_stock_movement on stock_movements;
create trigger trg_apply_stock_movement
  after insert on stock_movements
  for each row execute function public.apply_stock_movement();
