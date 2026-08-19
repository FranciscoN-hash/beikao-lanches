export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  icon: string | null;
}

export interface Addon {
  id: string;
  name: string;
  price: number;
  is_active: boolean;
}

export interface ProductAddon {
  id: string;
  product_id: string;
  addon_id: string;
  is_required: boolean;
  max_quantity: number;
  sort_order: number;
  addon?: Addon;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  long_description: string | null;
  price: number;
  old_price: number | null;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  is_promotion: boolean;
  sort_order: number;
  calories: number | null;
  prep_time: number | null;
  category?: Category;
  product_addons?: ProductAddon[];
}

export interface DeliveryZone {
  id: string;
  neighborhood: string;
  city: string;
  fee: number;
  estimated_time_min: number;
  estimated_time_max: number;
  is_active: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order: number;
  max_uses: number | null;
  uses_count: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
}

export interface StoreSettings {
  id: string;
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  address: string;
  opening_time: string;
  closing_time: string;
  open_days: number[];
  is_open: boolean;
  delivery_enabled: boolean;
  pickup_enabled: boolean;
  min_order: number;
  logo_url: string | null;
  hero_image_url: string | null;
  primary_color: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  zip_code: string | null;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  reference: string | null;
  is_default: boolean;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivering' | 'delivered' | 'cancelled';
export type PaymentMethod = 'pix' | 'credit' | 'debit' | 'cash';
export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled' | 'refunded';
export type FulfillmentType = 'delivery' | 'pickup';

export interface Order {
  id: string;
  order_number: number;
  user_id: string;
  status: OrderStatus;
  fulfillment_type: FulfillmentType;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon_code: string | null;
  address_id: string | null;
  address_snapshot: AddressSnapshot | null;
  estimated_time: string | null;
  troco_for: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AddressSnapshot {
  label: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  reference: string | null;
  zip_code: string | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_image: string | null;
  unit_price: number;
  quantity: number;
  notes: string | null;
  removed_ingredients: string[] | null;
  order_item_addons?: OrderItemAddon[];
}

export interface OrderItemAddon {
  id: string;
  order_item_id: string;
  addon_name: string;
  addon_price: number;
  quantity: number;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string | null;
  created_at: string;
}

// Cart types (client-side only)
export interface CartItemAddon {
  addon_id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartItem {
  id: string;
  product_id: string;
  name: string;
  image_url: string | null;
  base_price: number;
  quantity: number;
  addons: CartItemAddon[];
  removed_ingredients: string[];
  notes: string;
  unit_price: number;
}

// ===== ERP / Admin types =====

export type UserRoleType = 'customer' | 'admin';

export interface UserRole {
  user_id: string;
  role: UserRoleType;
  created_at: string;
}

export type CommissionType = 'per_delivery' | 'percentage';

export interface Courier {
  id: string;
  full_name: string;
  phone: string;
  cpf: string | null;
  vehicle_plate: string | null;
  commission_type: CommissionType;
  commission_value: number;
  is_active: boolean;
  created_at: string;
}

export type DeliveryAssignmentStatus = 'assigned' | 'picked_up' | 'delivered' | 'cancelled';

export interface OrderDelivery {
  id: string;
  order_id: string;
  courier_id: string | null;
  status: DeliveryAssignmentStatus;
  commission_amount: number | null;
  assigned_at: string;
  delivered_at: string | null;
  created_at: string;
  courier?: Courier;
}

export type FinancialTransactionType = 'income' | 'expense';

export interface FinancialTransaction {
  id: string;
  type: FinancialTransactionType;
  category: string;
  description: string | null;
  amount: number;
  order_id: string | null;
  created_by: string | null;
  created_at: string;
}

export type StockUnit = 'un' | 'kg' | 'g' | 'l' | 'ml';

export interface StockItem {
  id: string;
  name: string;
  unit: StockUnit;
  current_quantity: number;
  min_quantity: number;
  cost_per_unit: number;
  is_active: boolean;
  created_at: string;
}

export type StockMovementType = 'in' | 'out' | 'adjustment';

export interface StockMovement {
  id: string;
  stock_item_id: string;
  type: StockMovementType;
  quantity: number;
  reason: string | null;
  created_by: string | null;
  created_at: string;
  stock_item?: StockItem;
}

export interface ProductRecipeItem {
  id: string;
  product_id: string;
  stock_item_id: string;
  quantity_per_unit: number;
  created_at: string;
  stock_item?: StockItem;
}

// Pedido "rico" para as telas de admin (join com itens + cliente)
export interface AdminOrder extends Order {
  order_items?: OrderItem[];
  profile?: Profile | null;
  order_delivery?: OrderDelivery | null;
}
