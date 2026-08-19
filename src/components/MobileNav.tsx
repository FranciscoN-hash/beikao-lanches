import { Link, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, ClipboardList, User } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

export function MobileNav() {
  const location = useLocation();
  const { totalItems } = useCart();

  const items = [
    { to: '/', label: 'Cardápio', icon: Home, match: (p: string) => p === '/' || p.startsWith('/cardapio') },
    { to: '/carrinho', label: 'Carrinho', icon: ShoppingBag, badge: totalItems, match: (p: string) => p.startsWith('/carrinho') },
    { to: '/meus-pedidos', label: 'Pedidos', icon: ClipboardList, match: (p: string) => p.startsWith('/meus-pedidos') || p.startsWith('/pedido/') },
    { to: '/minha-conta', label: 'Conta', icon: User, match: (p: string) => p.startsWith('/minha-conta') },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-dark-100 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-stretch justify-around h-16">
        {items.map((item) => {
          const active = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 transition-colors ${
                active ? 'text-primary-600' : 'text-dark-200'
              }`}
            >
              <div className="relative">
                <Icon size={22} strokeWidth={active ? 2.5 : 2} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 bg-primary-600 text-white text-[9px] font-bold rounded-full h-4 min-w-[16px] flex items-center justify-center px-1">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className={`text-[10px] font-medium ${active ? 'font-semibold' : ''}`}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
