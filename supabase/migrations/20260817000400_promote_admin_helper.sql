/*
  # Como promover um usuário a ADM

  Esta migration não faz nada sozinha — é só documentação.
  Depois que o usuário já existir (feito cadastro/login normal no app),
  rode manualmente no SQL Editor do Supabase:

  insert into user_roles (user_id, role)
  values ('COLE_AQUI_O_UUID_DO_USUARIO', 'admin')
  on conflict (user_id) do update set role = 'admin';

  O UUID do usuário fica em Authentication > Users no painel do Supabase.
*/
select 1;
