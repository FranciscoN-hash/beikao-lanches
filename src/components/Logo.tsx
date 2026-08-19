import { Link } from 'react-router-dom';
import { Flame, ShoppingBag, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dimensions = {
    sm: { box: 'h-9 w-9', icon: 18, text: 'text-lg' },
    md: { box: 'h-11 w-11', icon: 22, text: 'text-xl' },
    lg: { box: 'h-14 w-14', icon: 28, text: 'text-2xl' },
  };
  const d = dimensions[size];

  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0">
      <div className={`${d.box} rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center shadow-md`}>
        <Flame size={d.icon} className="text-white" strokeWidth={2.5} />
      </div>
      <div className="leading-none">
        <span className={`font-display font-extrabold ${d.text} text-dark-900 tracking-tight`}>BEIKÃO</span>
        <span className={`block text-[10px] font-semibold text-primary-600 tracking-widest ${size === 'sm' ? 'text-[9px]' : ''}`}>LANCHES</span>
      </div>
    </Link>
  );
}

export function CartBadge() {
  const { totalItems } = useCart();
  if (totalItems === 0) return null;
  return (
    <span className="absolute -top-1.5 -right-1.5 bg-primary-600 text-white text-[10px] font-bold rounded-full h-5 min-w-[20px] flex items-center justify-center px-1 animate-bounce-in">
      {totalItems}
    </span>
  );
}

export function HeaderActions() {
  const { totalItems } = useCart();
  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Link
        to="/minha-conta"
        className="p-2.5 rounded-xl hover:bg-dark-100 transition-colors text-dark-700"
        aria-label="Minha conta"
      >
        <User size={22} />
      </Link>
      <Link
        to="/carrinho"
        className="relative p-2.5 rounded-xl hover:bg-dark-100 transition-colors text-dark-700"
        aria-label="Carrinho"
      >
        <ShoppingBag size={22} />
        {totalItems > 0 && <CartBadge />}
      </Link>
    </div>
  );
}
