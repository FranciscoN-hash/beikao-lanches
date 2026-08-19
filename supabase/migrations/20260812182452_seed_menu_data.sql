/*
# Seed Beikão Lanches Menu Data
*/

insert into store_settings (name, tagline, phone, whatsapp, address, opening_time, closing_time, open_days, is_open)
select 'Beikão Lanches', 'O melhor hambúrguer artesanal de Sorocaba', '(15) 99733-5779', '5515997335779', 'Av. Três de Março, 951 - Sorocaba/SP', '18:00', '23:00', array[1,2,3,4,5,6], true
where not exists (select 1 from store_settings);

-- CATEGORIES
insert into categories (slug, name, description, sort_order, icon)
select v.slug, v.name, v.description, v.sort_order, v.icon
from (values
  ('artesanais'  , 'Artesanais'  , 'Hambúrgueres artesanais 180g'    , 1, 'flame'),
  ('tradicionais', 'Tradicionais', 'Clássicos de sempre'              , 2, 'sandwich'),
  ('combos'      , 'Combos'      , 'Lanche + acompanhamento + bebida' , 3, 'package'),
  ('porcoes'     , 'Porções'     , 'Para compartilhar'                , 4, 'french-fries'),
  ('bebidas'     , 'Bebidas'     , 'Refrigerantes e sucos'            , 5, 'cup-soda'),
  ('sobremesas'  , 'Sobremesas'  , 'Doces e milkshakes'               , 6, 'ice-cream'),
  ('promocoes'   , 'Promoções'   , 'Ofertas especiais do Beikão'      , 7, 'tag')
) as v(slug, name, description, sort_order, icon)
where not exists (select 1 from categories);

-- ADDONS
insert into addons (name, price, is_active)
select v.name, v.price::numeric, v.is_active
from (values
  ('Bacon Extra'          , 4.00, true),
  ('Queijo Extra'         , 3.00, true),
  ('Ovo'                  , 2.50, true),
  ('Catupiry'             , 4.00, true),
  ('Cheddar'              , 3.50, true),
  ('Calabresa'            , 4.50, true),
  ('Cebola Caramelizada'  , 2.00, true),
  ('Batata Palha'         , 2.50, true)
) as v(name, price, is_active)
where not exists (select 1 from addons);

