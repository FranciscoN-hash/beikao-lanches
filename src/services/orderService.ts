import { supabase } from '@/lib/supabase';
import type {
  CartItem,
  AddressSnapshot,
  FulfillmentType,
  PaymentMethod,
  Order,
  OrderStatusHistory,
} from '@/types';

export interface CreateOrderParams {
  userId: string;
  items: CartItem[];
  fulfillmentType: FulfillmentType;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  couponCode: string | null;
  addressId: string | null;
  addressSnapshot: AddressSnapshot | null;
  estimatedTime: string | null;
  trocoFor: number | null;
  notes: string | null;
}

export async function createOrder(params: CreateOrderParams): Promise<{ order: Order | null; error: string | null }> {
  const {
    userId,
    items,
    fulfillmentType,
    paymentMethod,
    subtotal,
    deliveryFee,
    discount,
    total,
    couponCode,
    addressId,
    addressSnapshot,
    estimatedTime,
    trocoFor,
    notes,
  } = params;

  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: userId,
      status: 'pending',
      fulfillment_type: fulfillmentType,
      payment_method: paymentMethod,
      payment_status: 'pending',
      subtotal,
      delivery_fee: deliveryFee,
      discount,
      total,
      coupon_code: couponCode,
      address_id: addressId,
      address_snapshot: addressSnapshot,
      estimated_time: estimatedTime,
      troco_for: trocoFor,
      notes,
    })
    .select('*')
    .single();

  if (orderError || !orderData) {
    return { order: null, error: orderError?.message ?? 'Erro ao criar pedido' };
  }

  const order = orderData as Order;

  const orderItemsData = items.map((item) => ({
    order_id: order.id,
    product_id: item.product_id,
    product_name: item.name,
    product_image: item.image_url,
    unit_price: item.unit_price,
    quantity: item.quantity,
    notes: item.notes || null,
    removed_ingredients: item.removed_ingredients.length > 0 ? item.removed_ingredients : null,
  }));

  const { data: insertedItems, error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItemsData)
    .select('id, product_name');

  if (itemsError) {
    return { order: null, error: 'Erro ao salvar itens do pedido' };
  }

  const addonsToInsert: { order_item_id: string; addon_name: string; addon_price: number; quantity: number }[] = [];
  items.forEach((item, index) => {
    const insertedId = insertedItems?.[index]?.id;
    if (!insertedId) return;
    item.addons.forEach((addon) => {
      addonsToInsert.push({
        order_item_id: insertedId,
        addon_name: addon.name,
        addon_price: addon.price,
        quantity: addon.quantity,
      });
    });
  });

  if (addonsToInsert.length > 0) {
    await supabase.from('order_item_addons').insert(addonsToInsert);
  }

  await supabase.from('order_status_history').insert({
    order_id: order.id,
    status: 'pending',
    note: 'Pedido recebido',
  });

  return { order, error: null };
}

export async function getOrderWithDetails(orderId: string) {
  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();

  if (error || !order) return { order: null, items: [], history: [], error: error?.message ?? 'Pedido não encontrado' };

  const { data: items } = await supabase
    .from('order_items')
    .select('*, order_item_addons(*)')
    .eq('order_id', orderId);

  const { data: history } = await supabase
    .from('order_status_history')
    .select('*')
    .eq('order_id', orderId)
    .order('created_at', { ascending: true });

  return { order: order as Order, items: items ?? [], history: (history ?? []) as OrderStatusHistory[], error: null };
}

export async function getUserOrders(userId: string) {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return { orders: [], error: error.message };
  return { orders: (data ?? []) as Order[], error: null };
}
