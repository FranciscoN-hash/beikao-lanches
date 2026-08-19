/*
  # Fichas técnicas dos produtos do cardápio Beikão

  Vincula cada produto aos insumos de estoque que ele consome por
  unidade vendida. Base para a baixa automática de estoque quando
  o pedido entra em "Em preparo".
*/

insert into product_recipe_items (product_id, stock_item_id, quantity_per_unit)
select p.id, s.id, v.qty::numeric
from (values
  -- Artesanais
  ('Beikão Artesanal'   , 'Pão Brioche'            , 1),
  ('Beikão Artesanal'   , 'Hambúrguer 180g'        , 1),
  ('Beikão Artesanal'   , 'Queijo Prato'           , 0.03),
  ('Beikão Artesanal'   , 'Bacon'                  , 0.03),
  ('Beikão Artesanal'   , 'Alface'                 , 0.02),
  ('Beikão Artesanal'   , 'Tomate'                 , 0.03),
  ('Beikão Artesanal'   , 'Molho da Casa'          , 0.02),

  ('Beikão Bacon Duplo' , 'Pão Brioche'            , 1),
  ('Beikão Bacon Duplo' , 'Hambúrguer 150g'        , 2),
  ('Beikão Bacon Duplo' , 'Queijo Cheddar'         , 0.04),
  ('Beikão Bacon Duplo' , 'Bacon'                  , 0.06),
  ('Beikão Bacon Duplo' , 'Cebola Caramelizada'    , 0.02),
  ('Beikão Bacon Duplo' , 'Molho Barbecue'         , 0.02),

  ('Beikão Costela'     , 'Pão Brioche'            , 1),
  ('Beikão Costela'     , 'Hambúrguer 180g'        , 1),
  ('Beikão Costela'     , 'Costela Bovina Desfiada', 0.08),
  ('Beikão Costela'     , 'Catupiry'               , 0.03),
  ('Beikão Costela'     , 'Bacon'                  , 0.03),

  ('Beikão Cheddar'     , 'Pão Brioche'            , 1),
  ('Beikão Cheddar'     , 'Hambúrguer 180g'        , 1),
  ('Beikão Cheddar'     , 'Queijo Cheddar'         , 0.04),
  ('Beikão Cheddar'     , 'Bacon'                  , 0.03),
  ('Beikão Cheddar'     , 'Cebola'                 , 0.02),

  -- Tradicionais
  ('X-Burguer'   , 'Pão Tradicional'  , 1),
  ('X-Burguer'   , 'Hambúrguer 120g'  , 1),
  ('X-Burguer'   , 'Queijo Prato'     , 0.025),
  ('X-Burguer'   , 'Alface'           , 0.02),
  ('X-Burguer'   , 'Tomate'           , 0.02),
  ('X-Burguer'   , 'Molho da Casa'    , 0.015),

  ('X-Bacon'     , 'Pão Tradicional'  , 1),
  ('X-Bacon'     , 'Hambúrguer 120g'  , 1),
  ('X-Bacon'     , 'Queijo Prato'     , 0.025),
  ('X-Bacon'     , 'Bacon'            , 0.03),
  ('X-Bacon'     , 'Alface'           , 0.02),
  ('X-Bacon'     , 'Tomate'           , 0.02),
  ('X-Bacon'     , 'Molho da Casa'    , 0.015),

  ('X-Tudo'      , 'Pão Tradicional'  , 1),
  ('X-Tudo'      , 'Hambúrguer 120g'  , 1),
  ('X-Tudo'      , 'Queijo Prato'     , 0.025),
  ('X-Tudo'      , 'Bacon'            , 0.03),
  ('X-Tudo'      , 'Ovo'              , 1),
  ('X-Tudo'      , 'Calabresa'        , 0.03),
  ('X-Tudo'      , 'Presunto'         , 0.03),
  ('X-Tudo'      , 'Alface'           , 0.02),
  ('X-Tudo'      , 'Tomate'           , 0.02),
  ('X-Tudo'      , 'Batata Palha'     , 0.02),

  ('X-Salada'    , 'Pão Tradicional'  , 1),
  ('X-Salada'    , 'Hambúrguer 120g'  , 1),
  ('X-Salada'    , 'Queijo Prato'     , 0.025),
  ('X-Salada'    , 'Alface'           , 0.03),
  ('X-Salada'    , 'Tomate'           , 0.03),
  ('X-Salada'    , 'Cebola'           , 0.01),
  ('X-Salada'    , 'Molho da Casa'    , 0.015),

  ('X-Calabresa' , 'Pão Tradicional'  , 1),
  ('X-Calabresa' , 'Hambúrguer 120g'  , 1),
  ('X-Calabresa' , 'Calabresa'        , 0.04),
  ('X-Calabresa' , 'Queijo Prato'     , 0.025),
  ('X-Calabresa' , 'Bacon'            , 0.03),
  ('X-Calabresa' , 'Molho da Casa'    , 0.015),

  -- Combos
  ('Combo Beikão Bacon', 'Pão Brioche'           , 1),
  ('Combo Beikão Bacon', 'Hambúrguer 150g'       , 2),
  ('Combo Beikão Bacon', 'Queijo Cheddar'        , 0.04),
  ('Combo Beikão Bacon', 'Bacon'                 , 0.06),
  ('Combo Beikão Bacon', 'Cebola Caramelizada'   , 0.02),
  ('Combo Beikão Bacon', 'Molho Barbecue'        , 0.02),
  ('Combo Beikão Bacon', 'Batata Frita (Porção)' , 0.15),
  ('Combo Beikão Bacon', 'Refrigerante Lata'     , 1),

  ('Combo X-Bacon', 'Pão Tradicional'        , 1),
  ('Combo X-Bacon', 'Hambúrguer 120g'        , 1),
  ('Combo X-Bacon', 'Queijo Prato'           , 0.025),
  ('Combo X-Bacon', 'Bacon'                  , 0.03),
  ('Combo X-Bacon', 'Alface'                 , 0.02),
  ('Combo X-Bacon', 'Tomate'                 , 0.02),
  ('Combo X-Bacon', 'Molho da Casa'          , 0.015),
  ('Combo X-Bacon', 'Batata Frita (Porção)'  , 0.15),
  ('Combo X-Bacon', 'Refrigerante Lata'      , 1),

  ('Combo X-Tudo', 'Pão Tradicional'        , 1),
  ('Combo X-Tudo', 'Hambúrguer 120g'        , 1),
  ('Combo X-Tudo', 'Queijo Prato'           , 0.025),
  ('Combo X-Tudo', 'Bacon'                  , 0.03),
  ('Combo X-Tudo', 'Ovo'                    , 1),
  ('Combo X-Tudo', 'Calabresa'              , 0.03),
  ('Combo X-Tudo', 'Presunto'               , 0.03),
  ('Combo X-Tudo', 'Batata Palha'           , 0.02),
  ('Combo X-Tudo', 'Batata Frita (Porção)'  , 0.15),
  ('Combo X-Tudo', 'Refrigerante Lata'      , 1),

  ('Combo Família', 'Pão Brioche'           , 2),
  ('Combo Família', 'Hambúrguer 180g'       , 2),
  ('Combo Família', 'Queijo Prato'          , 0.06),
  ('Combo Família', 'Bacon'                 , 0.06),
  ('Combo Família', 'Alface'                , 0.04),
  ('Combo Família', 'Tomate'                , 0.06),
  ('Combo Família', 'Molho da Casa'         , 0.04),
  ('Combo Família', 'Batata Frita (Porção)' , 0.30),
  ('Combo Família', 'Refrigerante Lata'     , 2),

  -- Porções
  ('Batata Frita'         , 'Batata Frita (Porção)', 0.25),
  ('Batata Frita'         , 'Queijo Cheddar'        , 0.02),
  ('Batata Frita'         , 'Bacon'                 , 0.02),
  ('Onion Rings'          , 'Anéis de Cebola'       , 0.20),
  ('Batata com Calabresa' , 'Batata Frita (Porção)' , 0.25),
  ('Batata com Calabresa' , 'Calabresa'             , 0.05),
  ('Batata com Calabresa' , 'Queijo Prato'          , 0.03),

  -- Bebidas
  ('Coca-Cola Lata', 'Refrigerante Lata', 1),
  ('Guaraná Lata'   , 'Refrigerante Lata', 1),
  ('Coca-Cola 2L'   , 'Refrigerante 2L'  , 1),
  ('Suco Natural'   , 'Suco Natural'     , 0.4),

  -- Sobremesas
  ('Milkshake Chocolate', 'Base Milkshake', 0.4),
  ('Milkshake Morango'  , 'Base Milkshake', 0.4),
  ('Sundae Caramelo'    , 'Calda Caramelo', 0.05),
  ('Sundae Caramelo'    , 'Castanhas'     , 0.02)
) as v(product_name, stock_name, qty)
join products p on p.name = v.product_name
join stock_items s on s.name = v.stock_name
on conflict (product_id, stock_item_id) do nothing;