-- PRODUCTS: Artesanais
insert into products (category_id, name, description, long_description, price, old_price, image_url, is_available, is_featured, is_promotion, sort_order, prep_time)
select c.id, v.name, v.description, v.long_description, v.price::numeric, v.old_price::numeric, v.image_url, true, v.is_featured, v.is_promotion, v.sort_order, v.prep_time
from categories c
join (values
  ('artesanais', 'Beikão Artesanal'   , '180g de hambúrguer artesanal, queijo prato, bacon, alface e tomate no pão brioche.', 'Hambúrguer artesanal 180g, queijo prato, bacon crocante, alface americana, tomate, cebola e molho especial da casa no pão brioche.', 28.90, null::text, 'https://images.pexels.com/photos/6088519/pexels-photo-6088519.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, false, 1, 25),
  ('artesanais', 'Beikão Bacon Duplo' , 'Dois hambúrgueres 150g, queijo cheddar, bacon duplo e molho barbecue.', 'Dois hambúrgueres artesanais 150g cada, queijo cheddar cremoso, bacon duplo, cebola caramelizada e molho barbecue no pão brioche.', 34.90, null::text, 'https://images.pexels.com/photos/3826320/pexels-photo-3826320.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, false, 2, 25),
  ('artesanais', 'Beikão Costela'     , 'Hambúrguer 180g, costela desfiada, catupiry e bacon.', 'Hambúrguer artesanal 180g, costela bovina desfiada, catupiry original, bacon e cebola roxa no pão brioche.', 36.90, null::text, 'https://images.pexels.com/photos/11653560/pexels-photo-11653560.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 3, 28),
  ('artesanais', 'Beikão Cheddar'     , 'Hambúrguer 180g, cheddar cremoso, bacon e cebola crocante.', 'Hambúrguer artesanal 180g, cheddar cremoso da casa, bacon, cebola crocante e maionese verde no pão brioche.', 32.90, null::text, 'https://images.pexels.com/photos/19247565/pexels-photo-19247565.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 4, 25)
) as v(cat, name, description, long_description, price, old_price, image_url, is_featured, is_promotion, sort_order, prep_time)
on c.slug = v.cat
where not exists (select 1 from products p2 where p2.name = v.name);

-- Tradicionais
insert into products (category_id, name, description, long_description, price, old_price, image_url, is_available, is_featured, is_promotion, sort_order, prep_time)
select c.id, v.name, v.description, v.long_description, v.price::numeric, v.old_price::numeric, v.image_url, true, v.is_featured, v.is_promotion, v.sort_order, v.prep_time
from categories c
join (values
  ('tradicionais', 'X-Burguer'   , 'Pão, hambúrguer, queijo e molho da casa.', 'Pão, hambúrguer 120g, queijo prato, alface, tomate e molho da casa.', 16.90, null::text, 'https://images.pexels.com/photos/11812583/pexels-photo-11812583.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 1, 18),
  ('tradicionais', 'X-Bacon'     , 'Hambúrguer, queijo, bacon e molho especial.', 'Pão, hambúrguer 120g, queijo prato, bacon, alface, tomate e molho especial.', 22.90, '19.90', 'https://images.pexels.com/photos/38895877/pexels-photo-38895877.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, true, 2, 18),
  ('tradicionais', 'X-Tudo'      , 'Hambúrguer, queijo, bacon, ovo, calabresa, presunto e salada.', 'Pão, hambúrguer 120g, queijo, bacon, ovo, calabresa, presunto, alface, tomate e batata palha.', 29.90, null::text, 'https://images.pexels.com/photos/19247558/pexels-photo-19247558.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 3, 20),
  ('tradicionais', 'X-Salada'    , 'Hambúrguer, queijo, alface, tomate e molho.', 'Pão, hambúrguer 120g, queijo prato, alface, tomate, cebola e molho da casa.', 18.90, null::text, 'https://images.pexels.com/photos/983297/pexels-photo-983297.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 4, 18),
  ('tradicionais', 'X-Calabresa' , 'Hambúrguer, calabresa, queijo, bacon e molho.', 'Pão, hambúrguer 120g, calabresa fatiada, queijo prato, bacon e molho da casa.', 25.90, null::text, 'https://images.pexels.com/photos/20321273/pexels-photo-20321273.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 5, 20)
) as v(cat, name, description, long_description, price, old_price, image_url, is_featured, is_promotion, sort_order, prep_time)
on c.slug = v.cat
where not exists (select 1 from products p2 where p2.name = v.name);

-- Combos
insert into products (category_id, name, description, long_description, price, old_price, image_url, is_available, is_featured, is_promotion, sort_order, prep_time)
select c.id, v.name, v.description, v.long_description, v.price::numeric, v.old_price::numeric, v.image_url, true, v.is_featured, v.is_promotion, v.sort_order, v.prep_time
from categories c
join (values
  ('combos', 'Combo Beikão Bacon', 'Beikão Bacon Duplo + batata frita + refrigerante 350ml.', 'Beikão Bacon Duplo + porção individual de batata frita + refrigerante 350ml à sua escolha.', 44.90, null::text, 'https://images.pexels.com/photos/18713428/pexels-photo-18713428.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, false, 1, 28),
  ('combos', 'Combo X-Bacon'     , 'X-Bacon + batata frita + refrigerante 350ml.', 'X-Bacon + porção individual de batata frita + refrigerante 350ml à sua escolha.', 34.90, '27.90', 'https://images.pexels.com/photos/10679779/pexels-photo-10679779.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', true, true, 2, 25),
  ('combos', 'Combo X-Tudo'      , 'X-Tudo + batata frita + refrigerante 350ml.', 'X-Tudo + porção individual de batata frita + refrigerante 350ml à sua escolha.', 39.90, null::text, 'https://images.pexels.com/photos/38896826/pexels-photo-38896826.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 3, 25),
  ('combos', 'Combo Família'     , '2 Beikão Artesanal + 2 batatas + 2 refris 350ml.', 'Dois Beikão Artesanal + duas porções individuais de batata frita + dois refrigerantes 350ml.', 89.90, null::text, 'https://images.pexels.com/photos/14710219/pexels-photo-14710219.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 4, 30)
) as v(cat, name, description, long_description, price, old_price, image_url, is_featured, is_promotion, sort_order, prep_time)
on c.slug = v.cat
where not exists (select 1 from products p2 where p2.name = v.name);

-- Porções
insert into products (category_id, name, description, long_description, price, old_price, image_url, is_available, is_featured, is_promotion, sort_order, prep_time)
select c.id, v.name, v.description, v.long_description, v.price::numeric, v.old_price::numeric, v.image_url, true, v.is_featured, v.is_promotion, v.sort_order, v.prep_time
from categories c
join (values
  ('porcoes', 'Batata Frita'        , 'Porção de batata frita crocante com cheddar e bacon.', 'Porção generosa de batata frita crocante, coberta com cheddar cremoso e bacon.', 24.90, null::text, 'https://images.pexels.com/photos/6940992/pexels-photo-6940992.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 1, 15),
  ('porcoes', 'Onion Rings'         , 'Anéis de cebola empanados e fritos.', 'Porção de anéis de cebola empanados, crocantes por fora e macios por dentro.', 19.90, null::text, 'https://images.pexels.com/photos/6941025/pexels-photo-6941025.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 2, 15),
  ('porcoes', 'Batata com Calabresa', 'Batata frita com calabresa e queijo.', 'Porção de batata frita com calabresa fatiada e queijo derretido.', 28.90, null::text, 'https://images.pexels.com/photos/6941029/pexels-photo-6941029.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 3, 18)
) as v(cat, name, description, long_description, price, old_price, image_url, is_featured, is_promotion, sort_order, prep_time)
on c.slug = v.cat
where not exists (select 1 from products p2 where p2.name = v.name);

-- Bebidas
insert into products (category_id, name, description, long_description, price, old_price, image_url, is_available, is_featured, is_promotion, sort_order, prep_time)
select c.id, v.name, v.description, v.long_description, v.price::numeric, v.old_price::numeric, v.image_url, true, v.is_featured, v.is_promotion, v.sort_order, v.prep_time
from categories c
join (values
  ('bebidas', 'Coca-Cola Lata', 'Lata 350ml gelada.', 'Refrigerante Coca-Cola lata 350ml bem gelada.', 7.00, null::text, 'https://images.pexels.com/photos/4113632/pexels-photo-4113632.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 1, 2),
  ('bebidas', 'Guaraná Lata'  , 'Lata 350ml gelada.', 'Refrigerante Guaraná Antarctica lata 350ml.', 6.50, null::text, 'https://images.pexels.com/photos/4113686/pexels-photo-4113686.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 2, 2),
  ('bebidas', 'Coca-Cola 2L'  , 'Garrafa 2 litros.', 'Refrigerante Coca-Cola 2 litros.', 14.00, null::text, 'https://images.pexels.com/photos/8880742/pexels-photo-8880742.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 3, 2),
  ('bebidas', 'Suco Natural'  , 'Copo 400ml de laranja ou maracujá.', 'Suco natural fresco de laranja ou maracujá, copo 400ml.', 9.90, null::text, 'https://images.pexels.com/photos/4389662/pexels-photo-4389662.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 4, 5)
) as v(cat, name, description, long_description, price, old_price, image_url, is_featured, is_promotion, sort_order, prep_time)
on c.slug = v.cat
where not exists (select 1 from products p2 where p2.name = v.name);

-- Sobremesas
insert into products (category_id, name, description, long_description, price, old_price, image_url, is_available, is_featured, is_promotion, sort_order, prep_time)
select c.id, v.name, v.description, v.long_description, v.price::numeric, v.old_price::numeric, v.image_url, true, v.is_featured, v.is_promotion, v.sort_order, v.prep_time
from categories c
join (values
  ('sobremesas', 'Milkshake Chocolate', 'Milkshake cremoso de chocolate 400ml.', 'Milkshake cremoso de chocolate, 400ml, com calda e chantilly.', 15.90, null::text, 'https://images.pexels.com/photos/38178695/pexels-photo-38178695.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 1, 8),
  ('sobremesas', 'Milkshake Morango'  , 'Milkshake cremoso de morango 400ml.', 'Milkshake cremoso de morango, 400ml, com calda e chantilly.', 15.90, null::text, 'https://images.pexels.com/photos/18142621/pexels-photo-18142621.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 2, 8),
  ('sobremesas', 'Sundae Caramelo'    , 'Sundae de caramelo com calda e castanhas.', 'Sundae de caramelo com calda quente, castanhas e chantilly.', 12.90, null::text, 'https://images.pexels.com/photos/3908198/pexels-photo-3908198.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', false, false, 3, 6)
) as v(cat, name, description, long_description, price, old_price, image_url, is_featured, is_promotion, sort_order, prep_time)
on c.slug = v.cat
where not exists (select 1 from products p2 where p2.name = v.name);

-- PRODUCT ADDONS: link burger products to addons
insert into product_addons (product_id, addon_id, is_required, max_quantity, sort_order)
select p.id, a.id, false, 5, row_number() over (partition by p.id order by a.name)
from products p
cross join addons a
where p.name in (
  'Beikão Artesanal','Beikão Bacon Duplo','Beikão Costela','Beikão Cheddar',
  'X-Burguer','X-Bacon','X-Tudo','X-Salada','X-Calabresa',
  'Combo Beikão Bacon','Combo X-Bacon','Combo X-Tudo','Combo Família'
)
and not exists (
  select 1 from product_addons pa where pa.product_id = p.id and pa.addon_id = a.id
);

-- DELIVERY ZONES
insert into delivery_zones (neighborhood, city, fee, estimated_time_min, estimated_time_max, is_active)
select v.neighborhood, v.city, v.fee::numeric, v.estimated_time_min, v.estimated_time_max, v.is_active
from (values
  ('Centro'           , 'Sorocaba', 5.00, 35, 45, true),
  ('Vila Hortência'   , 'Sorocaba', 6.00, 40, 50, true),
  ('Campolim'         , 'Sorocaba', 7.00, 40, 50, true),
  ('Jardim São Paulo' , 'Sorocaba', 8.00, 45, 55, true),
  ('Ana Eleonora'     , 'Sorocaba', 8.00, 45, 55, true),
  ('Parque dos Esportes','Sorocaba', 9.00, 50, 60, true)
) as v(neighborhood, city, fee, estimated_time_min, estimated_time_max, is_active)
where not exists (select 1 from delivery_zones);

-- COUPONS
insert into coupons (code, description, discount_type, discount_value, min_order, is_active)
select v.code, v.description, v.discount_type, v.discount_value::numeric, v.min_order::numeric, v.is_active
from (values
  ('BEIKAO10'    , '10% de desconto em todo o cardápio'        , 'percentage', 10.00, 30.00, true),
  ('FRETEGRATIS' , 'Frete grátis em pedidos acima de R$ 40,00' , 'fixed'     ,  6.00, 40.00, true)
) as v(code, description, discount_type, discount_value, min_order, is_active)
where not exists (select 1 from coupons);
