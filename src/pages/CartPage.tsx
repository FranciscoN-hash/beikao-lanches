import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Tag, X, ArrowRight, Check } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { EmptyState } from '@/components/EmptyState';
import { formatCurrency } from '@/utils/format';
import type { Coupon } from '@/types';

export function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    couponCode,
    couponDiscount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async () => {
    setCouponError(null);
    if (!couponInput.trim()) return;

    setCouponLoading(true);
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponInput.trim().toUpperCase())
        .eq('is_active', true)
        .maybeSingle();

      if (error || !data) {
        setCouponError('Cupom inválido ou expirado');
        return;
      }

      const coupon = data as Coupon;
      if (coupon.min_order > subtotal) {
        setCouponError(`Pedido mínimo de ${formatCurrency(coupon.min_order)} para este cupom`);
        return;
      }

      let discount = 0;
      if (coupon.discount_type === 'percentage') {
        discount = (subtotal * coupon.discount_value) / 100;
      } else {
        discount = coupon.discount_value;
      }

      applyCoupon(coupon.code, discount);
    } catch {
      setCouponError('Erro ao validar cupom');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <h1 className="font-display font-extrabold text-2xl text-dark-900 mb-6">Seu carrinho</h1>
        <EmptyState
          icon={<ShoppingBag size={36} />}
          title="Seu carrinho está vazio"
          description="Que tal escolher um lanche delicioso do Beikão?"
          actionLabel="Ver cardápio"
          actionTo="/"
        />
      </div>
    );
  }

  const total = subtotal - couponDiscount;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-extrabold text-2xl text-dark-900">Seu carrinho</h1>
        <button
          onClick={clearCart}
          className="text-sm text-dark-200 hover:text-error-600 font-medium transition-colors"
        >
          Limpar tudo
        </button>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        {/* Items list */}
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="card p-4 flex gap-4">
              <div className="h-20 w-20 rounded-xl overflow-hidden bg-dark-100 shrink-0">
                {item.image_url && (
                  <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold text-dark-900 line-clamp-1">{item.name}</h3>
                <p className="text-sm text-dark-700 mt-0.5">{formatCurrency(item.base_price)}</p>

                {item.addons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.addons.map((a, i) => (
                      <span
                        key={i}
                        className="text-xs bg-primary-50 text-primary-700 rounded-full px-2 py-0.5 font-medium"
                      >
                        +{a.quantity}x {a.name}
                      </span>
                    ))}
                  </div>
                )}

                {item.removed_ingredients.length > 0 && (
                  <p className="text-xs text-error-600 mt-1.5">
                    Sem: {item.removed_ingredients.join(', ')}
                  </p>
                )}

                {item.notes && (
                  <p className="text-xs text-dark-200 mt-1 italic">"{item.notes}"</p>
                )}

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1.5 bg-dark-50 rounded-lg p-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="h-7 w-7 rounded-md bg-white flex items-center justify-center text-dark-700 hover:bg-dark-100 transition-colors"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="font-display font-bold text-sm w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="h-7 w-7 rounded-md bg-white flex items-center justify-center text-dark-700 hover:bg-dark-100 transition-colors"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold text-dark-900">
                      {formatCurrency(item.unit_price * item.quantity)}
                    </span>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-dark-200 hover:text-error-600 transition-colors p-1"
                      aria-label="Remover item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:sticky lg:top-24 h-fit space-y-4">
          <div className="card p-5">
            <h2 className="font-display font-bold text-lg text-dark-900 mb-4">Resumo</h2>

            {/* Coupon */}
            {!appliedCoupon ? (
              <div className="mb-4">
                <label className="block text-sm font-semibold text-dark-700 mb-2">Tem um cupom?</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-200" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                      placeholder="Digite seu cupom"
                      className="w-full rounded-xl border border-dark-200 pl-9 pr-3 py-2.5 text-sm focus:border-primary-600 focus:ring-2 focus:ring-primary-600/20 focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || !couponInput.trim()}
                    className="bg-dark-900 text-white text-sm font-semibold rounded-xl px-4 py-2.5 hover:bg-dark-800 transition-colors disabled:opacity-50"
                  >
                    {couponLoading ? '...' : 'Aplicar'}
                  </button>
                </div>
                {couponError && <p className="text-xs text-error-600 mt-1.5">{couponError}</p>}
              </div>
            ) : (
              <div className="mb-4 flex items-center justify-between bg-success-50 border border-success-100 rounded-xl px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Check size={16} className="text-success-600" />
                  <span className="text-sm font-semibold text-success-700">{appliedCoupon.code}</span>
                </div>
                <button onClick={removeCoupon} className="text-dark-200 hover:text-error-600">
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-700">Subtotal</span>
                <span className="font-semibold text-dark-900">{formatCurrency(subtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-success-600">
                  <span>Desconto</span>
                  <span className="font-semibold">-{formatCurrency(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-dark-200 text-xs">
                <span>Entrega</span>
                <span>Calculada no checkout</span>
              </div>
              <div className="border-t border-dark-100 pt-2.5 flex justify-between items-center">
                <span className="font-display font-bold text-dark-900">Total parcial</span>
                <span className="font-display font-extrabold text-xl text-primary-600">
                  {formatCurrency(total)}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="btn-primary w-full mt-5 flex items-center justify-center gap-2 text-base"
            >
              Finalizar pedido
              <ArrowRight size={18} />
            </button>

            <Link
              to="/"
              className="block text-center text-sm text-dark-700 hover:text-primary-600 font-medium mt-3 transition-colors"
            >
              Continuar comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
