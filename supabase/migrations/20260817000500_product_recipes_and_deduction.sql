/*
  # Ficha técnica dos produtos + dedução automática de estoque

  1. Nova tabela `product_recipe_items` — quanto de cada insumo
     um produto consome (ex: 1 X-Bacon consome 0.15kg de pão, 1un de bacon).
  2. Trigger em `orders`: quando o pedido entra em "preparing" pela
     primeira vez, dá baixa automática no estoque de cada insumo
     usado nos itens do pedido (via stock_movements tipo 'out',
     reaproveitando o trigger que já atualiza current_quantity).

  Se um produto não tiver ficha técnica cadastrada, nada é deduzido
  para ele (a baixa é só para o que estiver configurado).
*/

create table if not exists product_recipe_items (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  stock_item_id uuid not null references stock_items(id) on delete cascade,
  quantity_per_unit numeric(12,3) not null check (quantity_per_unit > 0),
  created_at timestamptz not null default now(),
  unique (product_id, stock_item_id)
);

alter table product_recipe_items enable row level security;

create policy "admin_all_product_recipe_items" on product_recipe_items
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_product_recipe_items_product on product_recipe_items(product_id);

-- Dá baixa no estoque quando o pedido entra em preparo pela primeira vez
create or replace function public.deduct_stock_on_preparing()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  rec record;
begin
  if new.status = 'preparing' and (old.status is distinct from 'preparing') then
    for rec in
      select pri.stock_item_id, (pri.quantity_per_unit * oi.quantity) as total_qty
      from order_items oi
      join product_recipe_items pri on pri.product_id = oi.product_id
      where oi.order_id = new.id
    loop
      insert into stock_movements (stock_item_id, type, quantity, reason)
      values (rec.stock_item_id, 'out', rec.total_qty, 'Baixa automática — Pedido #' || new.order_number);
    end loop;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_deduct_stock_on_preparing on orders;
create trigger trg_deduct_stock_on_preparing
  after update of status on orders
  for each row execute function public.deduct_stock_on_preparing();
