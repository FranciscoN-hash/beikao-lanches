import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, CartItemAddon, Product, ProductAddon } from '@/types';
import { calculateItemUnitPrice, generateCartItemId } from '@/utils/format';

interface AddToCartParams {
  product: Product;
  quantity: number;
  selectedAddons: { addon: ProductAddon; quantity: number }[];
  removedIngredients: string[];
  notes: string;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (params: AddToCartParams) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  couponCode: string | null;
  couponDiscount: number;
  appliedCoupon: { code: string; discount: number } | null;
  applyCoupon: (code: string, discount: number) => void;
  removeCoupon: () => void;
  lastAddedId: string | null;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = 'beikao_cart';
const COUPON_KEY = 'beikao_coupon';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? (JSON.parse(stored) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(() => {
    try {
      const stored = localStorage.getItem(COUPON_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem(COUPON_KEY, JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem(COUPON_KEY);
    }
  }, [appliedCoupon]);

  const addItem = (params: AddToCartParams) => {
    const { product, quantity, selectedAddons, removedIngredients, notes } = params;
    const addons: CartItemAddon[] = selectedAddons.map(({ addon, quantity: qty }) => ({
      addon_id: addon.addon_id,
      name: addon.addon?.name ?? '',
      price: addon.addon?.price ?? 0,
      quantity: qty,
    }));

    const unitPrice = calculateItemUnitPrice(
      product.price,
      addons.map((a) => ({ price: a.price, quantity: a.quantity })),
    );

    const cartItem: CartItem = {
      id: generateCartItemId(),
      product_id: product.id,
      name: product.name,
      image_url: product.image_url,
      base_price: product.price,
      quantity,
      addons,
      removed_ingredients: removedIngredients,
      notes,
      unit_price: unitPrice,
    };

    setItems((prev) => [...prev, cartItem]);
    setLastAddedId(cartItem.id);
    setTimeout(() => setLastAddedId(null), 2000);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)));
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const applyCoupon = (code: string, discount: number) => {
    setAppliedCoupon({ code, discount });
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
    [items],
  );

  const couponDiscount = appliedCoupon ? appliedCoupon.discount : 0;

  const value: CartContextValue = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    subtotal,
    couponCode: appliedCoupon?.code ?? null,
    couponDiscount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    lastAddedId,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
