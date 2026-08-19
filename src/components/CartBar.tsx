import { Link } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { ShoppingBag } from 'lucide-react';
import { formatCurrency } from '@/utils/format';

export function CartBar() {
  const { totalItems, subtotal } = useCart();

  if (totalItems === 0) return null;

  return (
    <div className="md:hidden fixed bottom-16 left-0 right-0 z-30 px-3 pb-2 animate-slide-up">
      <Link
        to="/carrinho"
        className="flex items-center justify-between bg-primary-600 text-white rounded-2xl px-4 py-3.5 shadow-lg active:scale-[0.98] transition-transform"
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <ShoppingBag size={24} />
            <span className="absolute -top-1.5 -right-1.5 bg-white text-primary-600 text-[10px] font-bold rounded-full h-4.5 min-w-[18px] h-[18px] flex items-center justify-center px-1">
              {totalItems}
            </span>
          </div>
          <span className="font-semibold text-sm">
            {totalItems} {totalItems === 1 ? 'item' : 'itens'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display font-bold">{formatCurrency(subtotal)}</span>
          <span className="text-sm font-semibold bg-white/20 rounded-lg px-2.5 py-1">Ver carrinho</span>
        </div>
      </Link>
    </div>
  );
}
