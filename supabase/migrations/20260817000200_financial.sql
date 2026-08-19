/*
  # Módulo Financeiro

  1. Nova tabela `financial_transactions` (livro caixa: entradas/saídas)
  2. Trigger que lança automaticamente uma ENTRADA quando um pedido
     é marcado como pago (evita lançamento manual duplicado — regra
     de negócio no banco, não na aplicação).
  3. RLS: acesso total apenas para ADM
*/

create table if not exists financial_transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  category text not null,
  description text,
  amount numeric(10,2) not null check (amount > 0),
  order_id uuid references orders(id) on delete set null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table financial_transactions enable row level security;

create policy "admin_all_financial_transactions" on financial_transactions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_financial_transactions_created_at on financial_transactions(created_at desc);
create index if not exists idx_financial_transactions_order on financial_transactions(order_id);

-- Lança receita automaticamente quando o pagamento do pedido muda para 'paid'
create or replace function public.log_order_income()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.payment_status = 'paid' and (old.payment_status is distinct from 'paid') then
    if not exists (
      select 1 from financial_transactions where order_id = new.id and type = 'income'
    ) then
      insert into financial_transactions (type, category, description, amount, order_id)
      values ('income', 'venda', 'Pedido #' || new.order_number, new.total, new.id);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_log_order_income on orders;
create trigger trg_log_order_income
  after update of payment_status on orders
  for each row execute function public.log_order_income();
