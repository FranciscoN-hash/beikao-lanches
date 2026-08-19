/*
  # Papel de administrador (ADM) + política de acesso

  1. Nova tabela `user_roles`
     - `user_id` (uuid, FK auth.users, PK)
     - `role` ('customer' | 'admin')
  2. Função `public.is_admin()` (SECURITY DEFINER) para checar o papel
     sem causar recursão de RLS.
  3. Políticas adicionais de leitura/escrita para ADM nas tabelas
     de pedidos e configurações da loja.

  Importante: nenhuma policy de cliente existente é removida.
  As policies de ADM são somadas (RLS é permissivo/OR).
*/

create table if not exists user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table user_roles enable row level security;

create policy "select_own_role" on user_roles
  for select to authenticated
  using (user_id = auth.uid());

-- Função auxiliar: evita recursão de RLS ao checar admin em outras tabelas
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- ADM enxerga e atualiza TODOS os pedidos (além do próprio dono, já coberto)
create policy "admin_select_orders" on orders
  for select to authenticated
  using (public.is_admin());

create policy "admin_update_orders" on orders
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin_select_order_items" on order_items
  for select to authenticated
  using (public.is_admin());

create policy "admin_select_order_item_addons" on order_item_addons
  for select to authenticated
  using (public.is_admin());

create policy "admin_select_order_status_history" on order_status_history
  for select to authenticated
  using (public.is_admin());

create policy "admin_insert_order_status_history" on order_status_history
  for insert to authenticated
  with check (public.is_admin());

-- ADM enxerga perfis (para exibir nome/telefone do cliente no painel)
create policy "admin_select_profiles" on profiles
  for select to authenticated
  using (public.is_admin());

-- ADM pode alterar configurações da loja (ex: abrir/fechar)
create policy "admin_update_store_settings" on store_settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
